import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api';
import { Users, GraduationCap, User, FlaskConical, Filter, UserPlus, Clock, Check, ChevronLeft, ChevronRight, Search, MessageSquare, MoreHorizontal, UserMinus } from 'lucide-react';

const Network = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [connections, setConnections] = useState([]);
  const [results, setResults] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('TOUS');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAllSuggestions, setShowAllSuggestions] = useState(false);
  const [showAllConnections, setShowAllConnections] = useState(false);
  const [showAllRequests, setShowAllRequests] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const itemsPerPage = 5;

  const currentUserId = currentUser?.id || currentUser?.idUtilisateur;
  const backendOrigin = (api.defaults.baseURL || '').replace(/\/api\/?$/, '');

  const resolveMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    const normalized = String(url).replace(/\\/g, '/');
    if (normalized.startsWith('/uploads/')) return `${backendOrigin}${normalized}`;
    if (normalized.startsWith('uploads/')) return `${backendOrigin}/${normalized}`;
    if (normalized.startsWith('/')) return `${backendOrigin}${normalized}`;
    return `${backendOrigin}/${normalized}`;
  };

  const fetchConnections = async (userId) => {
    try {
      const uStr = localStorage.getItem('user');
      if (!uStr) return;
      const u = JSON.parse(uStr);
      const rolePref = u.role === 'ROLE_ENSEIGNANT' ? 'enseignants' : 'etudiants';
      const res = await api.get(`/${rolePref}/${userId}/reseau/connexions`);
      setConnections(res.data || []);
    } catch (err) {
      console.error('Erreur chargement connexions:', err);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const userStr = localStorage.getItem('user');
        if (!userStr) {
          navigate('/login');
          return;
        }
        const user = JSON.parse(userStr);
        setCurrentUser(user);
        await fetchConnections(user.id || user.idUtilisateur);
      } catch (error) {
        console.error('Erreur chargement reseau:', error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [navigate]);

  useEffect(() => {
    if (currentUserId) {
      const params = new URLSearchParams(location.search);
      const q = params.get('q') || '';
      setSearch(q);
      const rolePref = currentUser?.role === 'ROLE_ENSEIGNANT' ? 'enseignants' : 'etudiants';
      api.get(`/${rolePref}/${currentUserId}/reseau/recherche?nom=${encodeURIComponent(q)}`)
        .then((res) => {
          const users = res.data || [];
          // Filtrer l'utilisateur courant + filtrer les admins (ceux qui n'ont ni filiere ni labo ni specialite et potentiellement 'ADMIN')
          const filtered = users.filter(u => {
            if (u.idUtilisateur === currentUserId) return false;
            // Un admin n'a généralement pas ces attributs spécifiques
            if (u.role === 'ROLE_ADMIN') return false;
            if (u.nom === 'Admin' || (u.email && u.email.toLowerCase().includes('admin'))) return false;
            return true;
          });
          setResults(filtered);
        })
        .catch(() => console.error('Erreur recherche profils initiaux'));
    }
  }, [location.search, currentUserId, currentUser]);

  const handleSearch = async () => {
    try {
      const rolePref = currentUser?.role === 'ROLE_ENSEIGNANT' ? 'enseignants' : 'etudiants';
      const res = await api.get(`/${rolePref}/${currentUserId}/reseau/recherche?nom=${encodeURIComponent(search.trim() || '')}`);
      setResults((res.data || []).filter(u => u.idUtilisateur !== currentUserId && u.role !== 'ROLE_ADMIN' && !(u.email?.includes('admin'))));
      setCurrentPage(1);
    } catch (error) {
      alert('Erreur recherche profils');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const connectionByUserId = useMemo(() => {
    const map = new Map();
    connections.forEach((c) => {
      const demandeurId = c.demandeur?.idUtilisateur;
      const receveurId = c.receveur?.idUtilisateur;
      const otherId = demandeurId === currentUserId ? receveurId : demandeurId;
      if (otherId) map.set(otherId, c);
    });
    return map;
  }, [connections, currentUserId]);

  const getUserType = (u) => {
    if (u.typeUtilisateur === 'ENSEIGNANT') return 'Enseignants';
    if (u.typeUtilisateur === 'ETUDIANT') return 'Étudiants';
    // Fallback based on properties if typeUtilisateur is missing
    if (u.hasOwnProperty('laboratoire')) return 'Enseignants';
    if (u.hasOwnProperty('filiere')) return 'Étudiants';
    return 'TOUS';
  };

  const getRoleDisplay = (u) => {
    const isFemme = u.genre === 'F' || u.genre === 'FEMME';

    // 1. Logic for Students
    if (u.typeUtilisateur === 'ETUDIANT' || u.role === 'ROLE_ETUDIANT' || u.filiere) {
      const base = isFemme ? 'Étudiante' : 'Étudiant';
      if (u.filiere) return `${base} en ${u.filiere}${u.universite ? ` - ${u.universite}` : ''}`;
      return `${base}${u.universite ? ` - ${u.universite}` : ''}`;
    }

    // 2. Logic for Enseignants / Chercheurs
    if (u.typeUtilisateur === 'ENSEIGNANT' || u.role === 'ROLE_ENSEIGNANT' || u.laboratoire || u.specialite) {
      if (u.laboratoire) {
        return `Enseignant${isFemme ? 'e' : ''}-Chercheur${isFemme ? 'e' : ''}${u.laboratoire ? ` - ${u.laboratoire}` : ''}${u.universite ? ` - ${u.universite}` : ''}`;
      }
      if (u.specialite) {
        return `Chercheur${isFemme ? 'e' : ''} en ${u.specialite}${u.universite ? ` - ${u.universite}` : ''}`;
      }
      return `Enseignant${isFemme ? 'e' : ''}${u.universite ? ` - ${u.universite}` : ''}`;
    }

    // Fallback
    return 'Membre académique';
  };

  const getCompetences = (u) => {
    const comps = [];
    if (Array.isArray(u.competences)) comps.push(...u.competences.map((c) => c.intitule));
    if (comps.length === 0) {
      if (u.filiere) comps.push(u.filiere, 'Développement');
      if (u.laboratoire) comps.push('Recherche', 'Enseignement');
    }
    return comps;
  };

  const filteredResults = useMemo(() => {
    if (roleFilter === 'TOUS') return results;
    return results.filter((u) => getUserType(u) === roleFilter);
  }, [results, roleFilter]);

  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredResults.slice(start, start + itemsPerPage);
  }, [filteredResults, currentPage]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / itemsPerPage));

  const handleSendRequest = async (targetUserId) => {
    try {
      const rolePref = currentUser?.role === 'ROLE_ENSEIGNANT' ? 'enseignants' : 'etudiants';
      await api.post(`/${rolePref}/${currentUserId}/reseau/demandes/${targetUserId}`);
      await fetchConnections(currentUserId);
    } catch (error) {
      alert('Erreur envoi demande');
    }
  };

  const handleRemoveConnection = async (idConnexion) => {
    try {
      const rolePref = currentUser?.role === 'ROLE_ENSEIGNANT' ? 'enseignants' : 'etudiants';
      await api.delete(`/${rolePref}/${currentUserId}/reseau/connexions/${idConnexion}`);
      await fetchConnections(currentUserId);
    } catch (error) {
      alert('Erreur suppression connexion');
    }
  };

  const handleAcceptConnection = async (idConnexion) => {
    try {
      const rolePref = currentUser?.role === 'ROLE_ENSEIGNANT' ? 'enseignants' : 'etudiants';
      await api.put(`/${rolePref}/${currentUserId}/reseau/demandes/${idConnexion}/accepter`);
      await fetchConnections(currentUserId);
    } catch (error) {
      alert('Erreur acceptation demande');
    }
  };

  const renderActionButton = (user) => {
    const conn = connectionByUserId.get(user.idUtilisateur);
    if (!conn) {
      return (
        <button onClick={() => handleSendRequest(user.idUtilisateur)} className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition">
          <UserPlus className="w-4 h-4" /> Se connecter
        </button>
      );
    }

    const isReceiver = conn.receveur?.idUtilisateur === currentUserId;
    const isSender = conn.demandeur?.idUtilisateur === currentUserId;

    if (conn.statut === 'EN_ATTENTE' && isReceiver) {
      return (
        <div className="flex flex-col sm:flex-row gap-2">
          <button onClick={() => handleAcceptConnection(conn.idConnexion)} className="flex items-center justify-center gap-2 px-4 py-2 border border-blue-600 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition">
            <Check className="w-4 h-4" /> Accepter
          </button>
          <button onClick={() => handleRemoveConnection(conn.idConnexion)} className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 bg-white text-gray-600 rounded-lg font-bold hover:bg-gray-100 transition">
            Refuser
          </button>
        </div>
      );
    }

    if (conn.statut === 'EN_ATTENTE' && isSender) {
      return (
        <div className="flex flex-col sm:flex-row gap-2">
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 bg-white text-gray-600 rounded-lg font-bold cursor-default">
            <Clock className="w-4 h-4" /> En attente
          </button>
          <button onClick={() => handleRemoveConnection(conn.idConnexion)} className="flex items-center justify-center gap-2 px-4 py-2 border border-red-300 bg-red-50 text-red-700 rounded-lg font-bold hover:bg-red-100 transition">
            Annuler invitation
          </button>
        </div>
      );
    }

    if (conn.statut === 'ACCEPTEE') {
      return (
        <button onClick={() => handleRemoveConnection(conn.idConnexion)} className="flex items-center justify-center gap-2 px-4 py-2 border border-green-300 bg-green-50 text-green-700 rounded-lg font-bold hover:bg-green-100 transition">
          <Check className="w-4 h-4" /> Connecté
        </button>
      );
    }

    if (conn.statut === 'REFUSEE') {
      return (
        <button onClick={() => handleSendRequest(user.idUtilisateur)} className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition">
          <UserPlus className="w-4 h-4" /> Reconnecter
        </button>
      );
    }

    return null;
  };

  if (loading) return <div className="text-center py-20">Chargement...</div>;

  return (
    <div className="bg-gray-50 min-h-screen pb-10">
      <Navbar />

      {/* Main Search Header Top matching mockup */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Rechercher un profil, une compétence, une université..."
              className="w-full border border-gray-300 rounded-lg pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-700 font-medium placeholder-gray-400"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Colonne Principale (Gauche) */}
          <div className="lg:col-span-2">
            <h1 className="text-3xl font-bold text-gray-900 mb-6 font-sans tracking-tight">Rechercher des profils</h1>

            {/* Filters Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => { setRoleFilter('TOUS'); setCurrentPage(1); }}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg font-semibold text-sm transition-colors ${roleFilter === 'TOUS' ? 'bg-blue-600 text-white shadow-sm' : 'border border-gray-300 text-gray-700 bg-white hover:bg-gray-50'}`}
                >
                  <Users className="w-5 h-5" /> Tous
                </button>
                <button
                  onClick={() => { setRoleFilter('Étudiants'); setCurrentPage(1); }}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg font-semibold text-sm transition-colors ${roleFilter === 'Étudiants' ? 'bg-blue-600 text-white shadow-sm' : 'border border-gray-300 text-gray-700 bg-white hover:bg-gray-50'}`}
                >
                  <GraduationCap className="w-5 h-5" /> Étudiants
                </button>
                <button
                  onClick={() => { setRoleFilter('Enseignants'); setCurrentPage(1); }}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg font-semibold text-sm transition-colors ${roleFilter === 'Enseignants' ? 'bg-blue-600 text-white shadow-sm' : 'border border-gray-300 text-gray-700 bg-white hover:bg-gray-50'}`}
                >
                  <User className="w-5 h-5" /> Enseignants
                </button>
              </div>
              <button className="flex items-center gap-2 px-5 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 font-semibold text-sm transition-colors shadow-sm">
                <Filter className="w-4 h-4" /> Filtres
              </button>
            </div>

            <p className="text-gray-500 font-medium mb-4 text-sm">{filteredResults.length} résultats trouvés</p>

            {/* Results List */}
            <div className="space-y-4">
              {paginatedResults.length > 0 ? (
                paginatedResults.map((u) => {
                  const photo = resolveMediaUrl(u.photoProfil || '');
                  const comps = getCompetences(u);
                  return (
                    <div key={u.idUtilisateur} className="bg-white flex flex-col sm:flex-row sm:items-center justify-between p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow gap-4">
                      <div className="flex items-start gap-4 sm:gap-6 w-full sm:w-auto">
                        {photo ? (
                          <img src={photo} alt={`${u.prenom} ${u.nom}`} className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xl flex-shrink-0">
                            {u.prenom?.charAt(0)}{u.nom?.charAt(0)}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2 truncate">
                            {u.prenom} {u.nom}
                            <span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span>
                          </h3>
                          <p className="text-blue-600 font-medium text-sm mt-0.5 truncate">{getRoleDisplay(u)}</p>

                          {/* Tags */}
                          {comps.length > 0 && (
                            <div className="flex items-center gap-2 mt-3 flex-wrap">
                              {comps.slice(0, 3).map((comp, idx) => (
                                <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded-full border border-blue-100">
                                  {comp}
                                </span>
                              ))}
                              {comps.length > 3 && (
                                <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full border border-gray-200">
                                  +{comps.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex-shrink-0 flex sm:justify-end mt-2 sm:mt-0 w-full sm:w-auto">
                        {renderActionButton(u)}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white p-10 rounded-xl border border-gray-200 text-center shadow-sm">
                  <p className="text-gray-500 font-medium">Aucun résultat trouvé pour votre recherche.</p>
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                {Array.from({ length: totalPages }).slice(0, 5).map((_, idx) => (
                  <button key={idx + 1} onClick={() => setCurrentPage(idx + 1)} className={`w-9 h-9 flex items-center justify-center rounded-lg font-bold text-sm ${currentPage === idx + 1 ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
                    {idx + 1}
                  </button>
                ))}
                <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Colonne de droite (Sidebar) */}
          <div className="space-y-6">

            {/* Vous connaissez peut-être */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Vous connaissez peut-être</h3>
                <button onClick={() => setShowAllSuggestions(!showAllSuggestions)} className="text-sm font-semibold text-blue-600 hover:underline">
                  {showAllSuggestions ? 'Voir moins' : 'Voir tout'}
                </button>
              </div>
              <div className="space-y-4">
                {results.filter(u => !connectionByUserId.has(u.idUtilisateur)).slice(0, showAllSuggestions ? undefined : 3).map(u => {
                  const photo = resolveMediaUrl(u.photoProfil);
                  return (
                    <div key={'sugg-' + u.idUtilisateur} className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-blue-100 flex justify-center items-center font-bold text-blue-600">
                        {photo ? <img src={photo} className="w-full h-full object-cover" /> : u.nom.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-gray-900 truncate">{u.prenom} {u.nom}</p>
                        <p className="text-xs text-gray-500 truncate">{getRoleDisplay(u)}</p>
                        <button onClick={() => handleSendRequest(u.idUtilisateur)} className="mt-2 flex items-center gap-1.5 px-3 py-1.5 border border-blue-600 text-blue-600 text-xs font-semibold rounded-full hover:bg-blue-50 transition">
                          <UserPlus className="w-3.5 h-3.5" /> Se connecter
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mes connexions */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Mes connexions ({connections.filter(c => c.statut === 'ACCEPTEE').length})</h3>
                <button onClick={() => setShowAllConnections(!showAllConnections)} className="text-sm font-semibold text-blue-600 hover:underline">
                  {showAllConnections ? 'Voir moins' : 'Voir tout'}
                </button>
              </div>
              <div className="space-y-4">
                {connections.filter(c => c.statut === 'ACCEPTEE').slice(0, showAllConnections ? undefined : 3).map(c => {
                  const friend = c.demandeur?.idUtilisateur === currentUserId ? c.receveur : c.demandeur;
                  if (!friend) return null;
                  const photo = resolveMediaUrl(friend.photoProfil);
                  return (
                    <div key={'conn-' + c.idConnexion} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-blue-100 flex justify-center items-center font-bold text-blue-600 text-xs">
                        {photo ? <img src={photo} className="w-full h-full object-cover" /> : friend.nom.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-gray-900 truncate">{friend.prenom} {friend.nom} <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block"></span></p>
                        <p className="text-xs text-gray-500 truncate">{getRoleDisplay(friend)}</p>
                      </div>
                      <div className="flex gap-1 relative">
                        <button onClick={() => navigate('/messagerie', { state: { openChatWith: friend } })} className="w-8 h-8 rounded border border-gray-200 text-blue-600 flex items-center justify-center hover:bg-blue-50 transition"><MessageSquare className="w-4 h-4" /></button>

                        <div className="relative">
                          <button onClick={() => setOpenDropdownId(openDropdownId === c.idConnexion ? null : c.idConnexion)} className="w-8 h-8 rounded border border-gray-200 text-gray-500 flex items-center justify-center hover:bg-gray-50 transition">
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {openDropdownId === c.idConnexion && (
                            <div className="absolute right-0 top-10 mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10 py-1">
                              <button onClick={() => { handleRemoveConnection(c.idConnexion); setOpenDropdownId(null); }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition">
                                <UserMinus className="w-4 h-4" /> Supprimer la relation
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Demandes de connexion */}
            {connections.filter(c => c.statut === 'EN_ATTENTE' && c.receveur?.idUtilisateur === currentUserId).length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-900">Demandes de connexion ({connections.filter(c => c.statut === 'EN_ATTENTE' && c.receveur?.idUtilisateur === currentUserId).length})</h3>
                </div>
                <div className="space-y-4">
                  {connections.filter(c => c.statut === 'EN_ATTENTE' && c.receveur?.idUtilisateur === currentUserId).slice(0, showAllRequests ? undefined : 3).map(c => {
                    const friend = c.demandeur;
                    const photo = resolveMediaUrl(friend.photoProfil);
                    return (
                      <div key={'req-' + c.idConnexion} className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-blue-100 flex justify-center items-center font-bold text-blue-600 text-xs">
                          {photo ? <img src={photo} className="w-full h-full object-cover" /> : friend.nom.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm text-gray-900 truncate">{friend.prenom} {friend.nom}</p>
                          <p className="text-xs text-gray-500 truncate">{getRoleDisplay(friend)}</p>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => handleAcceptConnection(c.idConnexion)} className="w-8 h-8 rounded bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition"><Check className="w-4 h-4" /></button>
                          <button onClick={() => handleRemoveConnection(c.idConnexion)} className="w-8 h-8 rounded border border-gray-200 text-gray-500 flex items-center justify-center hover:bg-gray-50 transition">X</button>
                        </div>
                      </div>
                    );
                  })}
                  {connections.filter(c => c.statut === 'EN_ATTENTE' && c.receveur?.idUtilisateur === currentUserId).length > 3 && (
                    <div className="text-center mt-2">
                      <button onClick={() => setShowAllRequests(!showAllRequests)} className="text-sm font-semibold text-blue-600 hover:underline">
                        {showAllRequests ? 'Voir moins' : 'Voir toutes les demandes'}
                      </button>
                    </div>
                  )}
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

