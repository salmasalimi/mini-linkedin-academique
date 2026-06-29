import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Search, Trash2, UserPlus, Check, X, Edit, Eye, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/Badge';
import Pagination from '../components/Pagination';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import SkeletonRow from '../components/SkeletonRow';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Custom Hooks
  const { toasts, addToast, removeToast } = useToast();

  // Modals state
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', desc: '', action: null, color: '' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    nom: '', prenom: '', email: '', motDePasse: '', role: 'ETUDIANT',
    filiere: '', dipolme: '', laboratoire: '', codeValidation: '', departement: '', specialite: ''
  });

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/users`);
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      addToast('Erreur lors du chargement des utilisateurs', 'error');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleActive = (id, isActive) => {
    setConfirmModal({
      isOpen: true,
      title: isActive ? 'Désactiver l\'utilisateur' : 'Activer l\'utilisateur',
      desc: isActive ? 'Voulez-vous vraiment désactiver ce compte ? L\'utilisateur ne pourra plus se connecter.' : 'Voulez-vous vraiment activer ce compte ?',
      color: isActive ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-500 hover:bg-green-600',
      action: async () => {
        try {
          if (isActive) await api.put(`/admin/users/${id}/desactiver`);
          else await api.put(`/admin/users/${id}/activer`);
          fetchUsers();
          addToast(`Utilisateur ${isActive ? 'désactivé' : 'activé'} avec succès`, 'success');
        } catch (err) {
          addToast('Erreur lors du changement de statut.', 'error');
        }
        setConfirmModal({ ...confirmModal, isOpen: false });
      }
    });
  };

  const handleDelete = (id) => {
    setConfirmModal({
      isOpen: true,
      title: 'Supprimer l\'utilisateur',
      desc: 'Voulez-vous vraiment supprimer cet utilisateur définitivement ? Cette action est irréversible.',
      color: 'bg-red-600 hover:bg-red-700',
      action: async () => {
        try {
          await api.delete(`/admin/users/${id}`);
          fetchUsers();
          addToast('Utilisateur supprimé avec succès', 'success');
        } catch (err) {
          addToast('Erreur lors de la suppression.', 'error');
        }
        setConfirmModal({ ...confirmModal, isOpen: false });
      }
    });
  };

  const confirmRoleChange = (id, newRole) => {
    if (!newRole) return;
    setConfirmModal({
      isOpen: true,
      title: 'Changer le rôle',
      desc: `Voulez-vous vraiment attribuer le rôle ${newRole} à cet utilisateur ?`,
      color: 'bg-blue-600 hover:bg-blue-700',
      action: async () => {
        try {
          await api.put(`/admin/users/${id}/role?role=${newRole}`);
          fetchUsers();
          addToast('Le rôle a été modifié avec succès.', 'success');
        } catch (err) {
          addToast('Erreur lors de la modification du rôle.', 'error');
        }
        setConfirmModal({ ...confirmModal, isOpen: false });
      }
    });
  };

  const handleRoleChangeSelect = (id, newRole) => {
    const updated = users.map(u => u.idUtilisateur === id ? { ...u, newRoleToSave: newRole } : u);
    setUsers(updated);
  };

  const handleAddUserSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', newUser);
      addToast('Utilisateur ajouté avec succès.', 'success');
      setIsAddModalOpen(false);
      setNewUser({
        nom: '', prenom: '', email: '', motDePasse: '', role: 'ETUDIANT',
        filiere: '', dipolme: '', laboratoire: '', codeValidation: '', departement: '', specialite: ''
      });
      fetchUsers();
    } catch (error) {
      addToast('Erreur lors de l\'ajout de l\'utilisateur.', 'error');
    }
  };

  const openEditModal = (user) => {
    setEditUser({
      idUtilisateur: user.idUtilisateur,
      nom: user.nom || '', prenom: user.prenom || '', email: user.email || '',
      role: user.role || 'ETUDIANT', motDePasse: '',
      departement: user.departement || '', specialite: user.specialite || '',
      filiere: user.filiere || '', dipolme: user.dipolme || '', laboratoire: user.laboratoire || ''
    });
    setIsEditModalOpen(true);
  };

  const handleEditUserSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/users/${editUser.idUtilisateur}`, editUser);
      addToast('Utilisateur modifié avec succès.', 'success');
      setIsEditModalOpen(false);
      fetchUsers();
    } catch (error) {
      addToast('Erreur lors de la modification.', 'error');
      setIsEditModalOpen(false);
    }
  };

  // Filter & Pagination
  const filteredUsers = users.filter(u => {
    const matchName = (`${u.nom} ${u.prenom}`).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchStatus = statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && u.actif) ||
      (statusFilter === 'INACTIVE' && !u.actif);
    return matchName && matchRole && matchStatus;
  });

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const currentUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const resetFilters = () => {
    setSearchTerm('');
    setRoleFilter('ALL');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  return (
    <div className="animate-fadeInUp">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Utilisateurs</h1>
          <p className="text-sm text-gray-500 mt-1">Gérez les comptes, rôles et accès de la plateforme.</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-linkedin-blue text-white px-4 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm active:scale-95"
        >
          <UserPlus size={18} /> Ajouter un utilisateur
        </button>
      </div>

      {/* Filtres */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col lg:flex-row gap-4 mb-6">
        <div className="relative flex-grow">
          <Search size={18} className="absolute top-1/2 left-3 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par nom, prénom ou email..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white focus:ring-1 focus:ring-linkedin-blue transition-all"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <select
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setCurrentPage(1); }}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-all min-w-[150px]"
          >
            <option value="ALL">Tous les rôles</option>
            <option value="ETUDIANT">Étudiants</option>
            <option value="ENSEIGNANT">Enseignants</option>
            <option value="ROLE_ADMIN">Admins</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-all min-w-[150px]"
          >
            <option value="ALL">Tous statuts</option>
            <option value="ACTIVE">Actifs</option>
            <option value="INACTIVE">Inactifs</option>
          </select>
          {(searchTerm || roleFilter !== 'ALL' || statusFilter !== 'ALL') && (
            <button onClick={resetFilters} className="px-4 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      {/* Tableau */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                <th className="p-4 w-12 text-center"><input type="checkbox" className="rounded border-gray-300 text-linkedin-blue focus:ring-linkedin-blue" /></th>
                <th className="p-4">Utilisateur</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Rôle</th>
                <th className="p-4 text-center">Statut</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <>
                  <SkeletonRow columns={6} />
                  <SkeletonRow columns={6} />
                  <SkeletonRow columns={6} />
                  <SkeletonRow columns={6} />
                  <SkeletonRow columns={6} />
                </>
              ) : currentUsers.length > 0 ? (
                currentUsers.map((u) => {
                  const targetRole = u.newRoleToSave || u.role;
                  const hasRoleChanged = targetRole !== u.role;

                  return (
                    <tr key={u.idUtilisateur} className="hover:bg-blue-50/30 transition-colors group">
                      <td className="p-4 text-center"><input type="checkbox" className="rounded border-gray-300 text-linkedin-blue focus:ring-linkedin-blue" /></td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${u.role === 'ROLE_ADMIN' ? 'bg-purple-100 text-purple-700' : u.role === 'ENSEIGNANT' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                            {u.prenom ? u.prenom.charAt(0) : 'U'}{u.nom ? u.nom.charAt(0) : ''}
                          </div>
                          <div>
                            <Link to={`/admin/users/${u.idUtilisateur}`} className="font-semibold text-gray-900 hover:text-linkedin-blue transition-colors block">
                              {u.prenom} {u.nom}
                            </Link>
                            <div className="text-xs text-gray-500 font-medium">ID: #{u.idUtilisateur}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-gray-600">{u.email}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Badge type={u.role === 'ROLE_ADMIN' ? 'purple' : u.role === 'ENSEIGNANT' ? 'success' : 'info'} label={u.role.replace('ROLE_', '')} />
                          <select
                            value={targetRole}
                            onChange={(e) => handleRoleChangeSelect(u.idUtilisateur, e.target.value)}
                            className="px-2 py-1 text-xs border border-gray-200 rounded focus:outline-none focus:border-linkedin-blue opacity-0 group-hover:opacity-100 transition-opacity absolute w-6 cursor-pointer"
                            style={{ right: 'auto' }}
                            title="Modifier le rôle"
                          >
                            <option value="ETUDIANT">Étudiant</option>
                            <option value="ENSEIGNANT">Enseignant</option>
                            <option value="ROLE_ADMIN">Admin</option>
                          </select>
                          {hasRoleChanged && (
                            <button onClick={() => confirmRoleChange(u.idUtilisateur, targetRole)} className="p-1 text-white bg-linkedin-blue rounded-full hover:bg-blue-700 transition-colors" title="Confirmer le changement">
                              <Check size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <Badge type={u.actif ? 'success' : 'danger'} label={u.actif ? 'Actif' : 'Inactif'} />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                          <Link to={`/admin/users/${u.idUtilisateur}`} className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Voir">
                            <Eye size={18} />
                          </Link>
                          <button onClick={() => openEditModal(u)} className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Modifier">
                            <Edit size={18} />
                          </button>
                          <button onClick={() => handleToggleActive(u.idUtilisateur, u.actif)} className={`p-2 rounded-lg transition-colors ${u.actif ? 'text-gray-500 hover:text-orange-600 hover:bg-orange-50' : 'text-gray-500 hover:text-green-600 hover:bg-green-50'}`} title={u.actif ? 'Désactiver' : 'Activer'}>
                            <Shield size={18} />
                          </button>
                          <button onClick={() => handleDelete(u.idUtilisateur)} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Supprimer">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="p-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <Search size={40} className="text-gray-300 mb-3" />
                      <p className="text-lg font-medium text-gray-900 mb-1">Aucun utilisateur trouvé</p>
                      <p className="text-sm">Essayez de modifier vos filtres de recherche.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination Info & Controls */}
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 sm:px-6 flex items-center justify-between">
          <div className="hidden sm:block">
            <p className="text-sm text-gray-700">
              Affichage <span className="font-medium">{filteredUsers.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</span> à <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredUsers.length)}</span> sur <span className="font-medium">{filteredUsers.length}</span> utilisateurs
            </p>
          </div>
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      </div>

      {/* Modals & Toasts */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        description={confirmModal.desc}
        confirmColor={confirmModal.color}
        onConfirm={confirmModal.action}
        onCancel={() => setConfirmModal({ ...confirmModal, isOpen: false })}
      />
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeInUp">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
              <h2 className="text-xl font-bold text-gray-900">Ajouter un Nouvel Utilisateur</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-700 bg-white hover:bg-gray-100 p-2 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddUserSubmit} className="overflow-y-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nom <span className="text-red-500">*</span></label>
                  <input required type="text" value={newUser.nom} onChange={e => setNewUser({ ...newUser, nom: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Prénom <span className="text-red-500">*</span></label>
                  <input required type="text" value={newUser.prenom} onChange={e => setNewUser({ ...newUser, prenom: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email <span className="text-red-500">*</span></label>
                  <input required type="email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Mot de passe <span className="text-red-500">*</span></label>
                  <input required type="password" value={newUser.motDePasse} onChange={e => setNewUser({ ...newUser, motDePasse: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Rôle <span className="text-red-500">*</span></label>
                  <select value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors">
                    <option value="ETUDIANT">Étudiant</option>
                    <option value="ENSEIGNANT">Enseignant</option>
                    <option value="ROLE_ADMIN">Admin</option>
                  </select>
                </div>

                <div className="md:col-span-2"><hr className="border-gray-100 my-4" /></div>

                {/* Commun */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Département</label>
                  <input type="text" value={newUser.departement} onChange={e => setNewUser({ ...newUser, departement: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Spécialité</label>
                  <input type="text" value={newUser.specialite} onChange={e => setNewUser({ ...newUser, specialite: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                </div>

                {/* Champs Étudiant */}
                {newUser.role === 'ETUDIANT' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Filière</label>
                      <input type="text" value={newUser.filiere} onChange={e => setNewUser({ ...newUser, filiere: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Diplôme</label>
                      <input type="text" value={newUser.dipolme} onChange={e => setNewUser({ ...newUser, dipolme: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                    </div>
                  </>
                )}

                {/* Champs Enseignant */}
                {newUser.role === 'ENSEIGNANT' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Laboratoire</label>
                      <input type="text" value={newUser.laboratoire} onChange={e => setNewUser({ ...newUser, laboratoire: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                    </div>
                  </>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 bg-white sticky bottom-0">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-5 py-2.5 text-sm font-bold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors active:scale-95">Annuler</button>
                <button type="submit" className="px-5 py-2.5 text-sm font-bold text-white bg-linkedin-blue rounded-lg hover:bg-blue-700 transition-colors shadow-sm active:scale-95">Ajouter l'utilisateur</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {isEditModalOpen && editUser && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeInUp">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
              <h2 className="text-xl font-bold text-gray-900">Modifier l'Utilisateur</h2>
              <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-gray-700 bg-white hover:bg-gray-100 p-2 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditUserSubmit} className="overflow-y-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nom <span className="text-red-500">*</span></label>
                  <input required type="text" value={editUser.nom} onChange={e => setEditUser({ ...editUser, nom: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Prénom <span className="text-red-500">*</span></label>
                  <input required type="text" value={editUser.prenom} onChange={e => setEditUser({ ...editUser, prenom: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email <span className="text-red-500">*</span></label>
                  <input required type="email" value={editUser.email} onChange={e => setEditUser({ ...editUser, email: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nouveau mot de passe</label>
                  <input type="password" value={editUser.motDePasse} onChange={e => setEditUser({ ...editUser, motDePasse: e.target.value })} placeholder="Laisser vide pour ne pas changer" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Rôle <span className="text-red-500">*</span></label>
                  <select value={editUser.role} onChange={e => setEditUser({ ...editUser, role: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors">
                    <option value="ETUDIANT">Étudiant</option>
                    <option value="ENSEIGNANT">Enseignant</option>
                    <option value="ROLE_ADMIN">Admin</option>
                  </select>
                </div>

                <div className="md:col-span-2"><hr className="border-gray-100 my-4" /></div>

                {/* Commun */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Département</label>
                  <input type="text" value={editUser.departement} onChange={e => setEditUser({ ...editUser, departement: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Spécialité</label>
                  <input type="text" value={editUser.specialite} onChange={e => setEditUser({ ...editUser, specialite: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                </div>

                {/* Champs Étudiant */}
                {editUser.role === 'ETUDIANT' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Filière</label>
                      <input type="text" value={editUser.filiere} onChange={e => setEditUser({ ...editUser, filiere: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Diplôme</label>
                      <input type="text" value={editUser.dipolme} onChange={e => setEditUser({ ...editUser, dipolme: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                    </div>
                  </>
                )}

                {/* Champs Enseignant */}
                {editUser.role === 'ENSEIGNANT' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Laboratoire</label>
                      <input type="text" value={editUser.laboratoire} onChange={e => setEditUser({ ...editUser, laboratoire: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-colors" />
                    </div>
                  </>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 bg-white sticky bottom-0">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-5 py-2.5 text-sm font-bold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors active:scale-95">Annuler</button>
                <button type="submit" className="px-5 py-2.5 text-sm font-bold text-white bg-linkedin-blue rounded-lg hover:bg-blue-700 transition-colors shadow-sm active:scale-95">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
