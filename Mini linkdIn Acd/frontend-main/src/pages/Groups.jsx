import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import api, { BACKEND_URL } from '../api';
import { Plus, Users, Image as ImageIcon, FileText, BarChart2, Calendar, ThumbsUp, MessageCircle, Share2, MoreHorizontal, ArrowLeft, Home, User, UserPlus, Search, Check, ChevronLeft, ChevronRight, MapPin, Link as LinkIcon, Bookmark } from 'lucide-react';

const getGroupImages = (nom) => {
  const norm = (nom || '').toLowerCase();
  if (norm.includes('java')) return { banner: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=400&q=80', logo: '☕' };
  if (norm.includes('stage')) return { banner: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=400&q=80', logo: '💼' };
  if (norm.includes('pfe')) return { banner: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=400&q=80', logo: '🎓' };
  if (norm.includes('machine learning')) return { banner: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=400&q=80', logo: '🧠' };
  if (norm.includes('web')) return { banner: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&q=80', logo: '💻' };
  if (norm.includes('data')) return { banner: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80', logo: '📊' };
  return { banner: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80', logo: '👥' };
};

const resolveMediaUrl = (endpoint) => {
  if (!endpoint) return '';
  return endpoint.startsWith('http') ? endpoint : `${BACKEND_URL}${endpoint}`;
};

const eventImages = [
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
  'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80',
  'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80',
];

const parseSafeDate = (dateVal) => {
  if (!dateVal) return new Date();
  // Handle Spring Boot [YYYY, MM, DD, HH, mm] array format
  if (Array.isArray(dateVal)) {
    const [year, month, day, hour = 0, minute = 0] = dateVal;
    return new Date(year, month - 1, day, hour, minute);
  }
  // Handle string or timestamp
  const d = new Date(dateVal);
  return isNaN(d.getTime()) ? new Date() : d;
};

const EventCard = ({ event, currentUser, groupCreatorId, onToggleParticipation, onEdit, onDelete, index, isSaved, onToggleSave }) => {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  const isParticipant = event.participants?.some(p => (p.idUtilisateur || p.id) === (currentUser?.id || currentUser?.idUtilisateur));
  const coverImage = resolveMediaUrl(event.image) || eventImages[index % eventImages.length];

  const currentUid = currentUser?.id || currentUser?.idUtilisateur;
  const isEventCreator = (event.createur?.idUtilisateur || event.createur?.id) === currentUid;
  const isGroupAdmin = currentUid === groupCreatorId || currentUser?.role === 'ROLE_ADMIN';
  const canManage = isEventCreator || isGroupAdmin;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatDate = (dateVal) => {
    const d = parseSafeDate(dateVal);
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const formatTime = (dateVal) => {
    const d = parseSafeDate(dateVal);
    return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const getRandomAvatars = () => {
    return (event.participants || []).slice(0, 3).map((m, i) => (
      m.photoProfil ?
        <img key={i} src={resolveMediaUrl(m.photoProfil)} className="w-6 h-6 rounded-full border-2 border-white object-cover bg-gray-100 z-10" /> :
        <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-blue-100 text-blue-600 text-[9px] flex items-center justify-center font-bold z-10">
          {(m.prenom || '').charAt(0)}{(m.nom || '').charAt(0)}
        </div>
    ));
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow mb-4 group/card relative">
      <div className="h-40 bg-gray-200 relative">
        <img src={coverImage} className="w-full h-full object-cover" alt="Event Cover" />

        <div className="absolute top-4 right-4 flex items-center gap-2">
          {/* Bookmark Button */}
          <button
            onClick={onToggleSave}
            className={`p-2 rounded-full shadow-lg border border-white/20 transition-all ${isSaved ? 'bg-[#0a66c2] text-white' : 'bg-white/90 backdrop-blur-sm text-gray-700 hover:text-[#0a66c2]'}`}
            title={isSaved ? "Retirer des enregistrés" : "Enregistrer l'événement"}
          >
            <Bookmark className={`w-4.5 h-4.5 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          {/* 3-dots menu as overlay on image */}
          {canManage && (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="bg-white/90 backdrop-blur-sm p-1.5 rounded-full shadow-lg text-gray-700 hover:text-[#0a66c2] transition-all border border-white/20"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
              {showMenu && (
                <div className="absolute right-0 mt-2 w-32 bg-white rounded-lg shadow-xl border border-gray-100 z-50 py-1 overflow-hidden animate-in fade-in zoom-in duration-200">
                  <button
                    onClick={() => { onEdit(event); setShowMenu(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => { onDelete(event.idEvenement); setShowMenu(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    Supprimer
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="p-5 flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 text-xl mb-3">{event.titre || 'Événement sans titre'}</h3>

          <div className="space-y-2 mb-4">
            <div className="flex items-center text-sm text-gray-600">
              <Calendar className="w-4 h-4 mr-2" />
              <span>{formatDate(event.dateEvenement)} • {formatTime(event.dateEvenement)}</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <MapPin className="w-4 h-4 mr-2" />
              <span>{event.lieu || 'En ligne'}</span>
            </div>
          </div>
          <p className="text-sm text-gray-500 mb-4">{event.description}</p>

          {event.createur && (
            <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
              {event.createur.photoProfil ? (
                <img src={resolveMediaUrl(event.createur.photoProfil)} className="w-8 h-8 rounded-full object-cover border border-gray-200" alt="Creator" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 text-[10px] flex items-center justify-center font-bold border border-blue-200">
                  {(event.createur.prenom || '').charAt(0)}{(event.createur.nom || '').charAt(0)}
                </div>
              )}
              <div className="text-[12px]">
                <span className="text-gray-400">Organisé par </span>
                <span className="font-bold text-gray-700">{event.createur.prenom} {event.createur.nom}</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col items-end justify-between sm:w-48">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-4 sm:mb-0">
            <div className="flex -space-x-2">
              {getRandomAvatars()}
            </div>
            <span className="font-medium whitespace-nowrap hidden sm:block">
              {event.participants?.length || 0} participants
            </span>
          </div>

          <button
            onClick={() => onToggleParticipation(event.idEvenement)}
            className={`w-full py-2 px-4 rounded-full font-bold text-sm flex items-center justify-center gap-2 transition ${isParticipant
              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
          >
            {isParticipant ? <><Check className="w-4 h-4" /> Inscrit</> : "S'inscrire"}
          </button>
        </div>
      </div>
    </div>
  );
};

const SimpleCalendar = ({ onDateSelect, selectedGroup, selectedDate }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [eventsForMonth, setEventsForMonth] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCalendarEvents = async (date) => {
    setLoading(true);
    try {
      const month = date.getMonth() + 1; // 1-12
      const year = date.getFullYear();
      let url = `/evenements/calendar?month=${month}&year=${year}`;
      if (selectedGroup) {
        url += `&groupeId=${selectedGroup.idGroupe}`;
      }
      const res = await api.get(url);
      setEventsForMonth(res.data || []);
    } catch (err) {
      console.error('Error fetching calendar events', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendarEvents(currentDate);
  }, [currentDate, selectedGroup]);

  // Map events to dates for easy lookup
  const eventMap = useMemo(() => {
    const map = {};
    eventsForMonth.forEach(evt => {
      const d = parseSafeDate(evt.dateEvenement);
      const dayKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (!map[dayKey]) map[dayKey] = [];
      map[dayKey].push(evt);
    });
    return map;
  }, [eventsForMonth]);

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const prevMonthDays = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0).getDate();

  const days = [];
  const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1; // Lundi = 1er jour

  for (let i = startOffset - 1; i >= 0; i--) {
    days.push({ day: prevMonthDays - i, isCurrentMonth: false, monthOffset: -1 });
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({ day: i, isCurrentMonth: true, monthOffset: 0 });
  }
  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    days.push({ day: i, isCurrentMonth: false, monthOffset: 1 });
  }

  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

  const handleDayClick = (d) => {
    if (!d.isCurrentMonth) return;
    const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), d.day);
    onDateSelect(clickedDate);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mt-6 transition-all hover:shadow-md">
      <div className="p-4">
        {/* Header - White style */}
        <div className="flex justify-between items-center mb-5">
          <button onClick={handlePrevMonth} className="p-2 hover:bg-blue-50 rounded-full transition-colors text-[#0a66c2]">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <h4 className="font-bold text-[16px] text-[#0a66c2] tracking-tight">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h4>
          </div>
          <button onClick={handleNextMonth} className="p-2 hover:bg-blue-50 rounded-full transition-colors text-[#0a66c2]">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Week Days */}
        <div className="grid grid-cols-7 gap-1 text-center mb-3">
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
            <div key={i} className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{d}</div>
          ))}
        </div>

        {/* Month Days */}
        <div className="grid grid-cols-7 gap-1 text-center relative min-h-[190px]">
          {loading && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10 rounded-md backdrop-blur-[1px]">
              <div className="w-6 h-6 border-2 border-[#0a66c2] border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          {days.map((d, i) => {
            const dayKey = `${currentDate.getFullYear()}-${currentDate.getMonth() + d.monthOffset}-${d.day}`;
            const events = eventMap[dayKey] || [];
            const hasEvents = events.length > 0;
            const isSelected = selectedDate &&
              selectedDate.getDate() === d.day &&
              selectedDate.getMonth() === currentDate.getMonth() &&
              selectedDate.getFullYear() === currentDate.getFullYear() &&
              d.isCurrentMonth;

            return (
              <div
                key={i}
                onClick={() => handleDayClick(d)}
                className={`group relative w-9 h-9 flex flex-col items-center justify-center rounded-full text-[13px] mx-auto cursor-pointer transition-all duration-200
                  ${d.isCurrentMonth ? 'hover:bg-gray-100 text-gray-900 font-medium' : 'text-gray-300 pointer-events-none'}
                  ${isSelected ? 'bg-[#0a66c2] text-white font-bold shadow-[0_4px_10px_rgba(10,102,194,0.3)] scale-105 !hover:bg-[#0a66c2]' : ''}
                  ${!isSelected && d.isCurrentMonth && hasEvents ? 'text-[#0a66c2] font-bold' : ''}
                `}
              >
                {d.day}
                {hasEvents && d.isCurrentMonth && !isSelected && (
                  <span className="absolute bottom-1 w-1.5 h-1.5 bg-[#0a66c2] rounded-full ring-2 ring-white"></span>
                )}
                {hasEvents && d.isCurrentMonth && events.length > 1 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold border-2 border-white shadow-sm scale-90">
                    {events.length}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {selectedDate && (
        <div className="px-4 py-3 bg-blue-50 border-t border-blue-100 flex justify-between items-center animate-slide-up">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[#0a66c2] rounded-full animate-pulse"></div>
            <span className="text-[11px] font-bold text-[#0a66c2] uppercase tracking-wider">Filtre actif</span>
          </div>
          <button
            onClick={() => onDateSelect(null)}
            className="text-[11px] font-extrabold text-[#0a66c2] hover:text-blue-800 transition-colors py-1 px-2 hover:bg-blue-100 rounded"
          >
            ANNULER
          </button>
        </div>
      )}
    </div>
  );
};

const Groups = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: groupIdParam } = useParams();
  const [currentUser, setCurrentUser] = useState(null);
  const [allGroups, setAllGroups] = useState([]);
  const [myGroups, setMyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groupPosts, setGroupPosts] = useState([]);
  const [groupEvents, setGroupEvents] = useState([]);
  const [groupFiles, setGroupFiles] = useState([]);
  const [postContent, setPostContent] = useState('');

  const [selectedDate, setSelectedDate] = useState(null);
  const [isGroupSaved, setIsGroupSaved] = useState(false);
  const [savedGroupIds, setSavedGroupIds] = useState(new Set());
  const [savedEventIds, setSavedEventIds] = useState(new Set());

  const fetchSavedItems = async () => {
    if (!currentUser) return;
    try {
      const userId = currentUser.id || currentUser.idUtilisateur;
      const res = await api.get(`/saved/${userId}`);
      const gIds = new Set(res.data.filter(s => s.type === 'GROUPE').map(s => s.idItem));
      const eIds = new Set(res.data.filter(s => s.type === 'EVENT').map(s => s.idItem));
      setSavedGroupIds(gIds);
      setSavedEventIds(eIds);
    } catch (err) {
      console.error('Erreur fetch saved items', err);
    }
  };

  useEffect(() => {
    if (currentUser) fetchSavedItems();
  }, [currentUser]);

  useEffect(() => {
    const checkSaved = async () => {
      if (!currentUser || !selectedGroup) return;
      try {
        const userId = currentUser.id || currentUser.idUtilisateur;
        const res = await api.get('/saved/check', {
          params: { type: 'GROUPE', idItem: selectedGroup.idGroupe, userId }
        });
        setIsGroupSaved(res.data);
      } catch (err) {
        console.error('Erreur check saved group', err);
      }
    };
    if (selectedGroup) checkSaved();
  }, [selectedGroup, currentUser]);

  const handleToggleSaveGroup = async (e, groupId) => {
    if (e) e.stopPropagation();
    const idToToggle = groupId || selectedGroup?.idGroupe;
    if (!idToToggle) return;

    try {
      const userId = currentUser.id || currentUser.idUtilisateur;
      await api.post('/saved/toggle', {
        type: 'GROUPE',
        idItem: idToToggle,
        idUtilisateur: userId
      });
      // Refresh status
      fetchSavedItems();
      if (!groupId) setIsGroupSaved(!isGroupSaved);
    } catch (err) {
      console.error('Erreur toggle save group', err);
    }
  };

  const handleToggleSaveEvent = async (e, eventId) => {
    if (e) e.stopPropagation();
    try {
      const userId = currentUser.id || currentUser.idUtilisateur;
      await api.post('/saved/toggle', {
        type: 'EVENT',
        idItem: eventId,
        idUtilisateur: userId
      });
      fetchSavedItems();
    } catch (err) {
      console.error('Erreur toggle save event', err);
    }
  };

  const [activeTab, setActiveTab] = useState('Discussions');
  const [eventFilterTab, setEventFilterTab] = useState('À venir');
  const [attachment, setAttachment] = useState({ url: '', type: '', name: '' });
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const [linkUrl, setLinkUrl] = useState('');
  const [isLinkInputOpen, setIsLinkInputOpen] = useState(false);

  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [groupInput, setGroupInput] = useState({ nom: '', description: '' });

  const [isInviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteSearch, setInviteSearch] = useState('');
  const [usersToInvite, setUsersToInvite] = useState([]);
  const [isOptionsMenuOpen, setOptionsMenuOpen] = useState(false);

  const [showFullDesc, setShowFullDesc] = useState(false);
  const [isEditGroupModalOpen, setEditGroupModalOpen] = useState(false);
  const [editGroupInput, setEditGroupInput] = useState({ nom: '', description: '' });
  const [isMembersModalOpen, setMembersModalOpen] = useState(false);
  const [membersMenuOpenId, setMembersMenuOpenId] = useState(null);

  const [isEventModalOpen, setEventModalOpen] = useState(false);
  const [eventInput, setEventInput] = useState({ titre: '', description: '', lieu: '', dateEvenement: '', image: '' });
  const eventImageRef = useRef(null);

  const [membersSearchText, setMembersSearchText] = useState('');
  const [membersFilter, setMembersFilter] = useState('Tous');

  const [fichierViewMode, setFichierViewMode] = useState('grille');
  const [fichierDossier, setFichierDossier] = useState('Tous');
  const [isFileModalOpen, setFileModalOpen] = useState(false);
  const [newFileInput, setNewFileInput] = useState({ nomFichier: '', url: '', typeFichier: 'PDF', taille: '', dossier: 'Cours' });
  const fileUploadInputRef = useRef(null);

  const [calendarSelectedDate, setCalendarSelectedDate] = useState(null);

  const [isEditEventModalOpen, setEditEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const filteredGroupMembers = useMemo(() => {
    if (!selectedGroup) return [];
    let list = selectedGroup.membres || [];

    if (membersSearchText.trim()) {
      const q = membersSearchText.toLowerCase();
      list = list.filter(m => (m.prenom?.toLowerCase().includes(q) || m.nom?.toLowerCase().includes(q)));
    }

    if (membersFilter === 'Admin') {
      const creatorId = selectedGroup.createur?.idUtilisateur;
      list = list.filter(m => m.idUtilisateur === creatorId || m.role === 'ROLE_ADMIN');
    } else if (membersFilter === 'Nouveaux') {
      list = list.slice(-5); // Arbitrary limit for 'nouveaux' if dates aren't tracked
    }
    return list;
  }, [selectedGroup, membersSearchText, membersFilter]);

  const handleCopyLink = () => {
    alert("Lien du groupe copié dans le presse-papier !");
    setInviteModalOpen(false);
  };

  const currentUserId = currentUser?.id || currentUser?.idUtilisateur;

  const myGroupIds = useMemo(() => new Set((myGroups || []).map((g) => g.idGroupe)), [myGroups]);

  const fetchData = async (userId, currentQuery = '') => {
    try {
      const [mineRes, allRes] = await Promise.all([
        api.get(`/etudiants/${userId}/groupes`),
        api.get(`/etudiants/${userId}/groupes/tous${currentQuery ? `?query=${encodeURIComponent(currentQuery)}` : ''}`)
      ]);
      let mineData = mineRes.data || [];
      if (currentQuery) {
        const q = currentQuery.toLowerCase();
        mineData = mineData.filter(g =>
          (g.nom && g.nom.toLowerCase().includes(q)) ||
          (g.description && g.description.toLowerCase().includes(q)) ||
          (g.membres && g.membres.some(m =>
            (m.prenom && m.prenom.toLowerCase().includes(q)) ||
            (m.nom && m.nom.toLowerCase().includes(q))
          ))
        );
      }
      setMyGroups(mineData);
      setAllGroups(allRes.data || []);
    } catch (err) {
      console.error('Erreur fetchData Groupes', err);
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
        const userObj = JSON.parse(userStr);
        let finalUser = userObj;
        try {
          const profileRes = await api.get(`/etudiants/${userObj.id || userObj.idUtilisateur}/profil-complet`);
          finalUser = { ...userObj, ...profileRes.data };
        } catch (e) {
          console.error('Erreur profil complet', e);
        }
        setCurrentUser(finalUser);

        // Fetch all data first
        await fetchData(userObj.id || userObj.idUtilisateur);

        // Handle deep-link navigation from notifications (location.state OR URL :id param)
        const targetGroupId = location.state?.selectedGroupId || (groupIdParam ? Number(groupIdParam) : null);
        const targetPostId = location.state?.scrollToPost;

        if (targetGroupId) {
          const res = await api.get(`/etudiants/${userObj.id || userObj.idUtilisateur}/groupes/tous`);
          const targetGroup = (res.data || []).find(g => g.idGroupe === targetGroupId);
          if (targetGroup) {
            handleGroupSelect(targetGroup);
            const targetTab = location.state?.activeTab || 'Discussions';
            setActiveTab(targetTab);
            if (targetPostId) {
              setTimeout(() => {
                const el = document.getElementById(`post-${targetPostId}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }, 900);
            }
          }
        }

        // Handle "Créer un groupe" shortcut from sidebar
        if (location.state?.openCreateModal) {
          setCreateModalOpen(true);
        }
      } catch (error) {
        console.error('Erreur chargement groupes:', error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [navigate]);

  const fetchGroupPosts = async (groupId) => {
    try {
      const res = await api.get(`/groupes/${groupId}/publications`);
      setGroupPosts(res.data || []);
    } catch (err) {
      console.error('Erreur fetchGroupPosts', err);
    }
  };

  const handleGroupSelect = async (group) => {
    setSelectedGroup(group);
    await fetchGroupPosts(group.idGroupe);
    fetchGroupEvents(group.idGroupe);
    fetchGroupFiles(group.idGroupe);
  };

  const fetchGroupEvents = async (groupId) => {
    try {
      const res = await api.get(`/groupes/${groupId}/evenements`);
      setGroupEvents(res.data || []);
    } catch (e) {
      console.error('Erreur events', e);
    }
  };

  const fetchGroupFiles = async (groupId) => {
    try {
      const res = await api.get(`/groupes/${groupId}/fichiers`);
      setGroupFiles(res.data || []);
    } catch (e) {
      console.error('Erreur fichiers', e);
    }
  };

  const handleToggleEventParticipation = async (eventId) => {
    try {
      await api.post(`/evenements/${eventId}/participer?userId=${currentUserId}`);
      fetchGroupEvents(selectedGroup.idGroupe);
    } catch (e) {
      alert("Erreur participation");
    }
  };

  const handleSearch = async () => {
    await fetchData(currentUserId, query);
  };

  const handleCreateGroup = async () => {
    if (!groupInput.nom.trim() || !groupInput.description.trim()) return;
    try {
      await api.post(
        `/etudiants/${currentUserId}/groupes?nom=${encodeURIComponent(groupInput.nom)}&description=${encodeURIComponent(groupInput.description)}`
      );
      setGroupInput({ nom: '', description: '' });
      setCreateModalOpen(false);
      await fetchData(currentUserId, query);
    } catch (error) {
      alert('Erreur creation groupe');
    }
  };

  const handleJoinGroup = async (e, idGroupe) => {
    e.stopPropagation();
    try {
      await api.post(`/etudiants/${currentUserId}/groupes/${idGroupe}/rejoindre`);
      await fetchData(currentUserId, query);
    } catch (error) {
      alert('Erreur rejoindre groupe');
    }
  };

  const handleQuitGroup = async (e, idGroupe) => {
    e.stopPropagation();
    try {
      await api.post(`/etudiants/${currentUserId}/groupes/${idGroupe}/quitter`);
      await fetchData(currentUserId, query);
      if (selectedGroup && selectedGroup.idGroupe === idGroupe) {
        setSelectedGroup(null);
      }
    } catch (error) {
      alert('Erreur quitter groupe');
    }
  };

  const fetchUsersToInvite = async (search = '') => {
    if (!currentUserId || !selectedGroup) return;
    try {
      const res = await api.get(`/etudiants/${currentUserId}/reseau/recherche?nom=${encodeURIComponent(search)}`);
      const existingIds = new Set((selectedGroup.membres || []).map(m => m.idUtilisateur || m.id));
      const filtered = res.data.filter(u => {
        const isMember = existingIds.has(u.idUtilisateur || u.id);
        const isSelf = (u.idUtilisateur || u.id) === currentUserId;
        const isAdmin = (u.prenom && u.prenom.toLowerCase().includes('admin')) || (u.nom && u.nom.toLowerCase().includes('admin'));
        return !isMember && !isSelf && !isAdmin;
      });
      setUsersToInvite(filtered);
    } catch (err) {
      console.error('Erreur recherche utilisateurs à inviter', err);
    }
  };

  useEffect(() => {
    if (isInviteModalOpen) {
      fetchUsersToInvite(inviteSearch);
    }
  }, [isInviteModalOpen, inviteSearch, selectedGroup]);

  const handleInviteUser = async (userIdToInvite) => {
    try {
      await api.post(`/etudiants/${userIdToInvite}/groupes/${selectedGroup.idGroupe}/rejoindre`);
      // Refresh current group so that the invited user appears in "Membres actifs"
      const res = await api.get(`/etudiants/${currentUserId}/groupes/tous`);
      const updatedGroup = res.data.find(g => g.idGroupe === selectedGroup.idGroupe);
      if (updatedGroup) {
        setSelectedGroup(updatedGroup);
        await fetchData(currentUserId, query);
        fetchUsersToInvite(inviteSearch);
      }
    } catch (err) {
      alert("Erreur lors de l'invitation");
    }
  };

  const handleEditGroup = async () => {
    if (!editGroupInput.nom.trim() || !editGroupInput.description.trim()) return;
    try {
      await api.put(`/groupes/${selectedGroup.idGroupe}`, {
        nom: editGroupInput.nom,
        description: editGroupInput.description
      });
      setEditGroupModalOpen(false);
      const res = await api.get(`/etudiants/${currentUserId}/groupes/tous`);
      const updatedGroup = res.data.find(g => g.idGroupe === selectedGroup.idGroupe);
      if (updatedGroup) setSelectedGroup(updatedGroup);
      await fetchData(currentUserId, query);
      alert("Le groupe a été modifié avec succès.");
    } catch (err) {
      alert(`Erreur lors de la modification : ${err.response?.status} - ${err.response?.data?.message || err.message}`);
    }
  };

  const handleDeleteGroup = async () => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce groupe définitivement ?")) return;
    try {
      await api.delete(`/groupes/${selectedGroup.idGroupe}`);
      setSelectedGroup(null);
      await fetchData(currentUserId, query);
      alert("Le groupe a été supprimé avec succès.");
    } catch (err) {
      alert(`Erreur lors de la suppression du groupe : ${err.response?.status} - ${err.response?.data?.message || err.message}`);
    }
  };

  const handleRemoveMember = async (userIdToRemove) => {
    try {
      await api.post(`/etudiants/${userIdToRemove}/groupes/${selectedGroup.idGroupe}/quitter`);
      const res = await api.get(`/etudiants/${currentUserId}/groupes/tous`);
      const updatedGroup = res.data.find(g => g.idGroupe === selectedGroup.idGroupe);
      if (updatedGroup) {
        setSelectedGroup(updatedGroup);
        if (userIdToRemove === currentUserId) {
          setSelectedGroup(null);
          setMembersModalOpen(false);
        }
      }
      await fetchData(currentUserId, query);
    } catch (err) {
      alert("Erreur de retrait du membre");
    }
  };

  const handleCreateEvent = async () => {
    if (!eventInput.titre.trim() || !eventInput.dateEvenement) return;
    try {
      await api.post(`/groupes/${selectedGroup.idGroupe}/evenements?userId=${currentUserId}`, {
        titre: eventInput.titre,
        description: eventInput.description,
        lieu: eventInput.lieu,
        image: eventInput.image,
        dateEvenement: new Date(eventInput.dateEvenement).getTime().toString() // Sends timestamp
      });
      setEventInput({ titre: '', description: '', lieu: '', dateEvenement: '', image: '' });
      setEventModalOpen(false);
      await fetchGroupEvents(selectedGroup.idGroupe);
      alert('Événement créé avec succès');
    } catch (error) {
      console.error(error.response?.data || error);
      alert("Erreur création d'événement : " + (error.response?.data?.message || error.response?.data?.error || error.message));
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm("Supprimer cet événement ?")) return;
    try {
      await api.delete(`/evenements/${eventId}`);
      await fetchGroupEvents(selectedGroup.idGroupe);
    } catch (e) {
      alert("Erreur suppression événement");
    }
  };

  const handleUpdateEvent = async () => {
    if (!editingEvent.titre.trim() || !editingEvent.dateEvenement) return;
    try {
      await api.put(`/evenements/${editingEvent.idEvenement}`, {
        titre: editingEvent.titre,
        description: editingEvent.description,
        lieu: editingEvent.lieu,
        image: editingEvent.image,
        dateEvenement: new Date(editingEvent.dateEvenement).getTime().toString()
      });
      setEditEventModalOpen(false);
      await fetchGroupEvents(selectedGroup.idGroupe);
      alert("Événement modifié");
    } catch (e) {
      alert("Erreur modification");
    }
  };



  const handleUploadGenericFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const uploaded = resolveMediaUrl(res.data?.url || '');
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
      const ext = (file.name || '').toLowerCase().split('.').pop() || '';
      const type = (file.type === 'application/pdf' || ext === 'pdf') ? 'PDF' : ext.toUpperCase();

      setNewFileInput(prev => ({
        ...prev,
        url: uploaded,
        nomFichier: file.name,
        taille: sizeMB,
        typeFichier: type
      }));
    } catch (err) {
      alert("Erreur d'ajout de fichier");
    } finally {
      event.target.value = '';
    }
  };

  const handleCreateGroupFile = async () => {
    if (!newFileInput.url || !newFileInput.nomFichier) return;
    try {
      await api.post(`/groupes/${selectedGroup.idGroupe}/fichiers?userId=${currentUserId}`, newFileInput);
      setNewFileInput({ nomFichier: '', url: '', typeFichier: 'PDF', taille: '', dossier: 'Cours' });
      setFileModalOpen(false);
      await fetchGroupFiles(selectedGroup.idGroupe);
      alert('Fichier téléversé avec succès');
    } catch (err) {
      console.error(err.response?.data || err);
      alert(`Erreur d'envoi du fichier: ${err.response?.status || ''} - ${err.response?.data?.message || err.response?.data?.error || err.message}`);
    }
  };

  const handleDownloadFile = async (fileId, url) => {
    try {
      window.open(url, '_blank');
      await api.post(`/groupes/fichiers/${fileId}/telecharger`);
      fetchGroupFiles(selectedGroup.idGroupe);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUploadFile = async (event, isEventImage = false) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const uploaded = resolveMediaUrl(res.data?.url || '');
      if (isEventImage) {
        setEventInput(prev => ({ ...prev, image: uploaded }));
      } else {
        const ext = (file.name || '').toLowerCase().split('.').pop() || '';
        const fileType = file.type === 'application/pdf' || ext === 'pdf' ? 'PDF' : 'IMAGE';
        setAttachment({ url: uploaded, type: fileType, name: file.name || '' });
      }
    } catch (err) {
      alert("Erreur d'ajout de fichier");
    } finally {
      event.target.value = '';
    }
  };

  const handlePublishInGroup = async () => {
    if (!postContent.trim() && !attachment.url) {
      console.log("Empty post, ignoring publish action");
      return;
    }
    if (!selectedGroup) return;

    let bodyText = postContent;
    if (linkUrl) {
      bodyText = `${bodyText}\n[LINK]:${linkUrl}`;
    }
    if (attachment.url) {
      bodyText = `${bodyText}\n[FILE]:${attachment.url}|${attachment.type}|${attachment.name || ''}`;
    }

    console.log("Publishing group post:", {
      groupId: selectedGroup.idGroupe,
      userId: currentUserId,
      content: bodyText
    });

    try {
      // Use the unified endpoint in GroupeController with correct JSON payload
      const res = await api.post(`/groupes/${selectedGroup.idGroupe}/publications`, {
        userId: currentUserId,
        content: bodyText
      });
      console.log("Publish successful, response:", res.data);

      setPostContent('');
      setAttachment({ url: '', type: '', name: '' });
      setLinkUrl('');
      setIsLinkInputOpen(false);

      console.log("Fetching updated group posts...");
      await fetchGroupPosts(selectedGroup.idGroupe);
    } catch (error) {
      console.error('Erreur publication dans le groupe:', error.response || error);
      alert('Erreur publication dans le groupe');
    }
  };

  const discoverGroups = useMemo(() => allGroups.filter(g => !myGroupIds.has(g.idGroupe)), [allGroups, myGroupIds]);

  if (loading) return <div className="text-center py-20">Chargement...</div>;

  return (
    <div className="bg-[#F3F2EF] min-h-screen pb-10 font-sans">
      <Navbar />

      {selectedGroup ? (
        <div className="w-full overflow-hidden">
          <div className="relative">
            {/* Back Button Overlay */}
            <button
              onClick={() => setSelectedGroup(null)}
              className="absolute top-6 left-6 z-20 bg-white/90 backdrop-blur-sm hover:bg-white p-2.5 rounded-full shadow-lg text-gray-700 hover:text-[#0a66c2] transition-all flex items-center gap-2 px-4 border border-white/20 group"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span className="font-bold text-[13px]">Tous les groupes</span>
            </button>

            <div className="h-48 sm:h-64 w-full overflow-hidden relative">
              <img
                src={getGroupImages(selectedGroup.nom).banner}
                className="absolute inset-0 w-full h-full object-cover"
                alt="Group Banner"
              />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
              <div className="bg-white rounded-b-xl shadow-sm px-6 pb-6 pt-16 mt-[-30px] border border-gray-200 border-t-0 flex flex-col md:flex-row md:items-end justify-between gap-6">

                <div className="absolute -top-16 left-6 w-32 h-32 rounded-full bg-[#0a66c2] border-4 border-white flex items-center justify-center text-5xl shadow-md overflow-hidden text-white">
                  {getGroupImages(selectedGroup.nom).logo}
                </div>

                <div className="flex-1 mt-6 md:mt-0">
                  <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">{selectedGroup.nom}</h1>
                  <p className="text-gray-600 text-[14.5px] mt-1.5 max-w-2xl leading-relaxed whitespace-pre-wrap">
                    {showFullDesc ? selectedGroup.description : (selectedGroup.description?.length > 100 ? `${selectedGroup.description.substring(0, 100)}...` : selectedGroup.description)}
                  </p>
                  <div className="flex items-center gap-2 mt-3 text-gray-500 font-medium text-sm">
                    <Users className="w-4 h-4" />
                    <span>{selectedGroup.membres?.length || 0} membres</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 md:pb-2 mt-2 md:mt-0 relative">
                  <div className="flex items-center gap-3">
                    {myGroupIds.has(selectedGroup.idGroupe) ? (
                      <button disabled className="px-5 py-2 rounded-md bg-gray-100 text-gray-400 font-bold transition text-sm shadow-sm cursor-not-allowed">
                        Rejoindre
                      </button>
                    ) : (
                      <button onClick={(e) => handleJoinGroup(e, selectedGroup.idGroupe)} className="px-5 py-2 rounded-md bg-[#0a66c2] hover:bg-blue-800 text-white font-bold transition text-sm shadow-sm">
                        Rejoindre
                      </button>
                    )}

                    {myGroupIds.has(selectedGroup.idGroupe) ? (
                      <button onClick={(e) => handleQuitGroup(e, selectedGroup.idGroupe)} className="px-5 py-2 rounded-md bg-white hover:bg-gray-50 text-[#0a66c2] hover:text-blue-800 border border-[#0a66c2] font-bold transition text-sm shadow-sm">
                        Quitter
                      </button>
                    ) : (
                      <button disabled className="px-5 py-2 rounded-md bg-white text-gray-400 border border-gray-300 font-bold transition text-sm shadow-sm cursor-not-allowed">
                        Quitter
                      </button>
                    )}

                    <button onClick={() => setInviteModalOpen(true)} className="px-5 py-2 rounded-md bg-[#0a66c2] hover:bg-blue-800 text-white font-bold transition text-sm flex items-center gap-2 shadow-sm">
                      <UserPlus className="w-4 h-4" /> Inviter
                    </button>

                    <button
                      onClick={handleToggleSaveGroup}
                      className={`p-2.5 rounded-md border transition-all ${isGroupSaved ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-gray-50 text-gray-400 border-gray-200 hover:text-[#0a66c2] hover:bg-blue-50'}`}
                      title={isGroupSaved ? 'Retirer des enregistrés' : 'Enregistrer'}
                    >
                      <Bookmark className={`w-5 h-5 ${isGroupSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-6 grid grid-cols-1 lg:grid-cols-[240px_1fr_300px] gap-6">

            <div className="hidden lg:block">
              <div className="bg-white border border-gray-200 rounded-xl p-2 shadow-sm space-y-1">
                <button onClick={() => setActiveTab('Accueil')} className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition ${activeTab === 'Accueil' ? 'bg-blue-50 text-[#0a66c2] font-bold border-l-[3px] border-[#0a66c2]' : 'text-gray-700 font-medium hover:bg-gray-100 border-l-[3px] border-transparent'}`}>
                  <Home className="w-5 h-5" /> Accueil
                </button>
                <button onClick={() => setActiveTab('Discussions')} className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition ${activeTab === 'Discussions' ? 'bg-blue-50 text-[#0a66c2] font-bold border-l-[3px] border-[#0a66c2]' : 'text-gray-700 font-medium hover:bg-gray-100 border-l-[3px] border-transparent'}`}>
                  <MessageCircle className="w-5 h-5" /> Discussions
                </button>
                <button onClick={() => setActiveTab('Membres')} className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition ${activeTab === 'Membres' ? 'bg-blue-50 text-[#0a66c2] font-bold border-l-[3px] border-[#0a66c2]' : 'text-gray-700 font-medium hover:bg-gray-100 border-l-[3px] border-transparent'}`}>
                  <Users className="w-5 h-5" /> Membres
                </button>
                <button onClick={() => setActiveTab('Événements')} className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition ${activeTab === 'Événements' ? 'bg-blue-50 text-[#0a66c2] font-bold border-l-[3px] border-[#0a66c2]' : 'text-gray-700 font-medium hover:bg-gray-100 border-l-[3px] border-transparent'}`}>
                  <Calendar className="w-5 h-5" /> Événements
                </button>
                <button onClick={() => setActiveTab('Fichiers')} className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition ${activeTab === 'Fichiers' ? 'bg-blue-50 text-[#0a66c2] font-bold border-l-[3px] border-[#0a66c2]' : 'text-gray-700 font-medium hover:bg-gray-100 border-l-[3px] border-transparent'}`}>
                  <FileText className="w-5 h-5" /> Fichiers
                </button>
              </div>

              {activeTab === 'Fichiers' && (
                <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm mt-4 animate-fade-in">
                  <h3 className="font-bold text-gray-900 text-sm mb-3 px-2">Dossiers</h3>
                  <div className="space-y-1">
                    {['Tous', 'Cours', 'Projets', 'Exercices', 'Ressources examens'].map(folder => (
                      <button
                        key={folder}
                        onClick={() => setFichierDossier(folder)}
                        className={`w-full text-left px-3 py-2 rounded-md text-[13.5px] transition font-medium ${fichierDossier === folder ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
                      >
                        {folder === 'Tous' ? '📂 Tous les fichiers' : `📁 ${folder}`}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="w-full">

              {activeTab === 'Accueil' && (
                <div className="animate-fade-in space-y-6">
                  {/* Dashboard / Summary View */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 tracking-tight">
                      Aperçu du groupe
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex flex-col items-center text-center">
                        <p className="text-xs font-bold text-blue-600 uppercase mb-1 tracking-wider">Discussions</p>
                        <p className="text-3xl font-black text-blue-900 leading-none">{groupPosts.length}</p>
                      </div>
                      <div className="bg-green-50 p-4 rounded-xl border border-green-100 flex flex-col items-center text-center">
                        <p className="text-xs font-bold text-green-600 uppercase mb-1 tracking-wider">Événements</p>
                        <p className="text-3xl font-black text-green-900 leading-none">{groupEvents.length}</p>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 flex flex-col items-center text-center">
                        <p className="text-xs font-bold text-purple-600 uppercase mb-1 tracking-wider">Membres</p>
                        <p className="text-3xl font-black text-purple-900 leading-none">{selectedGroup.membres?.length || 0}</p>
                      </div>
                    </div>
                  </div>

                  {/* Latest Discussions */}
                  {groupPosts.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-gray-900 tracking-tight">Dernières discussions</h3>
                        <button onClick={() => setActiveTab('Discussions')} className="text-sm font-bold text-[#0a66c2] hover:underline">Voir tout</button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {groupPosts.slice(0, 2).map((post) => (
                          <PostCard
                            key={post.idPublication}
                            post={post}
                            currentUser={currentUser}
                            onPostUpdated={() => fetchGroupPosts(selectedGroup.idGroupe)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Upcoming Events */}
                  {groupEvents.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-gray-900 tracking-tight">Événements à venir</h3>
                        <button onClick={() => setActiveTab('Événements')} className="text-sm font-bold text-[#0a66c2] hover:underline">Voir tout</button>
                      </div>
                      <div className="space-y-3">
                        {groupEvents
                          .filter(e => parseSafeDate(e.dateEvenement) >= new Date())
                          .slice(0, 2)
                          .map((evt, idx) => (
                            <EventCard
                              key={evt.idEvenement}
                              event={evt}
                              currentUser={currentUser}
                              groupCreatorId={selectedGroup.createur?.idUtilisateur}
                              onToggleParticipation={handleToggleEventParticipation}
                              onEdit={() => setActiveTab('Événements')} // Shortcut to events tab for management
                              onDelete={handleDeleteEvent}
                              index={idx}
                            />
                          ))
                        }
                        {groupEvents.filter(e => parseSafeDate(e.dateEvenement) >= new Date()).length === 0 && (
                          <div className="p-8 text-center bg-white border border-gray-100 rounded-xl text-gray-500 font-medium">
                            Aucun événement à venir.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'Discussions' && (
                <div className="animate-fade-in">
                  {myGroupIds.has(selectedGroup.idGroupe) && (
                    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm mb-4">
                      {/* Row 1: Avatar + Title */}
                      <div className="flex items-center gap-3 mb-3 text-[#0a66c2]">
                        <Share2 className="w-5 h-5" />
                        <div className="font-bold text-[15px]">Partager dans le groupe</div>
                      </div>

                      {isLinkInputOpen && (
                        <div className="mb-3 animate-in fade-in slide-in-from-top-1 duration-200">
                          <div className="flex gap-2">
                            <div className="relative flex-1">
                              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                              <input
                                type="text"
                                placeholder="Coller un lien ici (ex: https://...)"
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 pl-9 pr-4 text-sm focus:ring-1 focus:ring-[#0a66c2] focus:border-[#0a66c2] outline-none transition"
                                value={linkUrl}
                                onChange={(e) => setLinkUrl(e.target.value)}
                                autoFocus
                              />
                            </div>
                            <button onClick={() => setIsLinkInputOpen(false)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-xs font-bold transition">OK</button>
                          </div>
                        </div>
                      )}

                      {/* Row 2: Input Box */}
                      <div className="w-full border border-gray-300 rounded-lg px-4 py-2 mb-3 bg-transparent flex flex-col focus-within:ring-1 focus-within:ring-gray-400 focus-within:border-gray-400 transition">
                        <textarea
                          className="w-full border-none outline-none resize-none text-gray-800 text-[14px] placeholder-gray-500 bg-transparent min-h-[40px]"
                          placeholder="Partagez vos idées, posez une question ou annoncez quelque chose..."
                          rows={2}
                          value={postContent}
                          onChange={(e) => setPostContent(e.target.value)}
                        />
                      </div>

                      {attachment.url && (
                        <div className="mb-3 text-[13px] text-[#0a66c2] font-semibold flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-md border border-blue-100 w-fit">
                          <FileText className="w-4 h-4" />
                          <span className="truncate max-w-[200px]">{attachment.name || 'Fichier joint'}</span>
                          <button onClick={() => setAttachment({ url: '', type: '', name: '' })} className="ml-1 text-gray-400 hover:text-red-500 font-bold">✕</button>
                        </div>
                      )}

                      {linkUrl && !isLinkInputOpen && (
                        <div className="mb-3 text-[13px] text-[#0a66c2] font-semibold flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-md border border-blue-100 w-fit">
                          <LinkIcon className="w-4 h-4" />
                          <span className="truncate max-w-[200px]">{linkUrl}</span>
                          <button onClick={() => setLinkUrl('')} className="ml-1 text-gray-400 hover:text-red-500 font-bold">✕</button>
                        </div>
                      )}

                      {/* Row 3: Action Icons & Publish Button */}
                      <div className="flex justify-between items-center">
                        <div className="flex gap-1">
                          <button onClick={() => imageInputRef.current?.click()} className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 text-gray-500 transition-all hover:text-[#0a66c2]" title="Ajouter une photo">
                            <ImageIcon className="w-[20px] h-[20px]" />
                          </button>
                          <button onClick={() => fileInputRef.current?.click()} className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 text-gray-500 transition-all hover:text-[#0a66c2]" title="Ajouter un document">
                            <FileText className="w-[20px] h-[20px]" />
                          </button>
                          <button onClick={() => setIsLinkInputOpen(!isLinkInputOpen)} className={`flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 transition-all ${isLinkInputOpen || linkUrl ? 'text-[#0a66c2] bg-blue-50' : 'text-gray-500 hover:text-[#0a66c2]'}`} title="Ajouter un lien">
                            <LinkIcon className="w-[20px] h-[20px]" />
                          </button>

                          <input type="file" ref={imageInputRef} accept="image/*" className="hidden" onChange={handleUploadFile} />
                          <input type="file" ref={fileInputRef} accept=".pdf,.doc,.docx" className="hidden" onChange={handleUploadFile} />
                        </div>
                        <button
                          onClick={handlePublishInGroup}
                          disabled={(!postContent.trim() && !attachment.url)}
                          className="px-6 py-1.5 bg-[#0a66c2] hover:bg-blue-800 text-white font-bold rounded-full text-[14px] disabled:opacity-50 disabled:cursor-not-allowed transition shadow-md"
                        >
                          Publier
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {groupPosts.map((post) => (
                      <div key={post.idPublication} className="w-full">
                        <PostCard
                          post={post}
                          currentUser={currentUser}
                          onPostUpdated={() => fetchGroupPosts(selectedGroup.idGroupe)}
                        />
                      </div>
                    ))}
                  </div>
                  {groupPosts.length === 0 && (
                    <div className="text-center py-10 bg-white border border-gray-200 rounded-xl shadow-sm text-gray-500 font-medium w-full">
                      Aucune publication dans ce groupe pour le moment.
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'Membres' && (
                <div className="animate-fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Rechercher des membres..."
                        className="w-full bg-white border border-gray-300 rounded-lg py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm transition shadow-sm"
                        value={membersSearchText}
                        onChange={(e) => setMembersSearchText(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex gap-6 mb-6 border-b border-gray-200">
                    <button onClick={() => setMembersFilter('Tous')} className={`pb-3 text-sm font-semibold transition ${membersFilter === 'Tous' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>Tous les membres</button>
                    <button onClick={() => setMembersFilter('Admin')} className={`pb-3 text-sm font-semibold transition ${membersFilter === 'Admin' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>Administrateurs</button>
                    <button onClick={() => setMembersFilter('Nouveaux')} className={`pb-3 text-sm font-semibold transition ${membersFilter === 'Nouveaux' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>Nouveaux</button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {filteredGroupMembers.map(m => {
                      const isAdmin = m.idUtilisateur === selectedGroup.createur?.idUtilisateur || m.role === 'ROLE_ADMIN';
                      const isEnseignant = m.laboratoire || m.hasOwnProperty('laboratoire') || m.hasOwnProperty('cours');
                      const roleDisplay = isEnseignant ? "Enseignant(e)" : "Étudiant(e)";
                      return (
                        <div key={m.idUtilisateur} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition relative flex flex-col items-center text-center">
                          {isAdmin && (
                            <span className="absolute top-3 right-3 bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-1 rounded">Administrateur</span>
                          )}
                          <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 border-2 border-white shadow-sm mb-3">
                            {m.photoProfil ? (
                              <img src={resolveMediaUrl(m.photoProfil)} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xl">{(m.prenom || '').charAt(0)}{(m.nom || '').charAt(0)}</div>
                            )}
                          </div>
                          <h4 className="font-bold text-gray-900 text-sm">{m.prenom} {m.nom}</h4>
                          <p className="text-[12px] text-gray-600 truncate w-full px-2" title={m.universite || "Université"}>{m.universite || "Université"}</p>
                          <p className="text-[12px] text-blue-600 font-medium mb-4">{roleDisplay}</p>

                          {m.idUtilisateur !== currentUserId && (
                            <button onClick={() => navigate('/messagerie', { state: { targetUser: m } })} className="mt-auto w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-gray-300 text-[#0a66c2] font-bold text-[13px] hover:bg-gray-50 transition">
                              <MessageCircle className="w-4 h-4" /> Message
                            </button>
                          )}
                        </div>
                      );
                    })}
                    {filteredGroupMembers.length === 0 && (
                      <div className="col-span-full py-10 text-center text-gray-500 font-medium bg-white rounded-xl border border-dashed border-gray-300">Aucun membre trouvé.</div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'Événements' && (
                <div className="animate-fade-in space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900">Événements du groupe</h2>
                    <button onClick={() => setEventModalOpen(true)} className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-full font-semibold transition text-sm">
                      <Plus className="w-4 h-4" /> Créer un événement
                    </button>
                  </div>

                  <div className="flex gap-6 border-b border-gray-200 mb-6">
                    <button
                      onClick={() => setEventFilterTab('À venir')}
                      className={`pb-3 text-[14.5px] font-bold transition ${eventFilterTab === 'À venir' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
                    >
                      À venir
                    </button>
                    <button
                      onClick={() => setEventFilterTab('Passés')}
                      className={`pb-3 text-[14.5px] font-bold transition ${eventFilterTab === 'Passés' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
                    >
                      Passés
                    </button>
                    <button
                      onClick={() => setEventFilterTab('Mes événements')}
                      className={`pb-3 text-[14.5px] font-bold transition ${eventFilterTab === 'Mes événements' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
                    >
                      Mes événements
                    </button>
                  </div>

                  <div className="space-y-4">
                    {(() => {
                      const now = new Date();
                      let filtered = groupEvents;
                      if (eventFilterTab === 'À venir') {
                        filtered = groupEvents.filter(e => parseSafeDate(e.dateEvenement) >= now);
                      } else if (eventFilterTab === 'Passés') {
                        filtered = groupEvents.filter(e => parseSafeDate(e.dateEvenement) < now);
                      } else if (eventFilterTab === 'Mes événements') {
                        const uid = currentUser?.id || currentUser?.idUtilisateur;
                        filtered = groupEvents.filter(e => e.participants?.some(p => (p.idUtilisateur || p.id) === uid));
                      }

                      if (calendarSelectedDate) {
                        filtered = filtered.filter(e => {
                          const ed = parseSafeDate(e.dateEvenement);
                          return ed.getDate() === calendarSelectedDate.getDate() &&
                            ed.getMonth() === calendarSelectedDate.getMonth() &&
                            ed.getFullYear() === calendarSelectedDate.getFullYear();
                        });
                      }

                      if (filtered.length === 0) {
                        return (
                          <div className="text-center py-12 px-4 border border-dashed border-gray-300 rounded-xl bg-gray-50">
                            <Calendar className="w-10 h-10 mx-auto text-gray-400 mb-3" />
                            <h3 className="font-bold text-gray-800 text-lg mb-1">Aucun événement trouvé</h3>
                            <p className="text-gray-500 text-sm">Il n'y a pas d'événements dans cette catégorie pour le moment.</p>
                          </div>
                        );
                      }

                      return filtered.map((evt, idx) => (
                        <EventCard
                          key={evt.idEvenement}
                          event={evt}
                          currentUser={currentUser}
                          groupCreatorId={selectedGroup.createur?.idUtilisateur}
                          onToggleParticipation={handleToggleEventParticipation}
                          onEdit={(e) => { setEditingEvent({ ...e, dateEvenement: parseSafeDate(e.dateEvenement).toISOString().slice(0, 16) }); setEditEventModalOpen(true); }}
                          onDelete={handleDeleteEvent}
                          index={idx}
                          isSaved={savedEventIds.has(evt.idEvenement)}
                          onToggleSave={(e) => handleToggleSaveEvent(e, evt.idEvenement)}
                        />
                      ));
                    })()}
                  </div>
                </div>
              )}

              {activeTab === 'Fichiers' && (
                <div className="animate-fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center justify-between w-full">
                      <h2 className="text-xl font-bold text-gray-900 tracking-tight">Fichiers</h2>
                      <div className="flex items-center gap-4">
                        <button onClick={() => setFileModalOpen(true)} className="flex items-center gap-2 bg-[#0a66c2] hover:bg-blue-800 text-white px-4 py-2 rounded-full font-bold transition text-sm shadow-sm">
                          <Plus className="w-4 h-4" /> Téléverser un fichier
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                    {(() => {
                      let filtered = groupFiles;
                      if (fichierDossier !== 'Tous') {
                        filtered = groupFiles.filter(f => f.dossier === fichierDossier);
                      }
                      if (filtered.length === 0) {
                        return (
                          <div className="col-span-full text-center py-12 px-4 border border-dashed border-gray-300 rounded-xl bg-gray-50">
                            <FileText className="w-10 h-10 mx-auto text-gray-400 mb-3" />
                            <h3 className="font-bold text-gray-800 text-lg mb-1">Aucun fichier</h3>
                            <p className="text-gray-500 text-sm">Ce dossier est vide.</p>
                          </div>
                        );
                      }
                      return filtered.map((file) => (
                        <div key={file.idFichier} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
                          <div className="h-32 bg-blue-500 relative flex items-center justify-center">
                            <FileText className="w-12 h-12 text-white opacity-90" strokeWidth={1.5} />
                            <span className="absolute bottom-3 right-3 bg-white/20 text-white text-[10px] uppercase font-bold px-2 py-1 rounded backdrop-blur-sm shadow-sm">
                              {file.typeFichier || 'DOC'}
                            </span>
                          </div>
                          <div className="p-4 flex-1 flex flex-col">
                            <h3 className="font-bold text-gray-900 text-[14px] leading-snug mb-3 line-clamp-2" title={file.nomFichier}>{file.nomFichier}</h3>
                            <div className="text-[12px] text-gray-500 space-y-1 mb-4 flex-1">
                              <p>Par : <span className="font-semibold text-gray-700">{file.uploader?.prenom} {file.uploader?.nom}</span></p>
                              <p>Date : {new Date(file.dateUpload || Date.now()).toLocaleDateString('fr-FR')}</p>
                              <p>Taille : {file.taille}</p>
                              <p>{file.nbTelechargements || 0} téléchargements</p>
                            </div>
                            <button onClick={() => handleDownloadFile(file.idFichier, resolveMediaUrl(file.url))} className="w-full py-2 bg-[#0a66c2] hover:bg-blue-800 text-white rounded-md font-bold text-[13px] transition mt-auto">
                              Télécharger
                            </button>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}
              {activeTab === 'Ressources' && (
                <div className="text-center py-10 bg-white border border-gray-200 rounded-xl shadow-sm text-gray-500 font-medium animate-fade-in">
                  Ressources pédagogiques (En développement)
                </div>
              )}
            </div>

            <div className="space-y-4">
              {activeTab === 'Événements' && (
                <SimpleCalendar
                  onDateSelect={(date) => setCalendarSelectedDate(date)}
                  selectedGroup={selectedGroup}
                  selectedDate={calendarSelectedDate}
                />
              )}
              {activeTab === 'Membres' ? (
                <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm text-gray-900 animate-fade-in">
                  <h2 className="font-bold text-[15px] mb-6">Statistiques du groupe</h2>
                  <div className="flex items-center justify-between gap-4 mb-8">
                    <div className="text-center w-1/2">
                      <div className="text-3xl font-extrabold text-[#0a66c2]">{selectedGroup.membres?.length || 0}</div>
                      <div className="flex items-center justify-center gap-1 text-[12px] text-gray-500 font-medium mt-1">
                        <Users className="w-3.5 h-3.5" /> Membres
                      </div>
                    </div>
                    <div className="text-center w-1/2">
                      <div className="text-3xl font-extrabold text-[#0a66c2]">{Math.max(1, Math.floor((selectedGroup.membres?.length || 0) * 0.15))}</div>
                      <div className="flex items-center justify-center gap-1 text-[12px] text-gray-500 font-medium mt-1">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div> En ligne
                      </div>
                    </div>
                  </div>
                  {/* Fake abstract chart simulating mockup styling */}
                  <div className="w-full h-24 bg-gray-50 rounded-lg overflow-hidden border border-gray-100 flex items-end">
                    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="w-full h-full text-blue-100 fill-current opacity-30 stroke-blue-500" strokeWidth="2">
                      <path d="M0,40 L0,30 C20,35 40,20 50,22 C60,24 80,10 90,5 L100,2 L100,40 Z"></path>
                    </svg>
                  </div>
                </div>
              ) : (
                <>
                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative">
                    <div className="absolute right-4 top-4">
                      <button onClick={() => setOptionsMenuOpen(!isOptionsMenuOpen)} className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-1.5 rounded-full transition">
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                      {isOptionsMenuOpen && (
                        <div className="absolute right-0 top-8 w-40 bg-white border border-gray-200 rounded-md shadow-lg z-50 py-1">
                          <button className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-gray-700 font-medium" onClick={() => { setOptionsMenuOpen(false); setEditGroupInput({ nom: selectedGroup.nom, description: selectedGroup.description }); setEditGroupModalOpen(true); }}>Modifier le groupe</button>
                          <button className="w-full text-left px-4 py-2 hover:bg-red-50 text-sm text-red-600 font-medium" onClick={() => { setOptionsMenuOpen(false); handleDeleteGroup(); }}>Supprimer le groupe</button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-5 h-5 rounded-full bg-blue-50 text-[#0a66c2] flex items-center justify-center border border-blue-100">
                        <span className="font-bold text-[11px] italic">i</span>
                      </div>
                      <h2 className="font-bold text-gray-900 text-[15px]">À propos du groupe</h2>
                    </div>
                    <p className="text-[13.5px] text-gray-600 leading-relaxed mb-3 whitespace-pre-wrap">
                      {showFullDesc ? (selectedGroup.description || 'Espace d\'échange et de collaboration.') : (selectedGroup.description?.length > 150 ? `${selectedGroup.description.substring(0, 150)}...` : (selectedGroup.description || 'Espace d\'échange et de collaboration.'))}
                    </p>
                    {selectedGroup.description && selectedGroup.description.length > 150 && (
                      <button onClick={() => setShowFullDesc(!showFullDesc)} className="text-[#0a66c2] font-semibold text-[13.5px] hover:underline">
                        {showFullDesc ? 'Voir moins' : 'Voir plus'}
                      </button>
                    )}
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                    <h2 className="font-bold text-gray-900 text-[15px] mb-4">Membres actifs</h2>

                    <div className="flex -space-x-3 mb-3 py-1 pl-1">
                      {(selectedGroup.membres || []).slice(0, 5).map((m, i) => (
                        m.photoProfil ?
                          <img key={i} src={resolveMediaUrl(m.photoProfil)} className="w-[42px] h-[42px] rounded-full border-[3px] border-white object-cover bg-gray-100 relative" style={{ zIndex: 10 - i }} /> :
                          <div key={i} className="w-[42px] h-[42px] rounded-full border-[3px] border-white bg-[#1F4E79] text-white flex items-center justify-center font-bold text-[13px] relative" style={{ zIndex: 10 - i }}>{(m.prenom || '').charAt(0)}{(m.nom || '').charAt(0)}</div>
                      ))}
                      {(selectedGroup.membres?.length || 0) > 5 && (
                        <div className="w-[42px] h-[42px] rounded-full bg-gray-100 border-[3px] border-white flex items-center justify-center text-[12px] font-bold text-gray-500 relative" style={{ zIndex: 0 }}>
                          +{(selectedGroup.membres?.length || 0) - 5}
                        </div>
                      )}
                    </div>
                    <button onClick={() => setMembersModalOpen(true)} className="text-[#0a66c2] font-semibold text-[13.5px] hover:underline">Voir tous les membres</button>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                    <h2 className="font-bold text-gray-900 text-[15px] mb-4">Informations du groupe</h2>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <Calendar className="w-[20px] h-[20px] text-gray-600 mt-0.5" />
                        <div>
                          <p className="text-[13px] text-gray-500 font-medium">Date de création</p>
                          <p className="text-[14px] text-gray-900 font-semibold">{new Date(selectedGroup.dateCreation || Date.now()).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-[20px] flex justify-center mt-1">
                          <svg className="w-[18px] h-[18px] text-gray-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"></path></svg>
                        </div>
                        <div>
                          <p className="text-[13px] text-gray-500 font-medium">Type de groupe</p>
                          <p className="text-[14px] text-gray-900 font-semibold">Public</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (

        // ==========================================
        // CATALOG VIEW
        // ==========================================
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8">

          <div className="mb-8">
            <div className="relative max-w-2xl bg-white rounded-lg shadow-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Rechercher des groupes, sujets, membres..."
                className="w-full py-3.5 pl-12 pr-4 bg-transparent border-none focus:ring-0 text-sm text-gray-800 placeholder-gray-500 rounded-lg outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Groupes Académiques</h1>
              <p className="text-gray-600 mt-1">Échangez, apprenez et grandissez ensemble</p>
            </div>
            <button onClick={() => setCreateModalOpen(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-full font-bold shadow-sm transition">
              <Plus className="w-5 h-5" /> Créer un groupe
            </button>
          </div>

          <div className="flex flex-col gap-10">
            {/* MES GROUPES */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-gray-900 tracking-wide uppercase">MES GROUPES</h2>
                    <p className="text-[13px] text-gray-500 mt-0.5">Les groupes dont vous êtes membre</p>
                  </div>
                </div>
                <button className="text-blue-600 font-bold text-sm hover:underline hidden sm:block">Voir tous mes groupes</button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                {myGroups.map((group) => {
                  const imgs = getGroupImages(group.nom);
                  return (
                    <div
                      key={group.idGroupe}
                      className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full"
                    >
                      <div className="h-32 bg-gray-200 relative">
                        <img src={imgs.banner} className="w-full h-full object-cover" alt="Banner" />
                      </div>
                      <div className="p-4 flex-1 flex flex-col">
                        <h3 className="font-bold text-gray-900 text-[15px] leading-snug">{group.nom}</h3>

                        <div className="flex items-center justify-between mt-3 mb-5">
                          <p className="text-gray-500 text-[13.5px] font-medium">{group.membres?.length || 0} membres</p>
                          <div className="flex -space-x-2">
                            {(group.membres || []).slice(0, 3).map((m, i) => (
                              m.photoProfil ?
                                <img key={i} src={resolveMediaUrl(m.photoProfil)} className="w-[26px] h-[26px] rounded-full border-2 border-white object-cover bg-gray-100 z-10" /> :
                                <div key={i} className="w-[26px] h-[26px] rounded-full border-2 border-white bg-blue-100 text-blue-600 text-[9px] flex items-center justify-center font-bold z-10">{(m.prenom || '').charAt(0)}{(m.nom || '').charAt(0)}</div>
                            ))}
                          </div>
                        </div>

                        <div className="mt-auto">
                          <button onClick={() => handleGroupSelect(group)} className="w-full py-2 bg-[#0a66c2] hover:bg-blue-800 text-white rounded-md font-bold text-[13.5px] transition">
                            Voir
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {myGroups.length === 0 && (
                  <div className="col-span-full bg-white p-8 rounded-xl border border-gray-200 border-dashed text-center">
                    <p className="text-gray-500 font-medium">Vous n'avez rejoint aucun groupe.</p>
                  </div>
                )}
              </div>
            </div>

            {/* DÉCOUVRIR DES GROUPES */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                    <Search className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-gray-900 tracking-wide uppercase">DÉCOUVRIR DES GROUPES</h2>
                    <p className="text-[13px] text-gray-500 mt-0.5">Rejoignez des communautés qui partagent vos centres d'intérêt</p>
                  </div>
                </div>
                <button className="text-blue-600 font-bold text-sm hover:underline hidden sm:block">Voir tous les groupes</button>
              </div>

              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                {discoverGroups.length > 0 ? discoverGroups.map((group, index) => {
                  const imgs = getGroupImages(group.nom);
                  return (
                    <div key={group.idGroupe} onClick={() => handleGroupSelect(group)} className={`p-4 flex items-center gap-4 sm:gap-6 cursor-pointer hover:bg-gray-50 transition ${index !== 0 ? 'border-t border-gray-100' : ''}`}>
                      <div className="w-24 h-16 rounded-md overflow-hidden flex-shrink-0 bg-gray-200 relative">
                        <img src={imgs.banner} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/10"></div>
                      </div>

                      <div className="flex-1 min-w-0 pr-4">
                        <h3 className="font-bold text-gray-900 text-[14.5px] leading-tight mb-1">{group.nom}</h3>
                        <p className="text-[13px] text-gray-500 line-clamp-1">{group.description}</p>
                      </div>

                      <div className="hidden sm:flex text-right w-32 border-r border-gray-100 justify-end pr-6">
                        <p className="text-[13px] text-gray-500 font-medium">{group.membres?.length || 0} membres</p>
                      </div>

                      <div className="flex-shrink-0 flex items-center gap-2 sm:pl-2">
                        <button
                          onClick={(e) => handleJoinGroup(e, group.idGroupe)}
                          className="px-5 py-2 rounded-md bg-[#0a66c2] text-white font-bold text-[13.5px] hover:bg-blue-800 shadow-sm transition"
                        >
                          Rejoindre
                        </button>
                        <button
                          onClick={(e) => handleToggleSaveGroup(e, group.idGroupe)}
                          className={`p-2 rounded-lg transition-all border ${savedGroupIds.has(group.idGroupe) ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-gray-50 text-gray-400 border-gray-100 hover:text-[#0a66c2] hover:bg-blue-50'}`}
                          title={savedGroupIds.has(group.idGroupe) ? 'Retirer des enregistrés' : 'Enregistrer'}
                        >
                          <Bookmark className={`w-4 h-4 ${savedGroupIds.has(group.idGroupe) ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>
                  );
                }) : (
                  <div className="p-8 text-center text-gray-500 text-[14px] font-medium">
                    Aucun nouveau groupe à découvrir.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Creer Groupe Modal */}
      {
        isCreateModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Créer un groupe académique</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Nom du groupe</label>
                  <input
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800"
                    placeholder="Ex: Groupe Développement Web, Master MIAGE..."
                    value={groupInput.nom}
                    onChange={(e) => setGroupInput((prev) => ({ ...prev, nom: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                  <textarea
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800 h-32 resize-none"
                    placeholder="De quoi parle ce groupe ? Qui peut le rejoindre ?"
                    value={groupInput.description}
                    onChange={(e) => setGroupInput((prev) => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <button
                  className="px-5 py-2.5 rounded-lg text-gray-600 font-semibold hover:bg-gray-100 transition"
                  onClick={() => setCreateModalOpen(false)}
                >
                  Annuler
                </button>
                <button
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition shadow-sm disabled:opacity-50"
                  onClick={handleCreateGroup}
                  disabled={!groupInput.nom.trim() || !groupInput.description.trim()}
                >
                  Créer le groupe
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* Invite Modal */}
      {
        isInviteModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-2xl flex flex-col max-h-[80vh]">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">Inviter des connexions</h3>
                <button className="text-gray-400 hover:text-gray-600" onClick={() => setInviteModalOpen(false)}>✕</button>
              </div>

              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par nom..."
                  value={inviteSearch}
                  onChange={(e) => setInviteSearch(e.target.value)}
                  className="w-full py-2 pl-9 pr-4 bg-gray-50 border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm transation"
                />
              </div>

              <div className="flex-1 overflow-y-auto pr-1 space-y-3">
                {usersToInvite.length === 0 && (
                  <div className="text-center text-sm font-medium text-gray-500 py-4">
                    Aucun utilisateur trouvé
                  </div>
                )}
                {usersToInvite.map((user) => (
                  <div key={user.idUtilisateur || user.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-2 hover:bg-gray-50 rounded-md transition border border-transparent hover:border-gray-100">
                    <div className="flex items-center gap-3">
                      {user.photoProfil ? (
                        <img src={resolveMediaUrl(user.photoProfil)} className="w-10 h-10 rounded-full object-cover bg-gray-100" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#1F4E79] text-white flex items-center justify-center font-bold text-sm">
                          {(user.prenom || '').charAt(0)}{(user.nom || '').charAt(0)}
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-gray-900 text-[14px]">
                          {user.prenom} {user.nom}
                        </div>
                      </div>
                    </div>
                    <button onClick={() => handleInviteUser(user.idUtilisateur || user.id)} className="px-4 py-1.5 rounded-full border border-[#0a66c2] text-[#0a66c2] hover:bg-blue-50 font-semibold text-[13px] transition w-full sm:w-auto">
                      Inviter
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
                <button
                  className="px-5 py-2 rounded-md bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition shadow-sm"
                  onClick={() => setInviteModalOpen(false)}
                >
                  Terminer
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* Edit Group Modal */}
      {
        isEditGroupModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Modifier le groupe</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Nom du groupe</label>
                  <input
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800"
                    value={editGroupInput.nom}
                    onChange={(e) => setEditGroupInput((prev) => ({ ...prev, nom: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                  <textarea
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800 h-32 resize-none"
                    value={editGroupInput.description}
                    onChange={(e) => setEditGroupInput((prev) => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <button
                  className="px-5 py-2.5 rounded-lg text-gray-600 font-semibold hover:bg-gray-100 transition"
                  onClick={() => setEditGroupModalOpen(false)}
                >
                  Annuler
                </button>
                <button
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition shadow-sm disabled:opacity-50"
                  onClick={handleEditGroup}
                  disabled={!editGroupInput.nom.trim() || !editGroupInput.description.trim()}
                >
                  Sauvegarder
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* All Members Modal */}
      {
        isMembersModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-2xl flex flex-col max-h-[80vh]">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">Membres du groupe</h3>
                <button className="text-gray-400 hover:text-gray-600" onClick={() => setMembersModalOpen(false)}>✕</button>
              </div>
              <div className="flex-1 overflow-y-auto pr-1 space-y-3">
                {(selectedGroup.membres || []).map((user) => (
                  <div key={user.idUtilisateur || user.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-2 hover:bg-gray-50 rounded-md transition border border-transparent hover:border-gray-100 relative">
                    <div className="flex items-center gap-3">
                      {user.photoProfil ? (
                        <img src={resolveMediaUrl(user.photoProfil)} className="w-10 h-10 rounded-full object-cover bg-gray-100" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#1F4E79] text-white flex items-center justify-center font-bold text-sm">
                          {(user.prenom || '').charAt(0)}{(user.nom || '').charAt(0)}
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-gray-900 text-[14px]">
                          {user.prenom} {user.nom}
                          {(user.idUtilisateur || user.id) === selectedGroup.createur?.idUtilisateur && (
                            <span className="ml-2 text-[10px] bg-blue-100 text-[#0a66c2] px-2 py-0.5 rounded-full font-bold">Admin</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {myGroupIds.has(selectedGroup.idGroupe) && (
                      <div className="relative">
                        <button onClick={() => setMembersMenuOpenId(membersMenuOpenId === (user.idUtilisateur || user.id) ? null : (user.idUtilisateur || user.id))} className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full transition">
                          <MoreHorizontal className="w-5 h-5" />
                        </button>
                        {membersMenuOpenId === (user.idUtilisateur || user.id) && (
                          <div className="absolute right-0 top-8 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-50 py-1">
                            <button onClick={() => handleRemoveMember(user.idUtilisateur || user.id)} className="w-full text-left px-4 py-2 hover:bg-red-50 text-sm text-red-600 font-medium">
                              Retirer du groupe
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
                <button
                  className="px-5 py-2 rounded-md bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition shadow-sm"
                  onClick={() => setMembersModalOpen(false)}
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* Create File Modal */}
      {
        isFileModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl flex flex-col max-h-[95vh]">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex-shrink-0">Téléverser un fichier</h3>
              <div className="space-y-4 overflow-y-auto pr-2 pb-2 flex-grow scrollbar-thin">
                <div className="flex items-center gap-4 border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50 hover:bg-gray-100 transition justify-center flex-col cursor-pointer" onClick={() => fileUploadInputRef.current?.click()}>
                  <FileText className="w-10 h-10 text-blue-500" />
                  <div className="text-center">
                    <p className="font-bold text-gray-700 text-sm">Cliquez pour sélectionner un fichier</p>
                    <p className="text-xs text-gray-500 mt-1">PDF, DOC, DOCX pris en charge</p>
                  </div>
                  <input type="file" ref={fileUploadInputRef} accept=".pdf,.doc,.docx,.zip,.rar,.txt" className="hidden" onChange={handleUploadGenericFile} />
                </div>

                {newFileInput.url && (
                  <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg flex items-center gap-3">
                    <FileText className="w-6 h-6 text-blue-600" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-blue-900 truncate text-[14px]">{newFileInput.nomFichier}</p>
                      <p className="text-blue-600/80 text-[12px]">{newFileInput.taille}</p>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Dossier de destination</label>
                  <select
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-gray-800"
                    value={newFileInput.dossier}
                    onChange={(e) => setNewFileInput(prev => ({ ...prev, dossier: e.target.value }))}
                  >
                    <option value="Cours">Cours</option>
                    <option value="Projets">Projets</option>
                    <option value="Exercices">Exercices</option>
                    <option value="Ressources examens">Ressources examens</option>
                  </select>
                </div>

                {newFileInput.url && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Renommer le fichier (Optionnel)</label>
                    <input
                      className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800"
                      value={newFileInput.nomFichier}
                      onChange={(e) => setNewFileInput(prev => ({ ...prev, nomFichier: e.target.value }))}
                    />
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100 flex-shrink-0">
                <button
                  className="px-5 py-2.5 rounded-lg text-gray-600 font-semibold hover:bg-gray-100 transition"
                  onClick={() => setFileModalOpen(false)}
                >
                  Annuler
                </button>
                <button
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition shadow-sm disabled:opacity-50"
                  onClick={handleCreateGroupFile}
                  disabled={!newFileInput.url || !newFileInput.nomFichier.trim()}
                >
                  Sauvegarder
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* Create Event Modal */}
      {
        isEventModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-lg p-6 flex flex-col max-h-[95vh] shadow-2xl">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex-shrink-0">Créer un événement</h3>
              <div className="space-y-4 overflow-y-auto pr-2 pb-2 flex-grow scrollbar-thin">
                {eventInput.image && (
                  <div className="w-full h-32 rounded-lg overflow-hidden bg-gray-100 relative mb-2">
                    <img src={eventInput.image} className="w-full h-full object-cover" />
                    <button onClick={() => setEventInput(prev => ({ ...prev, image: '' }))} className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-80 hover:opacity-100"><Plus className="w-4 h-4 rotate-45" /></button>
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <button onClick={() => eventImageRef.current?.click()} className="flex items-center gap-2 text-sm text-[#0a66c2] font-semibold hover:underline">
                    <ImageIcon className="w-4 h-4" /> Ajouter une photo de couverture
                  </button>
                  <input type="file" ref={eventImageRef} accept="image/*" className="hidden" onChange={(e) => handleUploadFile(e, true)} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Titre de l'événement</label>
                  <input
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800"
                    placeholder="Ex: Réunion de lancement, Webinaire IA..."
                    value={eventInput.titre}
                    onChange={(e) => setEventInput((prev) => ({ ...prev, titre: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Date et heure</label>
                  <input
                    type="datetime-local"
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800"
                    value={eventInput.dateEvenement}
                    onChange={(e) => setEventInput((prev) => ({ ...prev, dateEvenement: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Lieu</label>
                  <input
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800"
                    placeholder="Ex: En ligne, Amphi A..."
                    value={eventInput.lieu}
                    onChange={(e) => setEventInput((prev) => ({ ...prev, lieu: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                  <textarea
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800 h-24 resize-none"
                    placeholder="Détails de l'événement..."
                    value={eventInput.description}
                    onChange={(e) => setEventInput((prev) => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100 flex-shrink-0">
                <button
                  className="px-5 py-2.5 rounded-lg text-gray-600 font-semibold hover:bg-gray-100 transition"
                  onClick={() => setEventModalOpen(false)}
                >
                  Annuler
                </button>
                <button
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition shadow-sm disabled:opacity-50"
                  onClick={handleCreateEvent}
                  disabled={!eventInput.titre.trim() || !eventInput.dateEvenement}
                >
                  Créer l'événement
                </button>
              </div>
            </div>
          </div>
        )
      }
      {/* Edit Event Modal */}
      {
        isEditEventModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-lg p-6 flex flex-col max-h-[95vh] shadow-2xl">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex-shrink-0">Modifier l'événement</h3>
              <div className="space-y-4 overflow-y-auto pr-2 pb-2 flex-grow scrollbar-thin">
                {editingEvent.image && (
                  <div className="w-full h-32 rounded-lg overflow-hidden bg-gray-100 relative mb-2">
                    <img src={editingEvent.image} className="w-full h-full object-cover" />
                    <button onClick={() => setEditingEvent(prev => ({ ...prev, image: '' }))} className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-80 hover:opacity-100"><Plus className="w-4 h-4 rotate-45" /></button>
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <button onClick={() => eventImageRef.current?.click()} className="flex items-center gap-2 text-sm text-[#0a66c2] font-semibold hover:underline">
                    <ImageIcon className="w-4 h-4" /> Modifier la photo de couverture
                  </button>
                  <input type="file" ref={eventImageRef} accept="image/*" className="hidden" onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append('file', file);
                    const res = await api.post('/uploads', fd);
                    setEditingEvent(prev => ({ ...prev, image: resolveMediaUrl(res.data?.url || '') }));
                  }} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Titre de l'événement</label>
                  <input
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800"
                    value={editingEvent.titre}
                    onChange={(e) => setEditingEvent((prev) => ({ ...prev, titre: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Date et heure</label>
                  <input
                    type="datetime-local"
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800"
                    value={editingEvent.dateEvenement}
                    onChange={(e) => setEditingEvent((prev) => ({ ...prev, dateEvenement: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Lieu</label>
                  <input
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800"
                    value={editingEvent.lieu}
                    onChange={(e) => setEditingEvent((prev) => ({ ...prev, lieu: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                  <textarea
                    className="w-full border border-gray-300 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800 h-24 resize-none"
                    value={editingEvent.description}
                    onChange={(e) => setEditingEvent((prev) => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100 flex-shrink-0">
                <button
                  className="px-5 py-2.5 rounded-lg text-gray-600 font-semibold hover:bg-gray-100 transition"
                  onClick={() => setEditEventModalOpen(false)}
                >
                  Annuler
                </button>
                <button
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition shadow-sm disabled:opacity-50"
                  onClick={handleUpdateEvent}
                  disabled={!editingEvent.titre.trim() || !editingEvent.dateEvenement}
                >
                  Sauvegarder
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
};

export default Groups;
