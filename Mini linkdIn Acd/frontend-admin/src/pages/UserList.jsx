import React, { useEffect, useState } from 'react';
import api from '../api/axiosConfig';
import { Search, CheckCircle, XCircle, Trash2 } from 'lucide-react';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleActive = async (id, isActive) => {
    try {
      if (isActive) {
        await api.put(`/admin/users/${id}/desactiver`);
      } else {
        await api.put(`/admin/users/${id}/activer`);
      }
      fetchUsers();
    } catch (err) {
      alert('Erreur lors du changement de statut.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Voulez-vous vraiment supprimer cet utilisateur ?')) {
      try {
        await api.delete(`/admin/users/${id}`);
        fetchUsers();
      } catch (err) {
        alert('Erreur lors de la suppression.');
      }
    }
  };

  return (
    <div>
      <h1 className="page-title">Gestion des Utilisateurs</h1>

      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', padding: '1rem' }}>
        <div style={{ position: 'relative', flexGrow: 1 }}>
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Rechercher par nom..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}
          />
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Email</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.filter(u => `${u.nom} ${u.prenom}`.toLowerCase().includes(searchTerm.toLowerCase())).map((u) => (
              <tr key={u.idUtilisateur}>
                <td>{u.idUtilisateur}</td>
                <td style={{ fontWeight: 500 }}>{u.nom}</td>
                <td>{u.prenom}</td>
                <td>{u.email}</td>
                <td>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                    padding: '0.25rem 0.5rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600,
                    backgroundColor: u.actif ? '#d1fae5' : '#fee2e2',
                    color: u.actif ? 'var(--success-color)' : 'var(--danger-color)'
                  }}>
                    {u.actif ? <CheckCircle size={14} /> : <XCircle size={14} />}
                    {u.actif ? 'Actif' : 'Inactif'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      className={`btn ${u.actif ? 'btn-outline' : 'btn-success'}`}
                      onClick={() => handleToggleActive(u.idUtilisateur, u.actif)}
                    >
                      {u.actif ? 'Désactiver' : 'Activer'}
                    </button>
                    <button className="btn btn-outline" style={{ color: 'var(--danger-color)' }} onClick={() => handleDelete(u.idUtilisateur)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Aucun utilisateur trouvé.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserList;
