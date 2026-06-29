import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Search, GraduationCap, Eye, BookOpen, Megaphone, Edit, Trash2, CheckCircle, XCircle, Download, ExternalLink } from 'lucide-react';
import Badge from '../components/Badge';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import Pagination from '../components/Pagination';
import SkeletonRow from '../components/SkeletonRow';

const EnseignantsAdmin = () => {
  const [enseignants, setEnseignants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals state
  const [isCoursesModalOpen, setIsCoursesModalOpen] = useState(false);
  const [isAnnouncementsModalOpen, setIsAnnouncementsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedEnseignant, setSelectedEnseignant] = useState(null);
  const [enseignantDetails, setEnseignantDetails] = useState({ courses: [], announcements: [] });
  const [editForm, setEditForm] = useState({ nom: '', prenom: '', email: '', departement: '', specialite: '' });

  const { toasts, addToast, removeToast } = useToast();
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', desc: '', action: null, color: '' });

  const fetchEnseignants = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users');
      // Filter for teachers only
      const teachers = res.data.filter(u => u.role === 'ROLE_ENSEIGNANT' || u.role === 'ENSEIGNANT');
      setEnseignants(teachers);
    } catch (err) {
      addToast("Erreur lors du chargement des enseignants", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnseignants();
  }, []);

  const handleToggleStatus = (id, currentStatus) => {
    const action = currentStatus ? 'desactiver' : 'activer';
    setConfirmModal({
      isOpen: true,
      title: `${currentStatus ? 'Désactiver' : 'Activer'} le compte`,
      desc: `Voulez-vous vraiment ${currentStatus ? 'désactiver' : 'activer'} ce compte enseignant ?`,
      color: currentStatus ? 'bg-orange-600' : 'bg-green-600',
      action: async () => {
        try {
          await api.put(`/admin/users/${id}/${action}`);
          addToast(`Compte ${currentStatus ? 'désactivé' : 'activé'} avec succès`, "success");
          fetchEnseignants();
        } catch (err) {
          addToast("Erreur lors de l'opération", "error");
        }
        setConfirmModal({ ...confirmModal, isOpen: false });
      }
    });
  };

  const handleDelete = (id) => {
    setConfirmModal({
      isOpen: true,
      title: "Supprimer l'enseignant",
      desc: "Cette action est irréversible. Toutes les données liées seront supprimées. Confirmer ?",
      color: 'bg-red-600',
      action: async () => {
        try {
          await api.delete(`/admin/users/${id}`);
          addToast("Enseignant supprimé avec succès", "success");
          fetchEnseignants();
        } catch (err) {
          addToast("Erreur lors de la suppression", "error");
        }
        setConfirmModal({ ...confirmModal, isOpen: false });
      }
    });
  };

  const openCoursesModal = async (enseignant) => {
    setSelectedEnseignant(enseignant);
    setIsCoursesModalOpen(true);
    try {
      const res = await api.get(`/cours?enseignantId=${enseignant.idUtilisateur}`);
      setEnseignantDetails(prev => ({ ...prev, courses: res.data }));
    } catch (err) {
      addToast("Erreur chargement des cours", "error");
    }
  };

  const openAnnouncementsModal = async (enseignant) => {
    setSelectedEnseignant(enseignant);
    setIsAnnouncementsModalOpen(true);
    try {
      const res = await api.get('/annonces');
      const filtered = res.data.filter(a => a.enseignant?.idUtilisateur === enseignant.idUtilisateur);
      setEnseignantDetails(prev => ({ ...prev, announcements: filtered }));
    } catch (err) {
      addToast("Erreur chargement des annonces", "error");
    }
  };

  const openEditModal = (enseignant) => {
    setSelectedEnseignant(enseignant);
    setEditForm({
      nom: enseignant.nom,
      prenom: enseignant.prenom,
      email: enseignant.email,
      departement: enseignant.departement || '',
      specialite: enseignant.specialite || ''
    });
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/users/${selectedEnseignant.idUtilisateur}`, editForm);
      addToast("Informations mises à jour", "success");
      setIsEditModalOpen(false);
      fetchEnseignants();
    } catch (err) {
      addToast("Erreur lors de la mise à jour", "error");
    }
  };

  // Filtering
  const filteredEnseignants = enseignants.filter(e => {
    const matchesSearch = (e.nom + e.prenom + e.email).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDept === 'ALL' || e.departement === filterDept;
    return matchesSearch && matchesDept;
  });

  const totalPages = Math.ceil(filteredEnseignants.length / itemsPerPage);
  const currentEnseignants = filteredEnseignants.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const departments = [...new Set(enseignants.map(e => e.departement).filter(Boolean))];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Enseignants</h1>
          <p className="text-gray-500">Supervisez et gérez les comptes du corps professoral.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Rechercher par nom, email..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue/20 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-linkedin-blue/20"
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
        >
          <option value="ALL">Tous les départements</option>
          {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                <th className="p-4">Enseignant</th>
                <th className="p-4">Département / Spécialité</th>
                <th className="p-4 text-center">Contenus</th>
                <th className="p-4">Statut</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <SkeletonRow columns={5} rows={5} />
              ) : currentEnseignants.length > 0 ? (
                currentEnseignants.map((e) => (
                  <tr key={e.idUtilisateur} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-linkedin-blue flex items-center justify-center font-bold text-sm overflow-hidden">
                          {e.photoProfil ? <img src={e.photoProfil} alt="" className="w-full h-full object-cover" /> : (e.prenom[0] + e.nom[0])}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900">{e.prenom} {e.nom}</div>
                          <div className="text-gray-500 text-xs">{e.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-gray-900 font-medium">{e.departement || 'N/A'}</div>
                      <div className="text-gray-500 text-xs">{e.specialite || 'N/A'}</div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openCoursesModal(e)}
                          className="p-2 bg-blue-50 text-linkedin-blue rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1 text-xs font-semibold"
                        >
                          <BookOpen size={14} /> Cours
                        </button>
                        <button
                          onClick={() => openAnnouncementsModal(e)}
                          className="p-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors flex items-center gap-1 text-xs font-semibold"
                        >
                          <Megaphone size={14} /> Annonces
                        </button>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge type={e.actif ? 'success' : 'danger'} label={e.actif ? 'Actif' : 'Inactif'} />
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => window.open(`/profil-enseignant/${e.idUtilisateur}`, '_blank')}
                          className="p-2 text-gray-500 hover:text-linkedin-blue hover:bg-blue-50 rounded-lg transition-all"
                          title="Voir Profil"
                        >
                          <ExternalLink size={18} />
                        </button>
                        <button
                          onClick={() => openEditModal(e)}
                          className="p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                          title="Modifier"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(e.idUtilisateur, e.actif)}
                          className={`p-2 transition-all rounded-lg ${e.actif ? 'text-orange-500 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50'}`}
                          title={e.actif ? 'Désactiver' : 'Activer'}
                        >
                          {e.actif ? <XCircle size={18} /> : <CheckCircle size={18} />}
                        </button>
                        <button
                          onClick={() => handleDelete(e.idUtilisateur)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                          title="Supprimer"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-gray-500">
                    Aucun enseignant trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </div>

      {/* MODAL COURS */}
      {isCoursesModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <div className="flex items-center gap-3">
                <BookOpen className="text-linkedin-blue" />
                <h3 className="text-xl font-bold">Cours de {selectedEnseignant?.prenom}</h3>
              </div>
              <button onClick={() => setIsCoursesModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">&times;</button>
            </div>
            <div className="p-6 overflow-y-auto">
              {enseignantDetails.courses.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {enseignantDetails.courses.map(course => (
                    <div key={course.idCours} className="p-4 border rounded-xl flex justify-between items-center hover:shadow-md transition-all">
                      <div>
                        <div className="font-bold text-gray-900">{course.titre}</div>
                        <div className="text-sm text-gray-500">{course.module} • {new Date(course.datePublication).toLocaleDateString()}</div>
                      </div>
                      <div className="flex gap-2">
                        <a href={`http://localhost:8083${course.fichierUrl}`} target="_blank" rel="noreferrer" className="p-2 bg-blue-50 text-linkedin-blue rounded-lg hover:bg-blue-100 transition-colors">
                          <Download size={18} />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500 italic">Aucun cours publié.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL ANNONCES */}
      {isAnnouncementsModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <div className="flex items-center gap-3">
                <Megaphone className="text-purple-600" />
                <h3 className="text-xl font-bold">Annonces de {selectedEnseignant?.prenom}</h3>
              </div>
              <button onClick={() => setIsAnnouncementsModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">&times;</button>
            </div>
            <div className="p-6 overflow-y-auto">
              {enseignantDetails.announcements.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {enseignantDetails.announcements.map(ann => (
                    <div key={ann.idAnnonce} className="p-4 border rounded-xl flex justify-between items-center hover:shadow-md transition-all">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge type="info" label={ann.type} />
                          <span className="text-xs text-gray-400">{new Date(ann.datePublication).toLocaleDateString()}</span>
                        </div>
                        <div className="font-bold text-gray-900">{ann.titre}</div>
                      </div>
                      <div className="flex gap-2">
                        <button className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={18} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500 italic">Aucune annonce publiée.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDIT */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform animate-scaleIn">
            <div className="p-6 border-b bg-gray-50 flex justify-between items-center">
              <h3 className="text-xl font-bold">Modifier l'enseignant</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Prénom</label>
                <input
                  type="text"
                  value={editForm.prenom}
                  onChange={e => setEditForm({ ...editForm, prenom: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-linkedin-blue/20 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Nom</label>
                <input
                  type="text"
                  value={editForm.nom}
                  onChange={e => setEditForm({ ...editForm, nom: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-linkedin-blue/20 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-linkedin-blue/20 outline-none"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Département</label>
                  <input
                    type="text"
                    value={editForm.departement}
                    onChange={e => setEditForm({ ...editForm, departement: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-linkedin-blue/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Spécialité</label>
                  <input
                    type="text"
                    value={editForm.specialite}
                    onChange={e => setEditForm({ ...editForm, specialite: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-linkedin-blue/20 outline-none"
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all">Annuler</button>
                <button type="submit" className="flex-1 py-3 bg-linkedin-blue text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        description={confirmModal.desc}
        confirmColor={confirmModal.color}
        onConfirm={confirmModal.action}
        onCancel={() => setConfirmModal({ ...confirmModal, isOpen: false })}
      />
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default EnseignantsAdmin;
