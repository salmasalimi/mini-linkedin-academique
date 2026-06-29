import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Home, Users, Briefcase, MessageSquare, Bell, User, Star, FileText, ThumbsUp, MessageCircle, UserPlus, Mail, Trash2, Calendar } from 'lucide-react';
import api from '../api';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [userPhoto, setUserPhoto] = useState(null);

  // Nouveaux états pour la recherche globale
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
      if (!event.target.closest('.notif-container')) {
        setShowNotifDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const u = JSON.parse(userStr);
      const uid = u.id || u.idUtilisateur;
      if (!uid) return;

      fetchNotifications(uid);
      fetchMessagesCount(uid);

      const fetchPhoto = async () => {
        try {
          if (u.role === 'ROLE_ENSEIGNANT') {
            const res = await api.get(`/enseignants/${uid}/profil`);
            if (res.data?.photo) setUserPhoto(res.data.photo);
          } else if (u.role !== 'ROLE_ADMIN') {
            const res = await api.get(`/etudiants/${uid}/profil-complet`);
            if (res.data?.photoProfil || res.data?.profil?.photo) {
              setUserPhoto(res.data.photoProfil || res.data.profil?.photo);
            }
          }
        } catch (e) {
          console.error('Erreur chargement photo:', e);
        }
      };
      fetchPhoto();

      const backendOrigin = (api.defaults.baseURL || '').replace(/\/api\/?$/, '');
      const socket = new SockJS(`${backendOrigin}/ws`);
      const client = Stomp.over(socket);
      client.debug = () => { };

      client.connect({}, () => {
        client.subscribe(`/queue/notifications/${uid}`, (msg) => {
          const notif = JSON.parse(msg.body);
          setNotifications((prev) => {
            if (prev.find(n => n.idNotification === notif.idNotification)) return prev;
            return [notif, ...prev];
          });
        });
        client.subscribe(`/queue/messages/${uid}`, () => fetchMessagesCount(uid));
      }, (err) => console.error(err));

      const intv = setInterval(() => {
        fetchNotifications(uid);
        fetchMessagesCount(uid);
      }, 30000);

      return () => {
        clearInterval(intv);
        if (client.connected) client.disconnect();
      };
    }
  }, []);

  const fetchNotifications = async (uid) => {
    try {
      const res = await api.get(`/notifications/user/${uid}`);
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMessagesCount = async (uid) => {
    try {
      const res = await api.get(`/conversations/user/${uid}`);
      const totalUnread = (res.data || []).reduce((acc, conv) => acc + (conv.unreadCount || 0), 0);
      setUnreadMessages(totalUnread);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAsRead = async (notifId, e) => {
    e.stopPropagation();
    try {
      await api.put(`/notifications/${notifId}/read`);
      setNotifications(notifications.map(n => n.idNotification === notifId ? { ...n, estLue: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleConnectionAction = async (notif, actionType, e) => {
    e.stopPropagation();
    if (!notif.referenceId) return;
    try {
      const u = JSON.parse(localStorage.getItem('user'));
      const uid = u.id || u.idUtilisateur;
      const rolePrefix = u.role === 'ROLE_ENSEIGNANT' ? 'enseignants' : 'etudiants';

      const endpoint = actionType === 'accept' ? 'accepter' : 'refuser';
      await api.put(`/${rolePrefix}/${uid}/reseau/demandes/${notif.referenceId}/${endpoint}`);

      // Mark the notification as TRAITEE in the backend (persists across page navigations)
      await api.put(`/notifications/${notif.idNotification}/traiter`);

      // Update local state immediately so buttons disappear without a re-fetch
      setNotifications(prev => prev.map(n =>
        n.idNotification === notif.idNotification
          ? { ...n, statut: 'TRAITEE', estLue: true, contenu: actionType === 'accept' ? '✔ Connexion acceptée' : 'Demande refusée' }
          : n
      ));
    } catch (err) {
      console.error(`Failed to ${actionType} connection`, err);
    }
  };

  const handleClearNotifications = async () => {
    try {
      const u = JSON.parse(localStorage.getItem('user'));
      await api.delete(`/notifications/user/${u.id || u.idUtilisateur}`);
      setNotifications([]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const u = JSON.parse(localStorage.getItem('user'));
      await api.put(`/notifications/user/${u.id || u.idUtilisateur}/lu-toutes`);
      setNotifications(notifications.map(n => ({ ...n, estLue: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNotif = async (notifId, e) => {
    e.stopPropagation();
    try {
      const u = JSON.parse(localStorage.getItem('user'));
      await api.delete(`/notifications/${notifId}/user/${u.id || u.idUtilisateur}`);
      setNotifications(notifications.filter(n => n.idNotification !== notifId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotifClick = async (notif) => {
    if (!notif.estLue) await handleMarkAsRead(notif.idNotification, { stopPropagation: () => { } });
    setShowNotifDropdown(false);

    switch (notif.type) {
      case 'MESSAGE': navigate('/messagerie'); break;
      case 'CANDIDATURE': 
        navigate('/profil', { state: { activeTab: 'CAND' } }); 
        break;
      case 'CONNEXION':
        if (notif.acteur && notif.acteur.idUtilisateur) {
          navigate(`/profil/${notif.acteur.idUtilisateur}`);
        } else {
          navigate('/reseau');
        }
        break;
      case 'LIKE':
      case 'COMMENTAIRE': {
        const postId = notif.postId || notif.referenceId;
        const groupId = notif.groupId;
        if (groupId && postId) {
          // Group post: navigate directly using embedded fields
          navigate(`/groupes/${groupId}`, {
            state: { selectedGroupId: groupId, scrollToPost: postId }
          });
        } else if (postId) {
          // Feed post
          navigate('/feed', { state: { scrollToPost: postId } });
        } else {
          navigate('/feed');
        }
        break;
      }
      default: break;
    }
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'LIKE': return <ThumbsUp className="w-4 h-4 text-white" />;
      case 'COMMENTAIRE': return <MessageCircle className="w-4 h-4 text-white" />;
      case 'CONNEXION': return <UserPlus className="w-4 h-4 text-white" />;
      case 'MESSAGE': return <Mail className="w-4 h-4 text-white" />;
      case 'CANDIDATURE': return <Briefcase className="w-4 h-4 text-white" />;
      default: return <Bell className="w-4 h-4 text-white" />;
    }
  };

  const getNotifColor = (type) => {
    switch (type) {
      case 'LIKE': return 'bg-blue-500';
      case 'COMMENTAIRE': return 'bg-green-500';
      case 'CONNEXION': return 'bg-purple-500';
      case 'MESSAGE': return 'bg-orange-500';
      case 'CANDIDATURE': return 'bg-blue-600';
      default: return 'bg-gray-500';
    }
  };

  const resolveMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) return url;
    const normalized = String(url).replace(/\\/g, '/');
    if (normalized.startsWith('/images/') || normalized.startsWith('images/') || normalized.startsWith('/assets/') || normalized.startsWith('assets/')) {
      return normalized.startsWith('/') ? normalized : `/${normalized}`;
    }
    const backendOrigin = (api.defaults.baseURL || '').replace(/\/api\/?$/, '');
    return `${backendOrigin}/${normalized.replace(/^\/?/, '')}`;
  };

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (navSearch.trim().length >= 2) {
        setIsSearching(true);
        setShowSearchResults(true);
        try {
          const res = await api.get(`/search?q=${encodeURIComponent(navSearch.trim())}`);
          setSearchResults(res.data);
        } catch (err) {
          console.error("Erreur api.get(/search)", err);
        }
        setIsSearching(false);
      } else {
        setSearchResults(null);
        setShowSearchResults(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [navSearch]);

  const handleNavSearch = (e) => {
    if (e.key === 'Enter' && navSearch.trim()) {
      setShowSearchResults(false);
      navigate(`/search?q=${encodeURIComponent(navSearch.trim())}`);
    }
  };

  const getSessionUser = () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  };
  const currentUser = getSessionUser();

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const handleLogout = (target) => {
    localStorage.removeItem('user');
    setIsLogoutModalOpen(false);
    if (target === 'login') {
      navigate('/login');
    } else {
      navigate('/');
    }
  };

  const renderSearchResults = () => {
    if (isSearching) {
      return (
        <div className="p-6 flex flex-col items-center justify-center text-gray-500">
          <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2"></div>
          <span className="text-sm">Recherche en cours...</span>
        </div>
      );
    }

    if (!searchResults) return null;

    const hasResults = (searchResults.utilisateurs?.length > 0) ||
      (searchResults.projets?.length > 0) ||
      (searchResults.competences?.length > 0) ||
      (searchResults.publications?.length > 0) ||
      (searchResults.groupes?.length > 0);

    if (!hasResults) {
      return <div className="p-6 text-center text-sm text-gray-500">Aucun résultat trouvé pour "{navSearch}"</div>;
    }

    return (
      <div className="py-2">
        {searchResults.utilisateurs?.length > 0 && (
          <div className="mb-2">
            <div className="px-4 py-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-50">Personnes</div>
            {searchResults.utilisateurs.slice(0, 4).map(u => (
              <div
                key={`u-${u.id}`}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-100 cursor-pointer transition"
                onClick={() => { 
                  setShowSearchResults(false); 
                  navigate(`/profil/${u.id}`, { state: { role: u.role } }); 
                }}
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 border border-white shadow-sm flex items-center justify-center overflow-hidden flex-shrink-0">
                  {u.photo
                    ? <img src={resolveMediaUrl(u.photo)} className="w-full h-full object-cover" alt="Avatar"
                           onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                    : null}
                  <User className="w-5 h-5 text-blue-600" style={{ display: u.photo ? 'none' : 'block' }} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-900 truncate">{u.prenom} {u.nom}</p>
                  <p className="text-xs text-gray-500 truncate">
                    {u.role === 'ROLE_ENSEIGNANT' ? 'Enseignant / Chercheur' : u.role === 'ROLE_ETUDIANT' ? 'Étudiant' : (u.role || '')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {searchResults.projets?.length > 0 && (
          <div className="mb-2">
            <div className="px-4 py-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-50">Projets</div>
            {searchResults.projets.slice(0, 3).map(p => (
              <div
                key={`p-${p.id}`}
                className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 cursor-pointer transition"
                onClick={() => { setShowSearchResults(false); navigate(`/projets/${p.id}`); }}
              >
                <div className="w-8 h-8 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-900 truncate">{p.titre}</p>
                  <p className="text-xs text-gray-500 truncate" title={p.description}>{p.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {searchResults.competences?.length > 0 && (
          <div className="mb-2">
            <div className="px-4 py-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-50">Compétences</div>
            {searchResults.competences.slice(0, 3).map(c => (
              <div
                key={`c-${c.id}`}
                className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 cursor-pointer transition"
                onClick={() => { setShowSearchResults(false); navigate(`/reseau?q=${encodeURIComponent(c.nom)}`); }}
              >
                <div className="w-8 h-8 rounded-md bg-yellow-50 text-yellow-600 flex items-center justify-center flex-shrink-0">
                  <Star className="w-4 h-4" />
                </div>
                <p className="text-sm font-bold text-gray-900 truncate">{c.nom} <span className="text-gray-400 font-normal">({c.niveau})</span></p>
              </div>
            ))}
          </div>
        )}

        {searchResults.groupes?.length > 0 && (
          <div className="mb-2">
            <div className="px-4 py-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-50">Groupes</div>
            {searchResults.groupes.slice(0, 3).map(g => (
              <div
                key={`g-${g.id}`}
                className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 cursor-pointer transition"
                onClick={() => { setShowSearchResults(false); navigate(`/groupes`); }}
              >
                <div className="w-8 h-8 rounded-md bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-900 truncate">{g.nom}</p>
                  <p className="text-xs text-gray-500 truncate">{g.membres} membre(s)</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {searchResults.publications?.length > 0 && (
          <div>
            <div className="px-4 py-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-50">Publications</div>
            {searchResults.publications.slice(0, 3).map(pub => (
              <div
                key={`pub-${pub.id}`}
                className="flex items-start gap-3 px-4 py-3 hover:bg-gray-100 cursor-pointer transition"
                onClick={() => { setShowSearchResults(false); navigate('/feed'); }}
              >
                <div className="w-8 h-8 rounded-md bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-blue-600 mb-0.5">{pub.auteur || 'Publication'}</p>
                  <p className="text-sm text-gray-800 line-clamp-2 leading-snug">{pub.contenu}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <nav className="bg-linkedin-blue sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14">
          {/* Logo et Recherche */}
          <div className="flex items-center gap-3">
            <Link to="/feed" className="flex-shrink-0 flex items-center shadow-sm">
              <div className="w-9 h-9 bg-white text-linkedin-blue rounded-md text-[22px] tracking-tighter font-extrabold flex items-center justify-center">
                in
              </div>
            </Link>

            <div className="hidden sm:block relative ml-2 z-50" ref={searchRef}>
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-500" />
              </div>
              <input
                type="text"
                placeholder="Recherche..."
                className="bg-[#EDF3F8] text-sm rounded-[4px] pl-10 pr-4 py-1.5 text-gray-900 placeholder-gray-600 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all w-64 focus:w-80 border-none shadow-inner"
                value={navSearch}
                onFocus={() => { if (navSearch.trim().length >= 2) setShowSearchResults(true); }}
                onChange={(e) => setNavSearch(e.target.value)}
                onKeyDown={handleNavSearch}
              />

              {/* Dropdown container */}
              <div className={`absolute top-[42px] left-0 w-full md:w-[400px] bg-white rounded-lg shadow-2xl border border-gray-100 overflow-hidden transition-all duration-200 transform origin-top-left ${showSearchResults ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'}`}>
                <div className="max-h-[70vh] overflow-y-auto custom-scrollbar">
                  {renderSearchResults()}
                </div>
                {searchResults && (Object.values(searchResults).some(arr => arr?.length > 0)) && (
                  <div
                    className="w-full text-center py-3 border-t border-gray-100 text-sm font-bold text-blue-600 hover:bg-blue-50 cursor-pointer transition-colors"
                    onClick={() => { setShowSearchResults(false); navigate(`/search?q=${encodeURIComponent(navSearch.trim())}`); }}
                  >
                    Voir tous les résultats
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Icônes de Navigation */}
          {currentUser && (
            <div className="flex items-center space-x-6">
              <NavItem icon={<Home />} label="Accueil" active={location.pathname.startsWith('/feed')} to="/feed" />
              <NavItem icon={<Users />} label="Réseau" to="/reseau" active={location.pathname.startsWith('/reseau')} />
              <NavItem icon={<Briefcase />} label="Projets" to="/projets" active={location.pathname.startsWith('/projets')} />
              <NavItem icon={<Users />} label="Groupes" to="/groupes" active={location.pathname.startsWith('/groupes')} />
              <div className="relative cursor-pointer" onClick={() => navigate('/messagerie')}>
                <NavItem icon={<MessageSquare />} label="Messagerie" to="/messagerie" active={location.pathname.startsWith('/messagerie')} />
                {unreadMessages > 0 && (
                  <span className="absolute top-0 right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-linkedin-blue">
                    {unreadMessages > 9 ? '9+' : unreadMessages}
                  </span>
                )}
              </div>

              <div className="relative notif-container">
                <div onClick={() => setShowNotifDropdown(!showNotifDropdown)} className="cursor-pointer">
                  <NavItem icon={<Bell />} label="Notifications" to="#" />
                  {notifications.filter(n => !n.estLue).length > 0 && (
                    <span className="absolute top-0 right-2 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-linkedin-blue">
                      {notifications.filter(n => !n.estLue).length}
                    </span>
                  )}
                </div>

                {showNotifDropdown && (
                  <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-xl shadow-[0_4px_30px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden z-50">
                    <div className="px-4 py-3 flex items-center justify-between border-b border-gray-100 bg-white">
                      <h3 className="text-gray-900 font-semibold text-base">Notifications</h3>
                    </div>
                    <div className="max-h-[60vh] overflow-y-auto custom-scrollbar bg-white">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-10 flex flex-col items-center text-center text-gray-500">
                          <Bell className="w-10 h-10 mb-3 opacity-20 text-gray-400" />
                          <p className="text-sm font-medium">Vous êtes à jour !</p>
                          <p className="text-xs mt-1">Aucune nouvelle notification.</p>
                        </div>
                      ) : (
                        notifications.map((n) => {
                          const acteurUrl = resolveMediaUrl(n.acteur?.photoProfil || n.acteur?.photo);
                          return (
                            <div
                              key={n.idNotification}
                              className={`group flex items-start gap-3 p-3 sm:px-4 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 ${!n.estLue ? 'bg-[#f4faff] border-l-2 sm:border-l-4 border-l-blue-600' : ''}`}
                              onClick={() => handleNotifClick(n)}
                            >
                              <div className="relative flex-shrink-0 mt-0.5">
                                <div className="w-11 h-11 rounded-full overflow-hidden bg-gray-200 border border-gray-100">
                                  {acteurUrl ? (
                                    <img src={acteurUrl} alt="" className="w-full h-full object-cover" />
                                  ) : (
                                    <User className="w-6 h-6 m-auto mt-2.5 text-gray-400" />
                                  )}
                                </div>
                                <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white ${getNotifColor(n.type)}`}>
                                  {getNotifIcon(n.type)}
                                </div>
                              </div>
                              <div className="flex-1 min-w-0 flex flex-col">
                                <div className="flex justify-between items-start gap-2">
                                  <p className={`text-sm leading-tight text-gray-800 ${!n.estLue ? 'font-semibold' : ''}`}>{n.contenu}</p>
                                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                    <p className="text-[11px] text-gray-500 font-medium whitespace-nowrap">
                                      {new Date(n.dateCreation).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                    {!n.estLue && <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-sm mt-0.5"></span>}
                                  </div>
                                </div>

                                {n.type === 'CONNEXION' && n.statut !== 'TRAITEE' && (
                                  <div className="flex gap-2 mt-2">
                                    <button onClick={(e) => handleConnectionAction(n, 'accept', e)} className="flex-1 py-1.5 px-2 bg-blue-600 text-white rounded-full text-xs font-bold hover:bg-blue-700 transition">Accepter</button>
                                    <button onClick={(e) => handleConnectionAction(n, 'decline', e)} className="flex-1 py-1.5 px-2 bg-white border border-gray-400 text-gray-600 hover:text-gray-900 rounded-full text-xs font-bold hover:bg-gray-50 hover:border-gray-500 transition">Refuser</button>
                                  </div>
                                )}
                              </div>

                              <button onClick={(e) => handleDeleteNotif(n.idNotification, e)} className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                    {notifications.length > 0 && (
                      <div className="flex justify-between items-center p-3 sm:px-4 bg-gray-50 border-t border-gray-100">
                        <button onClick={handleMarkAllRead} className="text-[13px] font-bold text-gray-600 hover:text-gray-900 p-1 hover:bg-gray-200 rounded-md transition">Tout marquer comme lu</button>
                        <button onClick={handleClearNotifications} className="text-[13px] font-bold text-red-600 hover:text-red-800 p-1 hover:bg-red-50 rounded-md transition">Effacer tout</button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Menu Profil */}
              <div className="relative border-l pl-6 border-white/20 flex flex-col items-center cursor-pointer" onClick={() => setShowDropdown(!showDropdown)}>
                <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
                  {userPhoto ? (
                    <img src={resolveMediaUrl(userPhoto)} className="w-full h-full object-cover" alt="Vous" />
                  ) : (
                    <User className="h-4 w-4 text-white/90" />
                  )}
                </div>
                <span className="text-xs text-white/80 mt-1 flex items-center">
                  Vous {currentUser.role === 'ROLE_ADMIN' ? ' (Admin)' : ''}
                  <svg className="w-3 h-3 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z" /></svg>
                </span>

                {showDropdown && (
                  <div className="absolute right-0 top-12 mt-2 w-48 bg-white rounded-md shadow-lg py-1 border border-gray-200 z-50">
                    <div className="px-4 py-2 border-b border-gray-200">
                      <p className="text-sm font-semibold truncate">{currentUser.prenom} {currentUser.nom}</p>
                      <p className="text-xs text-gray-500 truncate">{currentUser.role || 'Étudiant'}</p>
                    </div>
                    <Link to="/profil" className="block px-4 py-2 text-sm text-gray-700 font-medium hover:bg-gray-100 border-b border-gray-200">
                      Voir mon profil
                    </Link>
                    {currentUser.role === 'ROLE_ADMIN' && (
                      <Link to="/admin" className="block px-4 py-2 text-sm text-linkedin-blue font-semibold hover:bg-gray-100">
                        Espace Administration
                      </Link>
                    )}
                    <button onClick={() => setIsLogoutModalOpen(true)} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Logout Modal */}
      {isLogoutModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-popIn">
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Déconnexion</h3>
              <p className="text-gray-500 mb-8">Où souhaitez-vous être redirigé ?</p>
              
              <div className="space-y-3">
                <button
                  onClick={() => handleLogout('login')}
                  className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                >
                  Page de Connexion
                </button>
                <button
                  onClick={() => handleLogout('home')}
                  className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg font-bold hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                >
                  Accueil (Landing Page)
                </button>
                <button
                  onClick={() => setIsLogoutModalOpen(false)}
                  className="w-full py-2 text-gray-400 font-semibold hover:text-gray-600 transition-colors"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

const NavItem = ({ icon, label, active, to }) => (
  <Link
    to={to}
    className={`flex flex-col items-center justify-center min-w-[70px] cursor-pointer transition-colors ${active ? 'text-white' : 'text-white/80 hover:text-white'
      }`}
  >
    {React.cloneElement(icon, { className: 'h-[22px] w-[22px]' })}
    <span className="text-[12px] mt-1 hidden sm:block">{label}</span>
    <span className={`mt-1 h-0.5 w-10 mb-[-6px] rounded-t-full ${active ? 'bg-white' : 'bg-transparent'}`} />
  </Link>
);

export default Navbar;
