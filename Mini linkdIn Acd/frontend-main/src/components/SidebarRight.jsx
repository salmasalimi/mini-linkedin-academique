import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

const SidebarRight = ({ currentUser }) => {
  const navigate = useNavigate();
  const [suggestions, setSuggestions] = useState([]);
  const [groups, setGroups] = useState([]);

  const resolveMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    if (url.startsWith('/uploads/')) return `${api.defaults.baseURL}${url}`;
    return url;
  };

  useEffect(() => {
    const loadSidebarData = async () => {
      try {
        const realId = currentUser?.id || currentUser?.idUtilisateur;
        if (!realId) return;
        const [usersRes, groupsRes, connexionsRes] = await Promise.all([
          api.get(`/etudiants/${realId}/reseau/recherche?nom=`),
          api.get(`/etudiants/${realId}/groupes/tous`),
          api.get(`/etudiants/${realId}/reseau/connexions`)
        ]);

        // Build a set of IDs already connected (any status)
        const connectedIds = new Set();
        connectedIds.add(String(realId));
        (connexionsRes.data || []).forEach(c => {
          if (c.demandeur?.idUtilisateur) connectedIds.add(String(c.demandeur.idUtilisateur));
          if (c.receveur?.idUtilisateur) connectedIds.add(String(c.receveur.idUtilisateur));
        });

        const users = (usersRes.data || [])
          .filter((u) => !connectedIds.has(String(u.idUtilisateur)) && (u.filiere !== undefined || u.laboratoire !== undefined))
          .slice(0, 6)
          .map((u, idx) => ({
            id: u.idUtilisateur,
            name: `${u.prenom || ''} ${u.nom || ''}`.trim() || 'Étudiant',
            role: `${u.filiere || 'Étudiant'}${u.universite ? ` à ${u.universite}` : ''}`,
            initials: `${u.prenom?.charAt(0) || ''}${u.nom?.charAt(0) || ''}`.toUpperCase() || 'ET',
            photo: resolveMediaUrl(u.photoProfil || ''),
            common: `${12 - idx} relations en commun`
          }));
        setSuggestions(users);

        const apiGroups = (groupsRes.data || []).slice(0, 6).map((g) => ({
          id: g.idGroupe,
          name: g.nom || 'Groupe',
          members: `${g.membres?.length || 0} membres`
        }));
        setGroups(apiGroups);
      } catch (err) {
        console.error('Erreur chargement sidebar droite', err);
      }
    };
    loadSidebarData();
  }, [currentUser?.id, currentUser?.idUtilisateur]);

  const handleConnect = async (targetId) => {
    try {
      const realId = currentUser?.id || currentUser?.idUtilisateur;
      await api.post(`/etudiants/${realId}/reseau/demandes/${targetId}`);
      alert('Demande de connexion envoyée !');
      setSuggestions((prev) => prev.filter((u) => u.id !== targetId));
    } catch (err) {
      alert('Erreur envoi demande');
      console.error(err);
    }
  };

  return (
    <div className="space-y-4 sticky top-20">
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-tight">Suggestions de connexions</h3>
          <Link to="/reseau" className="text-xs font-bold text-linkedin-blue hover:bg-blue-50 px-2 py-1 rounded transition">Voir tout</Link>
        </div>

        <div className="flex flex-col gap-4">
          {suggestions.map((sug) => (
            <div key={sug.id} className="flex gap-2.5 items-start">
              {sug.photo ? (
                <img src={sug.photo} alt={sug.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center font-bold text-gray-600 text-xs">
                  {sug.initials}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 hover:text-linkedin-blue cursor-pointer truncate">{sug.name}</p>
                <p className="text-[11px] text-gray-500 line-clamp-1 pb-1">{sug.role}</p>
                <button onClick={() => handleConnect(sug.id)} className="w-full mt-1 border border-linkedin-blue text-linkedin-blue rounded-full py-1 text-xs font-bold hover:bg-blue-50 transition-colors">
                  + Se connecter
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-tight">Groupes populaires</h3>
          <Link to="/groupes" className="text-xs font-bold text-linkedin-blue hover:bg-blue-50 px-2 py-1 rounded transition">Voir tout</Link>
        </div>

        <div className="space-y-4">
          {groups.map((g) => (
            <div
              key={g.id}
              onClick={() => navigate('/groupes', { state: { selectedGroupId: g.id } })}
              className="flex items-center gap-3 group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-linkedin-blue flex items-center justify-center font-bold shadow-sm transition-transform group-hover:scale-105">
                {g.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 group-hover:text-linkedin-blue truncate transition-colors">{g.name}</p>
                <p className="text-[11px] text-gray-500">{g.members}</p>
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={() => navigate('/groupes', { state: { openCreateModal: true } })}
          className="w-full mt-5 border-2 border-dashed border-gray-300 rounded-xl py-3 text-sm font-bold text-gray-600 hover:border-linkedin-blue hover:text-linkedin-blue hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
        >
          <span className="text-lg">+</span> Créer un groupe
        </button>
      </div>
    </div>
  );
};

export default SidebarRight;
