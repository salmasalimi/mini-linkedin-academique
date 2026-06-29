import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api';
import {
  Users, GraduationCap, User, Filter, UserPlus, Clock,
  Check, ChevronLeft, ChevronRight, Search, MessageSquare,
  MoreHorizontal, UserMinus
} from 'lucide-react';

const Network = () => {
  const navigate  = useNavigate();
  const location  = useLocation();

  const [currentUser,          setCurrentUser]          = useState(null);
  const [connections,          setConnections]          = useState([]);
  const [results,              setResults]              = useState([]);
  const [search,               setSearch]               = useState('');
  const [loading,              setLoading]              = useState(true);
  const [roleFilter,           setRoleFilter]           = useState('TOUS');
  const [currentPage,          setCurrentPage]          = useState(1);
  const [showAllSuggestions,   setShowAllSuggestions]   = useState(false);
  const [showAllConnections,   setShowAllConnections]   = useState(false);
  const [showAllRequests,      setShowAllRequests]      = useState(false);
  const [openDropdownId,       setOpenDropdownId]       = useState(null);

  const itemsPerPage = 5;

  /* ─── helpers ─── */
  const backendOrigin = (api.defaults?.baseURL || '').replace(/\/api\/?$/, '');

  const resolveMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    const n = String(url).replace(/\\/g, '/');
    if (n.startsWith('/uploads/') || n.startsWith('/')) return `${backendOrigin}${n}`;
    return `${backendOrigin}/${n}`;
  };

  /* ─── rôle helpers ─── */
  const getRolePref = (user) =>
      (user?.role === 'ROLE_ENSEIGNANT' || user?.typeUtilisateur === 'ENSEIGNANT')
          ? 'enseignants'
          : 'etudiants';

  /* ─── load connexions ─── */
  const fetchConnections = async (user) => {
    try {
      const uid      = user?.id || user?.idUtilisateur;
      const rolePref = getRolePref(user);
      const res      = await api.get(`/${rolePref}/${uid}/reseau/connexions`);
      setConnections(res.data || []);
    } catch (err) {
      console.error('Erreur chargement connexions:', err);
    }
  };

  /* ─── search utilisateurs ─── */
  const searchUsers = async (user, keyword = '') => {
    try {
      const uid      = user?.id || user?.idUtilisateur;
      const rolePref = getRolePref(user);
      const res      = await api.get(`/${rolePref}/${uid}/reseau/recherche?nom=${encodeURIComponent(keyword)}`);

      const filtered = (Array.isArray(res.data) ? res.data : []).filter(u => {
        if (String(u.idUtilisateur) === String(uid))             return false;
        if (u.role === 'ROLE_ADMIN' || u.typeUtilisateur === 'ADMIN') return false;
        if (u.nom?.toLowerCase() === 'admin' || u.email?.toLowerCase().includes('admin')) return false;
        return true;
      });

      setResults(filtered);
    } catch (err) {
      console.error('Erreur recherche profils :', err);
    }
  };

  /* ─── init ─── */
  useEffect(() => {
    const init = async () => {
      try {
        const userStr = localStorage.getItem('user');
        if (!userStr) { navigate('/login'); return; }
        const user = JSON.parse(userStr);
        setCurrentUser(user);

        const params  = new URLSearchParams(location.search);
        const q       = params.get('q') || '';
        setSearch(q);

        await Promise.all([
          fetchConnections(user),
          searchUsers(user, q),
        ]);
      } catch (err) {
        console.error('Erreur chargement reseau:', err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [navigate]);

  /* ─── re-search when URL ?q changes ─── */
  useEffect(() => {
    if (!currentUser) return;
    const params = new URLSearchParams(location.search);
    const q      = params.get('q') || '';
    setSearch(q);
    searchUsers(currentUser, q);
  }, [location.search]);

  const currentUserId = currentUser?.id || currentUser?.idUtilisateur;

  /* ─── action handlers ─── */
  const handleSearch = () => {
    if (!currentUser) return;
    setCurrentPage(1);
    searchUsers(currentUser, search.trim());
  };

  const handleSendRequest = async (targetUserId) => {
    try {
      const rolePref = getRolePref(currentUser);
      await api.post(`/${rolePref}/${currentUserId}/reseau/demandes/${targetUserId}`);
      await fetchConnections(currentUser);
    } catch { alert('Erreur envoi demande'); }
  };

  const handleAcceptConnection = async (idConnexion) => {
    try {
      const rolePref = getRolePref(currentUser);
      await api.put(`/${rolePref}/${currentUserId}/reseau/demandes/${idConnexion}/accepter`);
      await fetchConnections(currentUser);
    } catch { alert('Erreur acceptation demande'); }
  };

  const handleRefuseConnection = async (idConnexion) => {
    try {
      const rolePref = getRolePref(currentUser);
      await api.put(`/${rolePref}/${currentUserId}/reseau/demandes/${idConnexion}/refuser`);
      await fetchConnections(currentUser);
    } catch { alert('Erreur refus demande'); }
  };

  const handleRemoveConnection = async (idConnexion) => {
    try {
      const rolePref = getRolePref(currentUser);
      await api.delete(`/${rolePref}/${currentUserId}/reseau/connexions/${idConnexion}`);
      await fetchConnections(currentUser);
    } catch { alert('Erreur suppression connexion'); }
  };

  /* ─── connexion map ─── */
  const connectionByUserId = useMemo(() => {
    const map = new Map();
    connections.forEach((c) => {
      const demandeurId = c.demandeur?.idUtilisateur;
      const receveurId  = c.receveur?.idUtilisateur;
      const otherId     = String(demandeurId) === String(currentUserId) ? receveurId : demandeurId;
      if (otherId) map.set(String(otherId), c);
    });
    return map;
  }, [connections, currentUserId]);

  /* ─── display helpers ─── */
  const getUserType = (u) => {
    if (u.typeUtilisateur === 'ENSEIGNANT' || u.role === 'ROLE_ENSEIGNANT' || u.laboratoire) return 'Enseignants';
    if (u.typeUtilisateur === 'ETUDIANT'   || u.role === 'ROLE_ETUDIANT'   || u.filiere)     return 'Étudiants';
    return 'TOUS';
  };

  const getRoleDisplay = (u) => {
    const f = u.genre === 'F' || u.genre === 'FEMME';
    if (u.typeUtilisateur === 'ETUDIANT' || u.role === 'ROLE_ETUDIANT' || u.filiere) {
      const base = f ? 'Étudiante' : 'Étudiant';
      return `${base}${u.filiere ? ` en ${u.filiere}` : ''}${u.universite ? ` — ${u.universite}` : ''}`;
    }
    if (u.typeUtilisateur === 'ENSEIGNANT' || u.role === 'ROLE_ENSEIGNANT' || u.laboratoire || u.specialite) {
      if (u.laboratoire) return `Enseignant${f ? 'e' : ''}-Chercheur${f ? 'e' : ''} — ${u.laboratoire}${u.universite ? ` — ${u.universite}` : ''}`;
      if (u.specialite)  return `Chercheur${f ? 'e' : ''} en ${u.specialite}${u.universite ? ` — ${u.universite}` : ''}`;
      return `Enseignant${f ? 'e' : ''}${u.universite ? ` — ${u.universite}` : ''}`;
    }
    return 'Membre académique';
  };

  const getCompetences = (u) => {
    const comps = [];
    if (Array.isArray(u.competences)) comps.push(...u.competences.map(c => c.intitule || c.nom).filter(Boolean));
    if (comps.length === 0) {
      if (u.filiere)     comps.push(u.filiere, 'Développement');
      if (u.laboratoire) comps.push('Recherche', 'Enseignement');
    }
    return comps;
  };

  /* ─── filters & pagination ─── */
  const filteredResults = useMemo(() =>
          roleFilter === 'TOUS' ? results : results.filter(u => getUserType(u) === roleFilter),
      [results, roleFilter]
  );

  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredResults.slice(start, start + itemsPerPage);
  }, [filteredResults, currentPage]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / itemsPerPage));

  /* ─── action button per user ─── */
  const renderActionButton = (user) => {
    const conn = connectionByUserId.get(String(user.idUtilisateur));

    if (!conn) return (
        <button onClick={() => handleSendRequest(user.idUtilisateur)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition text-sm">
          <UserPlus className="w-4 h-4" /> Se connecter
        </button>
    );

    const isReceiver = String(conn.receveur?.idUtilisateur)  === String(currentUserId);
    const isSender   = String(conn.demandeur?.idUtilisateur) === String(currentUserId);

    if (conn.statut === 'EN_ATTENTE' && isReceiver) return (
        <div className="flex gap-2">
          <button onClick={() => handleAcceptConnection(conn.idConnexion)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition text-sm">
            <Check className="w-4 h-4" /> Accepter
          </button>
          <button onClick={() => handleRefuseConnection(conn.idConnexion)}
                  className="flex items-center gap-1.5 px-4 py-2 border border-gray-300 bg-white text-gray-600 rounded-lg font-bold hover:bg-gray-100 transition text-sm">
            Refuser
          </button>
        </div>
    );

    if (conn.statut === 'EN_ATTENTE' && isSender) return (
        <div className="flex gap-2">
        <span className="flex items-center gap-1.5 px-4 py-2 border border-gray-300 text-gray-500 rounded-lg text-sm font-semibold">
          <Clock className="w-4 h-4" /> En attente
        </span>
          <button onClick={() => handleRemoveConnection(conn.idConnexion)}
                  className="flex items-center gap-1.5 px-4 py-2 border border-red-200 bg-red-50 text-red-600 rounded-lg font-bold hover:bg-red-100 transition text-sm">
            Annuler
          </button>
        </div>
    );

    if (conn.statut === 'ACCEPTEE') return (
        <span className="flex items-center gap-1.5 px-4 py-2 border border-green-200 bg-green-50 text-green-700 rounded-lg text-sm font-semibold">
        <Check className="w-4 h-4" /> Connecté
      </span>
    );

    if (conn.statut === 'REFUSEE') return (
        <button onClick={() => handleSendRequest(user.idUtilisateur)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition text-sm">
          <UserPlus className="w-4 h-4" /> Reconnecter
        </button>
    );

    return null;
  };

  if (loading) return <div className="text-center py-20 text-gray-500">Chargement...</div>;

  /* ─── accepted & pending connexions ─── */
  const acceptedConns = connections.filter(c => c.statut === 'ACCEPTEE');
  const pendingConns  = connections.filter(c => c.statut === 'EN_ATTENTE' && String(c.receveur?.idUtilisateur) === String(currentUserId));

  /* ─── render ─── */
  return (
      <div className="bg-gray-50 min-h-screen pb-10">
        <Navbar />

        {/* Search bar */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                  type="text"
                  placeholder="Rechercher un profil, une compétence, une université..."
                  className="w-full border border-gray-300 rounded-lg pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition text-gray-700 placeholder-gray-400"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* ── Colonne principale ── */}
            <div className="lg:col-span-2">
              <h1 className="text-3xl font-bold text-gray-900 mb-6 tracking-tight">Rechercher des profils</h1>

              {/* Filters */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Tous',         value: 'TOUS',         icon: <Users className="w-4 h-4" /> },
                    { label: 'Étudiants',    value: 'Étudiants',    icon: <GraduationCap className="w-4 h-4" /> },
                    { label: 'Enseignants',  value: 'Enseignants',  icon: <User className="w-4 h-4" /> },
                  ].map(f => (
                      <button key={f.value}
                              onClick={() => { setRoleFilter(f.value); setCurrentPage(1); }}
                              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
                                  roleFilter === f.value
                                      ? 'bg-blue-600 text-white shadow-sm'
                                      : 'border border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                              }`}>
                        {f.icon} {f.label}
                      </button>
                  ))}
                </div>
                <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 font-semibold text-sm transition shadow-sm">
                  <Filter className="w-4 h-4" /> Filtres
                </button>
              </div>

              <p className="text-gray-500 text-sm mb-4">{filteredResults.length} résultat{filteredResults.length !== 1 ? 's' : ''} trouvé{filteredResults.length !== 1 ? 's' : ''}</p>

              {/* Results */}
              <div className="space-y-4">
                {paginatedResults.length > 0 ? paginatedResults.map(u => {
                  const photo = resolveMediaUrl(u.photoProfil || '');
                  const comps = getCompetences(u);
                  return (
                      <div key={u.idUtilisateur}
                           className="bg-white flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition gap-4">
                        <div className="flex items-start gap-4 w-full sm:w-auto">
                          {photo
                              ? <img src={photo} alt={`${u.prenom} ${u.nom}`} className="w-16 h-16 rounded-full object-cover flex-shrink-0" />
                              : <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xl flex-shrink-0">
                                {u.prenom?.charAt(0)}{u.nom?.charAt(0)}
                              </div>
                          }
                          <div className="min-w-0 flex-1">
                            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 truncate">
                              {u.prenom} {u.nom}
                              <span className="w-2 h-2 rounded-full bg-green-500 inline-block flex-shrink-0" />
                            </h3>
                            <p className="text-blue-600 font-medium text-sm mt-0.5 truncate">{getRoleDisplay(u)}</p>
                            {comps.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                  {comps.slice(0, 3).map((c, i) => (
                                      <span key={i} className="px-2.5 py-0.5 bg-blue-50 text-blue-600 text-xs font-semibold rounded-full border border-blue-100">{c}</span>
                                  ))}
                                  {comps.length > 3 && (
                                      <span className="px-2.5 py-0.5 bg-gray-100 text-gray-500 text-xs font-semibold rounded-full border border-gray-200">+{comps.length - 3}</span>
                                  )}
                                </div>
                            )}
                          </div>
                        </div>
                        <div className="flex-shrink-0 sm:justify-end">
                          {renderActionButton(u)}
                        </div>
                      </div>
                  );
                }) : (
                    <div className="bg-white p-10 rounded-xl border border-gray-200 text-center shadow-sm">
                      <p className="text-gray-500">Aucun résultat trouvé pour votre recherche.</p>
                    </div>
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-8">
                    <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                            className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                        <button key={p} onClick={() => setCurrentPage(p)}
                                className={`w-9 h-9 flex items-center justify-center rounded-lg font-bold text-sm transition ${
                                    currentPage === p ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                                }`}>{p}</button>
                    ))}
                    <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                            className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
              )}
            </div>

            {/* ── Sidebar ── */}
            <div className="space-y-5">

              {/* Suggestions */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-900">Vous connaissez peut-être</h3>
                  <button onClick={() => setShowAllSuggestions(v => !v)} className="text-sm font-semibold text-blue-600 hover:underline">
                    {showAllSuggestions ? 'Voir moins' : 'Voir tout'}
                  </button>
                </div>
                <div className="space-y-4">
                  {results
                      .filter(u => !connectionByUserId.has(String(u.idUtilisateur)))
                      .slice(0, showAllSuggestions ? undefined : 3)
                      .map(u => {
                        const photo = resolveMediaUrl(u.photoProfil);
                        return (
                            <div key={'sugg-' + u.idUtilisateur} className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-blue-100 flex items-center justify-center font-bold text-blue-600 text-sm">
                                {photo ? <img src={photo} className="w-full h-full object-cover" alt="" /> : `${u.prenom?.charAt(0)}${u.nom?.charAt(0)}`}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-sm text-gray-900 truncate">{u.prenom} {u.nom}</p>
                                <p className="text-xs text-gray-500 truncate">{getRoleDisplay(u)}</p>
                                <button onClick={() => handleSendRequest(u.idUtilisateur)}
                                        className="mt-1.5 flex items-center gap-1 px-3 py-1 border border-blue-600 text-blue-600 text-xs font-semibold rounded-full hover:bg-blue-50 transition">
                                  <UserPlus className="w-3 h-3" /> Se connecter
                                </button>
                              </div>
                            </div>
                        );
                      })}
                  {results.filter(u => !connectionByUserId.has(String(u.idUtilisateur))).length === 0 && (
                      <p className="text-xs text-gray-400 text-center py-2">Aucune suggestion pour l'instant</p>
                  )}
                </div>
              </div>

              {/* Mes connexions */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-900">Mes connexions ({acceptedConns.length})</h3>
                  <button onClick={() => setShowAllConnections(v => !v)} className="text-sm font-semibold text-blue-600 hover:underline">
                    {showAllConnections ? 'Voir moins' : 'Voir tout'}
                  </button>
                </div>
                <div className="space-y-3">
                  {acceptedConns.slice(0, showAllConnections ? undefined : 3).map(c => {
                    const friend = String(c.demandeur?.idUtilisateur) === String(currentUserId) ? c.receveur : c.demandeur;
                    if (!friend) return null;
                    const photo = resolveMediaUrl(friend.photoProfil);
                    return (
                        <div key={'conn-' + c.idConnexion} className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 bg-blue-100 flex items-center justify-center font-bold text-blue-600 text-xs">
                            {photo ? <img src={photo} className="w-full h-full object-cover" alt="" /> : `${friend.prenom?.charAt(0)}${friend.nom?.charAt(0)}`}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm text-gray-900 truncate flex items-center gap-1">
                              {friend.prenom} {friend.nom}
                              <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block" />
                            </p>
                            <p className="text-xs text-gray-500 truncate">{getRoleDisplay(friend)}</p>
                          </div>
                          <div className="flex gap-1 relative flex-shrink-0">
                            <button
                                onClick={() => navigate('/messagerie', { state: { openChatWith: friend } })}
                                className="w-8 h-8 rounded border border-gray-200 text-blue-600 flex items-center justify-center hover:bg-blue-50 transition">
                              <MessageSquare className="w-3.5 h-3.5" />
                            </button>
                            <div className="relative">
                              <button
                                  onClick={() => setOpenDropdownId(openDropdownId === c.idConnexion ? null : c.idConnexion)}
                                  className="w-8 h-8 rounded border border-gray-200 text-gray-500 flex items-center justify-center hover:bg-gray-50 transition">
                                <MoreHorizontal className="w-3.5 h-3.5" />
                              </button>
                              {openDropdownId === c.idConnexion && (
                                  <div className="absolute right-0 top-9 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10 py-1">
                                    <button
                                        onClick={() => { handleRemoveConnection(c.idConnexion); setOpenDropdownId(null); }}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition">
                                      <UserMinus className="w-4 h-4" /> Supprimer la relation
                                    </button>
                                  </div>
                              )}
                            </div>
                          </div>
                        </div>
                    );
                  })}
                  {acceptedConns.length === 0 && (
                      <p className="text-xs text-gray-400 text-center py-2">Aucune connexion pour l'instant</p>
                  )}
                </div>
              </div>

              {/* Demandes reçues */}
              {pendingConns.length > 0 && (
                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-gray-900">Demandes reçues ({pendingConns.length})</h3>
                      {pendingConns.length > 3 && (
                          <button onClick={() => setShowAllRequests(v => !v)} className="text-sm font-semibold text-blue-600 hover:underline">
                            {showAllRequests ? 'Voir moins' : 'Voir tout'}
                          </button>
                      )}
                    </div>
                    <div className="space-y-3">
                      {pendingConns.slice(0, showAllRequests ? undefined : 3).map(c => {
                        const friend = c.demandeur;
                        if (!friend) return null;
                        const photo = resolveMediaUrl(friend.photoProfil);
                        return (
                            <div key={'req-' + c.idConnexion} className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 bg-blue-100 flex items-center justify-center font-bold text-blue-600 text-xs">
                                {photo ? <img src={photo} className="w-full h-full object-cover" alt="" /> : `${friend.prenom?.charAt(0)}${friend.nom?.charAt(0)}`}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-sm text-gray-900 truncate">{friend.prenom} {friend.nom}</p>
                                <p className="text-xs text-gray-500 truncate">{getRoleDisplay(friend)}</p>
                              </div>
                              <div className="flex gap-1 flex-shrink-0">
                                <button onClick={() => handleAcceptConnection(c.idConnexion)}
                                        className="w-8 h-8 rounded bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition">
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button onClick={() => handleRefuseConnection(c.idConnexion)}
                                        className="w-8 h-8 rounded border border-gray-200 text-gray-500 flex items-center justify-center hover:bg-gray-50 transition text-xs font-bold">
                                  ✕
                                </button>
                              </div>
                            </div>
                        );
                      })}
                    </div>
                  </div>
              )}

            </div>
          </div>
        </div>
      </div>
  );
};

export default Network;
