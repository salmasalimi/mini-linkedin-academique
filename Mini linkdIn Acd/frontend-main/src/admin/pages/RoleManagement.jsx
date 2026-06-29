import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Shield, Check, Search, AlertCircle } from 'lucide-react';
import Badge from '../components/Badge';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import Pagination from '../components/Pagination';
import SkeletonRow from '../components/SkeletonRow';

const RoleManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Hooks
  const { toasts, addToast, removeToast } = useToast();
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', desc: '', action: null, color: '' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/users`);
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      addToast('Erreur lors du chargement des utilisateurs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChangeSelect = (id, newRole) => {
    const updated = users.map(u => u.idUtilisateur === id ? { ...u, newRoleToSave: newRole } : u);
    setUsers(updated);
  };

  const confirmRoleChange = (user, newRole) => {
    if (!newRole) return;
    setConfirmModal({
      isOpen: true,
      title: 'Confirmer le changement de rôle',
      desc: `Voulez-vous vraiment assigner le rôle ${newRole.replace('ROLE_', '')} à ${user.prenom} ${user.nom} ?`,
      color: 'bg-blue-600 hover:bg-blue-700',
      action: async () => {
        try {
          await api.put(`/admin/users/${user.idUtilisateur}/role?role=${newRole}`);
          addToast(`Le rôle de ${user.prenom} a été modifié en ${newRole.replace('ROLE_', '')}`, 'success');
          setUsers(prev => prev.map(u => u.idUtilisateur === user.idUtilisateur ? { ...u, role: newRole, newRoleToSave: newRole } : u));
        } catch (err) {
          addToast("Erreur lors de la modification du rôle.", 'error');
        }
        setConfirmModal({ ...confirmModal, isOpen: false });
      }
    });
  };

  const filteredUsers = users.filter(u => {
    const matchName = (`${u.nom} ${u.prenom}`).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email?.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchName;
  });

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const currentUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getRoleBadgeType = (role) => {
    if (role === 'ROLE_ADMIN' || role === 'ADMIN') return 'purple';
    if (role === 'ENSEIGNANT') return 'success';
    return 'info';
  };

  return (
    <div className="animate-fadeInUp">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="text-linkedin-blue" /> Gestion des Rôles
          </h1>
          <p className="text-sm text-gray-500 mt-1">Assignez et modifiez les niveaux d'accès des utilisateurs.</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="relative max-w-md">
          <Search size={18} className="absolute top-1/2 left-3 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un utilisateur..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:ring-1 focus:ring-linkedin-blue transition-all"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                <th className="p-4 w-20">ID</th>
                <th className="p-4">Utilisateur</th>
                <th className="p-4">Rôle Actuel</th>
                <th className="p-4 w-64">Nouveau Rôle</th>
                <th className="p-4 text-right w-32">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <>
                  <SkeletonRow columns={5} />
                  <SkeletonRow columns={5} />
                  <SkeletonRow columns={5} />
                </>
              ) : currentUsers.length > 0 ? currentUsers.map((u) => {
                const targetRole = u.newRoleToSave || u.role;
                const hasChanged = targetRole !== u.role;

                return (
                  <tr key={u.idUtilisateur} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-medium text-gray-500">#{u.idUtilisateur}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${getRoleBadgeType(u.role) === 'purple' ? 'bg-purple-100 text-purple-700' : getRoleBadgeType(u.role) === 'success' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                          {u.prenom ? u.prenom.charAt(0) : 'U'}{u.nom ? u.nom.charAt(0) : ''}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{u.prenom} {u.nom}</div>
                          <div className="text-xs text-gray-500">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge type={getRoleBadgeType(u.role)} label={u.role.replace('ROLE_', '')} />
                    </td>
                    <td className="p-4">
                      <select
                        value={targetRole}
                        onChange={(e) => handleRoleChangeSelect(u.idUtilisateur, e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:bg-white transition-all text-sm font-medium text-gray-700"
                      >
                        <option value="ETUDIANT">Étudiant</option>
                        <option value="ENSEIGNANT">Enseignant</option>
                        <option value="ROLE_ADMIN">Admin</option>
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        className={`inline-flex items-center justify-center gap-1.5 w-full px-3 py-2 text-xs font-bold rounded-lg transition-all ${hasChanged ? 'bg-linkedin-blue text-white hover:bg-blue-700 shadow-sm' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                        disabled={!hasChanged}
                        onClick={() => confirmRoleChange(u, targetRole)}
                      >
                        <Check size={14} /> Confirmer
                      </button>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-gray-500">
                    <AlertCircle className="mx-auto mb-2 opacity-50" size={32} />
                    Aucun utilisateur trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 sm:px-6 flex items-center justify-between">
          <div className="hidden sm:block">
            <p className="text-sm text-gray-700">
              Affichage <span className="font-medium">{filteredUsers.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</span> à <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredUsers.length)}</span> sur <span className="font-medium">{filteredUsers.length}</span> utilisateurs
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
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default RoleManagement;
