import React, { useEffect, useState } from 'react';
import api from '../../api';
import { ShieldAlert, Check, X, Eye, FileText, Link2, Image } from 'lucide-react';
import Badge from '../components/Badge';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import Pagination from '../components/Pagination';
import SkeletonRow from '../components/SkeletonRow';

const Moderation = () => {
  const [signaux, setSignaux] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');
  const [analyseIA, setAnalyseIA] = useState({ signalId: null, texte: '', loading: false });
  const [pubModal, setPubModal] = useState(null); // signal à afficher dans le pop-up

  // Modals & Toasts
  const { toasts, addToast, removeToast } = useToast();
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', desc: '', action: null, color: '' });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [error, setError] = useState(null);

  const fetchSignaux = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/admin/signaux');
      console.log('Raw signaux response:', res.data);
      // Handle null, undefined, or empty array smoothly
      const data = Array.isArray(res.data) ? res.data.sort((a, b) => b.idSignal - a.idSignal) : [];
      setSignaux(data);
    } catch (err) {
      console.error('API Error /admin/signaux:', err);
      // Ne pas utiliser addToast ici pour éviter le double affichage si l'intercepteur le fait déjà
      setError('Impossible de charger les signalements. Vérifiez vos permissions ou réessayez.');
      setSignaux([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSignaux();
  }, []);

  const handleAction = (id, action) => {
    const isAccept = action === 'ACCEPTER';
    setConfirmModal({
      isOpen: true,
      title: isAccept ? 'Accepter le signalement' : 'Rejeter le signalement',
      desc: isAccept
        ? 'En acceptant, le contenu signalé sera supprimé. Confirmer ?'
        : 'Voulez-vous vraiment rejeter ce signalement ?',
      color: isAccept ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-600 hover:bg-gray-700',
      action: async () => {
        try {
          const params = new URLSearchParams();
          params.append('action', action);
          await api.post(`/admin/signaux/${id}/traiter`, params, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
          });
          addToast(`Signalement ${isAccept ? 'accepté et contenu supprimé' : 'rejeté'} avec succès`, 'success');
          fetchSignaux();
        } catch (err) {
          addToast("Erreur lors du traitement.", 'error');
        }
        setConfirmModal({ ...confirmModal, isOpen: false });
      }
    });
  };

  const handleAnalyserIA = async (signalId) => {
    setAnalyseIA({ signalId, texte: '', loading: true });
    try {
      const res = await api.post(`/admin/signaux/${signalId}/analyser-ia`);
      setAnalyseIA({ signalId, texte: res.data.analyse, loading: false });
    } catch (err) {
      console.error("Erreur IA:", err.response?.data || err.message);
      const errMsg = err.response?.data?.analyse || 'Erreur lors de la connexion à l\'IA.';
      setAnalyseIA({ signalId, texte: errMsg, loading: false });
    }
  };

  // Stats for tabs
  const pendingCount = signaux.filter(s => s.statut === 'EN_ATTENTE').length;
  const processedCount = signaux.filter(s => s.statut === 'TRAITE').length;
  const rejectedCount = signaux.filter(s => s.statut === 'REJETE').length;
  const totalCount = signaux.length;

  const filteredSignaux = signaux.filter(s => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'EN_ATTENTE') return s.statut === 'EN_ATTENTE';
    if (activeTab === 'TRAITE') return s.statut === 'TRAITE';
    if (activeTab === 'REJETE') return s.statut === 'REJETE';
    return true;
  });

  const totalPages = Math.ceil(filteredSignaux.length / itemsPerPage);
  const currentSignaux = filteredSignaux.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getStatusBadge = (statut) => {
    if (statut === 'EN_ATTENTE') return <Badge type="warning" label="En attente" />;
    if (statut === 'TRAITE') return <Badge type="success" label="Traité" />;
    if (statut === 'REJETE') return <Badge type="info" label="Rejeté" />;
    return <Badge type="primary" label={statut} />;
  };

  return (
    <div className="animate-fadeInUp">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Modération</h1>
          <p className="text-sm text-gray-500 mt-1">Gérez les signalements de contenus inappropriés.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100/50 p-1 rounded-lg mb-6 max-w-fit border border-gray-200">
        {[
          { id: 'ALL', label: `Tous (${totalCount})` },
          { id: 'EN_ATTENTE', label: `En attente ${pendingCount > 0 ? `🔴 (${pendingCount})` : '(0)'}` },
          { id: 'TRAITE', label: `Traités (${processedCount})` },
          { id: 'REJETE', label: `Rejetés (${rejectedCount})` }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setCurrentPage(1); }}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === tab.id
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                <th className="p-4 w-20">ID</th>
                <th className="p-4 w-1/2">Raison du signalement</th>
                <th className="p-4">Date</th>
                <th className="p-4">Statut</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <>
                  <SkeletonRow columns={5} />
                  <SkeletonRow columns={5} />
                  <SkeletonRow columns={5} />
                </>
              ) : error ? (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-red-500">
                    <div className="flex flex-col items-center justify-center">
                      <ShieldAlert size={40} className="text-red-300 mb-3" />
                      <p className="text-lg font-medium mb-1">Erreur de chargement</p>
                      <p className="text-sm">{error}</p>
                    </div>
                  </td>
                </tr>
              ) : currentSignaux.length > 0 ? (
                currentSignaux.map((s) => (
                  <tr key={s.idSignal} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-medium text-gray-500">#{s.idSignal}</td>
                    <td className="p-4 group relative">
                      <div className="truncate max-w-md text-gray-900 font-medium cursor-help">
                        {s.raison}
                      </div>
                      <div className="invisible group-hover:visible absolute z-10 w-80 p-3 mt-1 text-xs text-white bg-gray-800 rounded shadow-lg whitespace-normal break-words left-4">
                        {s.raison}
                      </div>
                    </td>
                    <td className="p-4 text-gray-500">
                      {new Date(s.dateSignal).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-4">
                      {getStatusBadge(s.statut)}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-2">
                        <div className="flex justify-end gap-2">
                          {/* Bouton Voir la publication */}
                          <button
                            onClick={() => setPubModal(s)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
                          >
                            <Eye size={13} /> Voir
                          </button>
                          {/* Bouton IA — toujours visible pour les signaux EN_ATTENTE */}
                          {s.statut === 'EN_ATTENTE' && (
                            <>
                              <button
                                onClick={() => handleAnalyserIA(s.idSignal)}
                                disabled={analyseIA.signalId === s.idSignal && analyseIA.loading}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors border border-purple-200 disabled:opacity-60"
                              >
                                {analyseIA.signalId === s.idSignal && analyseIA.loading ? (
                                  <span className="animate-pulse">🤖 Analyse...</span>
                                ) : (
                                  <><span>🤖</span> Analyser IA</>
                                )}
                              </button>
                              <button
                                onClick={() => handleAction(s.idSignal, 'ACCEPTER')}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors border border-green-200"
                              >
                                <Check size={14} /> Accepter
                              </button>
                              <button
                                onClick={() => handleAction(s.idSignal, 'REJETER')}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                              >
                                <X size={14} /> Rejeter
                              </button>
                            </>
                          )}
                          {s.statut !== 'EN_ATTENTE' && (
                            <span className="text-gray-400 text-xs italic">Aucune action</span>
                          )}
                        </div>

                        {/* Résultat de l'analyse IA — affiché sous les boutons */}
                        {analyseIA.signalId === s.idSignal && analyseIA.texte && (
                          <div className={`text-xs p-3 rounded-lg border mt-1 max-w-sm ml-auto ${
                            analyseIA.texte.includes('SUPPRIMER')
                              ? 'bg-red-50 border-red-200 text-red-800'
                              : 'bg-green-50 border-green-200 text-green-800'
                          }`}>
                            <span className="font-semibold">🤖 Recommandation IA :</span>
                            <p className="mt-1 whitespace-pre-wrap">{analyseIA.texte}</p>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <ShieldAlert size={40} className="text-gray-300 mb-3" />
                      <p className="text-lg font-medium text-gray-900 mb-1">Aucun signalement</p>
                      <p className="text-sm">Il n'y a pas de signalement pour cette catégorie.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </div>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        description={confirmModal.desc}
        confirmColor={confirmModal.color}
        onConfirm={confirmModal.action}
        onCancel={() => setConfirmModal({ ...confirmModal, isOpen: false })}
      />
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* ── Modal Détail Publication ── */}
      {pubModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setPubModal(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-base font-bold text-gray-900">Publication signalée #{pubModal.idSignal}</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Raison : <span className="font-semibold text-red-600">{pubModal.raison}</span>
                </p>
              </div>
              <button
                onClick={() => setPubModal(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {pubModal.publicationSignalee ? (
                <div className="space-y-4">
                  {/* Auteur */}
                  {(() => {
                    const pub = pubModal.publicationSignalee;
                    const auteur = pub.etudiant || pub.enseignant || pub.administrateur;
                    if (!auteur) return null;
                    const prenom = auteur.prenom || auteur.nom || '';
                    const nom = auteur.nom || '';
                    const email = auteur.email || '';
                    const role = pub.etudiant ? 'Étudiant' : pub.enseignant ? 'Enseignant' : 'Administrateur';
                    return (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                          {prenom?.[0]}{nom?.[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-gray-900">
                            {prenom} {nom !== prenom ? nom : ''}
                            <span className="ml-1.5 text-xs font-normal text-gray-400">({role})</span>
                          </p>
                          {email && <p className="text-xs text-gray-500">{email}</p>}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Contenu texte */}
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                      {pubModal.publicationSignalee.contenu
                        ? pubModal.publicationSignalee.contenu
                            .replace(/\[FILE\]:.*?(\n|$)/g, '')
                            .replace(/\[LINK\]:.*?(\n|$)/g, '')
                            .replace(/\[PROJECT\]:.*?(\n|$)/g, '')
                            .replace(/\[IMAGE\]:.*?(\n|$)/g, '')
                            .trim() || '(aucun texte)'
                        : '(contenu non disponible)'}
                    </p>
                  </div>

                  {/* Image de la publication */}
                  {(() => {
                    const pub = pubModal.publicationSignalee;
                    const contenu = pub.contenu || '';
                    // Image via champ imageUrl
                    let imgSrc = pub.imageUrl || null;
                    // Image intégrée dans le contenu [IMAGE]:url
                    if (!imgSrc) {
                      const matchImg = contenu.match(/\[IMAGE\]:(.*?)(\n|$)/);
                      if (matchImg) imgSrc = matchImg[1].trim();
                    }
                    if (!imgSrc) return null;
                    // Résolution URL relative
                    if (!imgSrc.startsWith('http') && !imgSrc.startsWith('data:') && !imgSrc.startsWith('blob:')) {
                      imgSrc = imgSrc.startsWith('/') ? `http://localhost:8083${imgSrc}` : `http://localhost:8083/${imgSrc}`;
                    }
                    return (
                      <div className="rounded-xl overflow-hidden border border-gray-100">
                        <img
                          src={imgSrc}
                          alt="Image de la publication"
                          className="w-full max-h-72 object-cover"
                          onError={e => { e.target.style.display = 'none'; }}
                        />
                      </div>
                    );
                  })()}

                  {/* Pièces jointes / liens */}
                  {pubModal.publicationSignalee.contenu?.includes('[FILE]:') && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <FileText size={14} /> Contient une pièce jointe
                    </div>
                  )}
                  {pubModal.publicationSignalee.contenu?.includes('[LINK]:') && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Link2 size={14} /> Contient un lien
                    </div>
                  )}

                  {/* Date de publication */}
                  {pubModal.publicationSignalee.datePublication && (
                    <p className="text-xs text-gray-400">
                      Publiée le {new Date(pubModal.publicationSignalee.datePublication).toLocaleDateString('fr-FR', {
                        day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <FileText size={36} className="mx-auto mb-3 text-gray-300" />
                  <p className="text-sm">Publication non disponible ou supprimée.</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setPubModal(null)}
                className="px-5 py-2 text-sm font-semibold text-gray-700 bg-white hover:bg-gray-100 border border-gray-200 rounded-xl transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Moderation;
