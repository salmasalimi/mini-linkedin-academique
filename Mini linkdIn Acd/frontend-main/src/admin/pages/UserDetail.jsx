import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import { ArrowLeft, User as UserIcon, Calendar, Mail, Shield, CheckCircle, XCircle, Trash2 } from 'lucide-react';

const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get(`/admin/users/${id}`);
        setUser(res.data);
      } catch (err) {
        console.error("User not found", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  const handleToggleActive = async (isActive) => {
    try {
      if (isActive) {
        await api.put(`/admin/users/${id}/desactiver`);
      } else {
        await api.put(`/admin/users/${id}/activer`);
      }
      // re-fetch
      const res = await api.get(`/admin/users/${id}`);
      setUser(res.data);
    } catch (err) {
      alert('Erreur lors du changement de statut.');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Voulez-vous vraiment supprimer cet utilisateur définitivement ?')) {
      try {
        await api.delete(`/admin/users/${id}`);
        navigate('/admin/users');
      } catch (err) {
        alert('Erreur lors de la suppression.');
      }
    }
  };

  if (loading) return <div className="p-8 text-gray-500">Chargement des données...</div>;
  if (!user) return <div className="p-8 text-red-500">Utilisateur introuvable.</div>;

  return (
    <div>
      <div className="mb-6">
        <Link to="/admin/users" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#0A66C2] transition-colors">
          <ArrowLeft size={16} /> Retour à la liste
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-8">
        <div className="h-32 bg-gradient-to-r from-[#0A66C2] to-blue-400"></div>
        <div className="px-8 pb-8 relative">
          <div className="absolute -top-16 w-32 h-32 bg-white rounded-full p-2 border border-gray-200">
            <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center text-[#0A66C2] shadow-sm">
              <UserIcon size={64} />
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-4">
            <button 
              className={`px-4 py-2 text-sm font-medium rounded-md border transition-colors ${user.actif ? 'border-gray-200 text-gray-700 hover:bg-gray-50' : 'bg-green-600 text-white hover:bg-green-700 border-green-600'}`} 
              onClick={() => handleToggleActive(user.actif)}
            >
              {user.actif ? 'Désactiver le compte' : 'Réactiver le compte'}
            </button>
            <button 
              className="px-4 py-2 text-sm font-medium rounded-md bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex items-center gap-2" 
              onClick={handleDelete}
            >
              <Trash2 size={16} /> Supprimer
            </button>
          </div>

          <div className="mt-8">
            <h1 className="text-3xl font-bold text-gray-900">{user.prenom} {user.nom}</h1>
            <div className="text-gray-500 mt-1">ID Utilisateur: {user.idUtilisateur}</div>
            
            <div className="flex flex-wrap gap-4 mt-6">
              <div className="flex items-center gap-2 text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg text-sm">
                <Mail size={16} className="text-[#0A66C2]" /> {user.email}
              </div>
              <div className="flex items-center gap-2 text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg text-sm">
                <Shield size={16} className="text-[#0A66C2]" /> Rôle : <span className="font-semibold text-gray-800">{user.role}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg text-sm">
                <Calendar size={16} className="text-[#0A66C2]" /> Inscrit le {user.dateCreation ? new Date(user.dateCreation).toLocaleDateString() : 'N/A'}
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${user.actif ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {user.actif ? <CheckCircle size={16} /> : <XCircle size={16} />}
                {user.actif ? 'Compte Actif' : 'Compte Inactif'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Derniers Contenus (Posts & Projets)</h2>
          <div className="text-center py-8 text-sm text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-200">
            Cet utilisateur n'a pas encore de contenu, ou l'API ne fournit pas encore cette vue détaillée.
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Historique des connexions</h2>
          <div className="text-center py-8 text-sm text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-200">
            L'historique n'est pas disponible.
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetail;
