import React, { useEffect, useState } from 'react';
import api, { resolveMediaUrl } from '../../api';
import { Briefcase, Search, AlertCircle, Plus, Eye, Edit, Trash2, Users, Check, X as XIcon, Mail, Calendar as CalendarIcon, FileText } from 'lucide-react';
import Badge from '../components/Badge';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import Pagination from '../components/Pagination';
import SkeletonRow from '../components/SkeletonRow';

const ModalForm = ({ isOpen, onClose, data, onSubmit, isEditing }) => {
  if (!isOpen) return null;
  
  const [formData, setFormData] = useState({
    titre: '',
    nomEntreprise: '',
    description: '',
    competences: '',
    ville: '',
    duree: '',
    typeStage: 'STAGE',
    modeStage: 'Présentiel',
    emailRh: '',
    dateLimit: ''
  });

  useEffect(() => {
    if (data) {
      setFormData({
        titre: data.titre || '',
        nomEntreprise: data.nomEntreprise || '',
        description: data.description || '',
        competences: data.competences || '',
        ville: data.ville || '',
        duree: data.duree || '',
        typeStage: data.typeStage || 'STAGE',
        modeStage: data.modeStage || 'Présentiel',
        emailRh: data.emailRh || '',
        dateLimit: data.dateLimit ? new Date(data.dateLimit).toISOString().split('T')[0] : ''
      });
    } else {
      setFormData({
        titre: '', nomEntreprise: '', description: '', competences: '', ville: '',
        duree: '', typeStage: 'STAGE', modeStage: 'Présentiel', emailRh: '', dateLimit: ''
      });
    }
  }, [data, isOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh] my-4">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-lg font-bold text-gray-900">{isEditing ? 'Modifier l\'offre de stage' : 'Ajouter une offre de stage'}</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:bg-gray-200 rounded-full transition-colors">
            &times;
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          <form id="offre-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Titre de l'offre *</label>
                <input type="text" name="titre" value={formData.titre} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Entreprise *</label>
                <input type="text" name="nomEntreprise" value={formData.nomEntreprise} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent outline-none" />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows="4" className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent outline-none resize-y"></textarea>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ville *</label>
                <input type="text" name="ville" value={formData.ville} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Durée</label>
                <input type="text" name="duree" placeholder="ex: 6 mois" value={formData.duree} onChange={handleChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent outline-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Compétences (séparées par virgule)</label>
              <input type="text" name="competences" placeholder="React, Node.js, ..." value={formData.competences} onChange={handleChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent outline-none" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
                <select name="typeStage" value={formData.typeStage} onChange={handleChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent outline-none">
                  <option value="STAGE">Stage libre</option>
                  <option value="PFA">PFA</option>
                  <option value="PFE">PFE</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mode *</label>
                <select name="modeStage" value={formData.modeStage} onChange={handleChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent outline-none">
                  <option value="Présentiel">Présentiel</option>
                  <option value="Télétravail">Télétravail</option>
                  <option value="Hybride">Hybride</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date limite *</label>
                <input type="date" name="dateLimit" value={formData.dateLimit} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent outline-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email RH *</label>
              <input type="email" name="emailRh" value={formData.emailRh} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent outline-none" />
            </div>
            
          </form>
        </div>
        <div className="p-4 border-t border-gray-100 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-semibold transition-colors">
            Annuler
          </button>
          <button type="submit" form="offre-form" className="px-4 py-2 bg-linkedin-blue text-white rounded-lg hover:bg-blue-700 font-semibold transition-colors shadow-sm">
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
};

const CandidatsModal = ({ isOpen, onClose, offre, onStatusChange }) => {
  const [candidats, setCandidats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && offre) {
      fetchCandidats();
    }
  }, [isOpen, offre]);

  const fetchCandidats = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/candidatures/offre/${offre.idOffre}`);
      setCandidats(res.data);
    } catch (err) {
      console.error("Erreur chargement candidats:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Users size={20} className="text-blue-600" /> Candidatures : {offre.titre}
          </h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:bg-gray-200 rounded-full transition-colors">
            <XIcon size={20} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
          ) : candidats.length === 0 ? (
            <div className="text-center p-12 text-gray-500">Aucun étudiant n'a encore postulé à cette offre.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs uppercase text-gray-500 font-bold border-b border-gray-100">
                    <th className="pb-3 px-2">Étudiant</th>
                    <th className="pb-3 px-2">Contact</th>
                    <th className="pb-3 px-2">Date</th>
                    <th className="pb-3 px-2">Statut</th>
                    <th className="pb-3 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {candidats.map((c) => (
                    <tr key={c.idCandidature} className="text-sm">
                      <td className="py-4 px-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                            {c.etudiant?.nom?.charAt(0)}{c.etudiant?.prenom?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{c.etudiant?.nom} {c.etudiant?.prenom}</p>
                            <p className="text-xs text-gray-500">ID: #{c.etudiant?.idUtilisateur}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="space-y-1">
                          <p className="flex items-center gap-1 text-gray-600"><Mail size={12}/> {c.etudiant?.email}</p>
                          {c.cvUrl && (
                            <a 
                              href={resolveMediaUrl(c.cvUrl)} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1"
                            >
                              <FileText size={12} className="text-blue-500" /> Voir le CV (PDF)
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-2 text-gray-500">
                        <p className="flex items-center gap-1"><CalendarIcon size={12}/> {new Date(c.dateCandidature).toLocaleDateString('fr-FR')}</p>
                      </td>
                      <td className="py-4 px-2">
                        <Badge 
                          type={c.statut === 'ACCEPTEE' ? 'success' : c.statut === 'REFUSEE' ? 'danger' : 'warning'} 
                          label={c.statut} 
                        />
                      </td>
                      <td className="py-4 px-2 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => onStatusChange(c.idCandidature, 'ACCEPTEE')}
                            title="Accepter"
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          >
                            <Check size={18} />
                          </button>
                          <button 
                            onClick={() => onStatusChange(c.idCandidature, 'REFUSEE')}
                            title="Refuser"
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <XIcon size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const OffresStages = () => {
  const [offres, setOffres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modals
  const { toasts, addToast, removeToast } = useToast();
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', desc: '', action: null, color: '' });
  const [formModal, setFormModal] = useState({ isOpen: false, data: null });
  const [candidatsModal, setCandidatsModal] = useState({ isOpen: false, offre: null });

  const fetchOffres = async () => {
    setLoading(true);
    try {
      const res = await api.get('/offres-stage').catch(() => ({ data: [] }));
      setOffres(res.data || []);
    } catch (err) {
      addToast('Erreur lors du chargement des offres', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffres();
  }, []);

  const handleSave = async (formData) => {
    try {
      if (formModal.data?.idOffre) {
        // Edit
        await api.put(`/offres-stage/${formModal.data.idOffre}`, formData);
        addToast('Offre mise à jour', 'success');
      } else {
        // Create
        // Pour l'admin, on ajoute son ID via query param
        const user = JSON.parse(localStorage.getItem('user'));
        const adminId = user?.id || user?.idUtilisateur;
        await api.post(`/offres-stage?adminId=${adminId}`, formData);
        addToast('Offre créée avec succès', 'success');
      }
      setFormModal({ isOpen: false, data: null });
      fetchOffres();
    } catch (err) {
      addToast("Erreur lors de l'enregistrement", 'error');
    }
  };

  const handleStatusChange = async (candidatureId, newStatus) => {
    try {
      await api.put(`/candidatures/${candidatureId}/statut?nouveauStatut=${newStatus}`);
      addToast(`Statut mis à jour : ${newStatus}`, 'success');
      // On recharge les candidats dans la modale
      // Comme CandidatsModal gère son propre état avec useEffect sur isOpen/offre, 
      // on force une petite "re-render" ou on pourrait passer une callback
      setCandidatsModal(prev => ({ ...prev })); 
    } catch (err) {
      addToast('Erreur lors de la mise à jour du statut', 'error');
    }
  };

  const handleDelete = (id) => {
    setConfirmModal({
      isOpen: true,
      title: 'Supprimer l\'offre',
      desc: `Voulez-vous vraiment supprimer l'offre #${id} ? Cette action est irréversible.`,
      color: 'bg-red-600 hover:bg-red-700',
      action: async () => {
        try {
          await api.delete(`/offres-stage/${id}`);
          addToast('Offre supprimée', 'success');
          fetchOffres();
        } catch (err) {
          addToast('Erreur lors de la suppression', 'error');
        }
        setConfirmModal({ ...confirmModal, isOpen: false });
      }
    });
  };

  // Filter Data
  const filteredOffres = offres.filter(o => 
    (o.titre && o.titre.toLowerCase().includes(searchTerm.toLowerCase())) || 
    (o.nomEntreprise && o.nomEntreprise.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (o.ville && o.ville.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredOffres.length / itemsPerPage);
  const currentOffres = filteredOffres.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getTypeBadge = (type) => {
    if (type === 'PFA') return 'info';
    if (type === 'PFE') return 'purple';
    return 'success';
  };

  const getModeBadge = (mode) => {
    if (mode === 'Télétravail') return 'info';
    if (mode === 'Présentiel') return 'warning';
    return 'primary'; // Hybride
  };

  return (
    <div className="animate-fadeInUp">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Briefcase className="text-linkedin-blue" /> Offres de Stages
          </h1>
          <p className="text-sm text-gray-500 mt-1">Gérez les offres de PFA, PFE et stages libres.</p>
        </div>
        <button 
          onClick={() => setFormModal({ isOpen: true, data: null })}
          className="flex items-center gap-2 px-4 py-2 bg-linkedin-blue text-white rounded-lg hover:bg-blue-700 font-semibold transition-colors shadow-sm"
        >
          <Plus size={18} /> Ajouter une offre
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Toolbar (Search) */}
        <div className="p-4 border-b border-gray-100 bg-gray-50/30">
          <div className="relative max-w-md">
            <Search size={18} className="absolute top-1/2 left-3 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Rechercher par titre, entreprise ou ville..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:ring-1 focus:ring-linkedin-blue transition-all"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                <th className="p-4 w-16">ID</th>
                <th className="p-4">Titre</th>
                <th className="p-4">Entreprise</th>
                <th className="p-4">Ville</th>
                <th className="p-4">Type & Mode</th>
                <th className="p-4">Email RH</th>
                <th className="p-4">Candidats</th>
                <th className="p-4">Date Limite</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? <><SkeletonRow columns={8}/><SkeletonRow columns={8}/></> : currentOffres.length > 0 ? currentOffres.map((o) => (
                <tr key={o.idOffre} className="hover:bg-gray-50 transition-colors group">
                  <td className="p-4 font-medium text-gray-500">#{o.idOffre}</td>
                  <td className="p-4 font-semibold text-gray-900">{o.titre}</td>
                  <td className="p-4 text-gray-600 font-medium">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded bg-gray-200 text-gray-600 flex items-center justify-center text-[10px] font-bold">
                        {o.nomEntreprise?.substring(0, 2).toUpperCase()}
                      </div>
                      {o.nomEntreprise}
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">{o.ville}</td>
                  <td className="p-4">
                    <div className="flex flex-col gap-1 items-start">
                      <Badge type={getTypeBadge(o.typeStage)} label={o.typeStage || 'STAGE'} />
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${o.modeStage === 'Télétravail' ? 'bg-blue-50 text-blue-600' : o.modeStage === 'Présentiel' ? 'bg-orange-50 text-orange-600' : 'bg-gray-100 text-gray-600'}`}>
                        {o.modeStage || 'Présentiel'}
                      </span>
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">
                    {o.emailRh ? (
                      <a href={`mailto:${o.emailRh}`} className="text-blue-600 hover:underline flex items-center gap-1 font-semibold">
                        <Mail size={14} className="text-blue-500" /> {o.emailRh}
                      </a>
                    ) : (
                      <span className="text-gray-400 italic">Non spécifié</span>
                    )}
                  </td>
                  <td className="p-4">
                    <button 
                      onClick={() => setCandidatsModal({ isOpen: true, offre: o })}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-full font-bold text-xs hover:bg-blue-100 transition-colors group/badge"
                    >
                      <Users size={14} />
                      <span>{o.nbCandidatures || 0}</span>
                      <span className="hidden group-hover/badge:inline ml-1">Candidatures</span>
                    </button>
                  </td>
                  <td className="p-4 text-gray-500">
                    <span className={new Date(o.dateLimit) < new Date() ? 'text-red-500 font-semibold' : ''}>
                      {o.dateLimit ? new Date(o.dateLimit).toLocaleDateString('fr-FR') : 'N/A'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setFormModal({ isOpen: true, data: o })} className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="Modifier"><Edit size={18} /></button>
                      <button onClick={() => handleDelete(o.idOffre)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Supprimer"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="8" className="p-12 text-center text-gray-500"><AlertCircle className="mx-auto mb-2 opacity-50" size={32}/>Aucune offre trouvée.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 sm:px-6 flex items-center justify-between">
          <div className="hidden sm:block">
            <p className="text-sm text-gray-700">
              Affichage <span className="font-medium">{filteredOffres.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</span> à <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredOffres.length)}</span> sur <span className="font-medium">{filteredOffres.length}</span> offres
            </p>
          </div>
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      </div>

      <ConfirmModal 
        isOpen={confirmModal.isOpen} 
        title={confirmModal.title} 
        description={confirmModal.desc} 
        confirmColor={confirmModal.color} 
        onConfirm={confirmModal.action} 
        onCancel={() => setConfirmModal({ ...confirmModal, isOpen: false })} 
      />
      <ModalForm 
        isOpen={formModal.isOpen}
        data={formModal.data}
        isEditing={!!formModal.data}
        onClose={() => setFormModal({ isOpen: false, data: null })}
        onSubmit={handleSave}
      />
      <CandidatsModal 
        isOpen={candidatsModal.isOpen}
        offre={candidatsModal.offre}
        onClose={() => setCandidatsModal({ isOpen: false, offre: null })}
        onStatusChange={handleStatusChange}
      />
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default OffresStages;
