import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import SidebarLeft from '../components/SidebarLeft';
import PostCard from '../components/PostCard';
import api, { BACKEND_URL } from '../api';
import {
    Briefcase, FileText, Calendar, Users, Bookmark,
    ChevronRight, Search, Trash2, MapPin, Clock
} from 'lucide-react';

const resolveMediaUrl = (endpoint) => {
    if (!endpoint) return '';
    return endpoint.startsWith('http') ? endpoint : `${BACKEND_URL}${endpoint}`;
};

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

const Saved = () => {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(null);
    const [savedData, setSavedData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('OFFRE');

    // Detailed data
    const [allOffers, setAllOffers] = useState([]);
    const [allPosts, setAllPosts] = useState([]);
    const [allEvents, setAllEvents] = useState([]);
    const [allGroups, setAllGroups] = useState([]);

    const eventImages = [
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
        'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80',
        'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80',
    ];

    const parseSafeDate = (dateVal) => {
        if (!dateVal) return new Date();
        if (Array.isArray(dateVal)) {
            const [year, month, day, hour = 0, minute = 0] = dateVal;
            return new Date(year, month - 1, day, hour, minute);
        }
        const d = new Date(dateVal);
        return isNaN(d.getTime()) ? new Date() : d;
    };

    const fetchData = async () => {
        try {
            const userStr = localStorage.getItem('user');
            if (!userStr) {
                navigate('/login');
                return;
            }
            let user = null;
            try {
                user = JSON.parse(userStr);
            } catch (e) {
                console.error("Invalid user data");
                navigate('/login');
                return;
            }
            const userId = user.id || user.idUtilisateur;
            setCurrentUser(user);

            // Fetch saved item mappings
            try {
                const savedRes = await api.get(`/saved/${userId}`);
                setSavedData(Array.isArray(savedRes.data) ? savedRes.data : []);
            } catch (err) {
                console.error('Erreur fetch saved items mappings', err);
            }

            // Fetch all underlying data categories individually to be more resilient
            const fetchSafe = async (url) => {
                try {
                    const res = await api.get(url);
                    return Array.isArray(res.data) ? res.data : [];
                } catch (e) {
                    console.error(`Failed to fetch ${url}`, e);
                    return [];
                }
            };

            const [offers, posts, events, groups] = await Promise.all([
                fetchSafe('/offres-stage'),
                fetchSafe('/publications'),
                fetchSafe('/evenements'),
                fetchSafe('/groupes')
            ]);

            setAllOffers(offers);
            setAllPosts(posts);
            setAllEvents(events);
            setAllGroups(groups);

        } catch (err) {
            console.error('Erreur fetch saved items', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [navigate]);

    const handleToggleSave = async (type, idItem) => {
        try {
            const userId = currentUser.id || currentUser.idUtilisateur;
            await api.post('/saved/toggle', {
                type,
                idItem,
                idUtilisateur: userId
            });
            // Refresh list
            const savedRes = await api.get(`/saved/${userId}`);
            setSavedData(savedRes.data || []);
        } catch (err) {
            console.error('Erreur toggle save', err);
        }
    };

    const savedOffers = useMemo(() => {
        if (!Array.isArray(savedData) || !Array.isArray(allOffers)) return [];
        const ids = savedData.filter(s => s && s.type === 'OFFRE').map(s => s.idItem);
        return allOffers.filter(o => o && ids.includes(o.idOffre));
    }, [savedData, allOffers]);

    const savedPosts = useMemo(() => {
        if (!Array.isArray(savedData) || !Array.isArray(allPosts)) return [];
        const ids = savedData.filter(s => s && s.type === 'POST').map(s => s.idItem);
        return allPosts.filter(p => p && ids.includes(p.idPublication));
    }, [savedData, allPosts]);

    const savedEvents = useMemo(() => {
        if (!Array.isArray(savedData) || !Array.isArray(allEvents)) return [];
        const ids = savedData.filter(s => s && s.type === 'EVENT').map(s => s.idItem);
        return allEvents.filter(e => e && ids.includes(e.idEvenement));
    }, [savedData, allEvents]);

    const savedGroups = useMemo(() => {
        if (!Array.isArray(savedData) || !Array.isArray(allGroups)) return [];
        const ids = savedData.filter(s => s && s.type === 'GROUPE').map(s => s.idItem);
        return allGroups.filter(g => g && ids.includes(g.idGroupe));
    }, [savedData, allGroups]);

    const currentItemsCount = () => {
        switch (activeTab) {
            case 'OFFRE': return savedOffers.length;
            case 'POST': return savedPosts.length;
            case 'EVENT': return savedEvents.length;
            case 'GROUPE': return savedGroups.length;
            default: return 0;
        }
    };

    if (loading) {
        return (
            <div className="bg-[#F3F2EF] min-h-screen">
                <Navbar />
                <div className="flex items-center justify-center h-[80vh]">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#0a66c2]"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-[#F3F2EF] min-h-screen font-sans">
            <Navbar />

            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* MAIN CONTENT */}
                <main className="w-full">
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                        {/* Header */}
                        <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-white">
                            <div>
                                <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3">
                                    <Bookmark className="w-7 h-7 text-[#0a66c2] fill-current" />
                                    Mes éléments enregistrés
                                </h1>
                                <p className="text-sm text-gray-500 mt-1.5 font-medium">Retrouvez tout ce que vous avez sauvegardé pour plus tard</p>
                            </div>
                            <div className="bg-blue-50 text-[#0a66c2] px-4 py-1.5 rounded-full text-xs font-bold ring-1 ring-blue-200 shadow-sm">
                                {currentItemsCount()} élément(s)
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-gray-100 px-6 bg-white">
                            {[
                                { id: 'OFFRE', label: 'Offres', icon: Briefcase },
                                { id: 'POST', label: 'Publications', icon: FileText },
                                { id: 'EVENT', label: 'Événements', icon: Calendar },
                                { id: 'GROUPE', label: 'Groupes', icon: Users }
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2.5 px-8 py-5 text-[15px] font-bold transition-all relative ${activeTab === tab.id ? 'text-[#0a66c2]' : 'text-gray-500 hover:text-gray-800'}`}
                                >
                                    <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'text-[#0a66c2]' : 'text-gray-400'}`} />
                                    {tab.label}
                                    {activeTab === tab.id && (
                                        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#0a66c2] rounded-t-full" />
                                    )}
                                </button>
                            ))}
                        </div>

                        {/* Tab Content */}
                        <div className="p-8 bg-gray-50/20 min-h-[500px]">
                            {activeTab === 'OFFRE' && (
                                <div className="space-y-4 max-w-4xl mx-auto">
                                    {savedOffers.length > 0 ? savedOffers.map(o => (
                                        <div key={o.idOffre} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center group hover:border-[#0a66c2] hover:shadow-md transition-all duration-300">
                                            <div className="flex gap-4">
                                                <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center text-[#0a66c2] flex-shrink-0 border border-blue-100">
                                                    <Briefcase className="w-7 h-7" />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-lg text-gray-900 group-hover:text-[#0a66c2] transition">{o.titre}</h3>
                                                    <p className="text-sm text-gray-500 font-medium flex items-center gap-2 mt-1">
                                                        <span className="font-bold text-gray-700">{o.nomEntreprise || 'Innovation Corp.'}</span>
                                                        <span className="text-gray-300">•</span>
                                                        <MapPin className="w-3.5 h-3.5" /> {o.ville || 'Maroc'}
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleToggleSave('OFFRE', o.idOffre)}
                                                className="p-2.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                                                title="Retirer"
                                            >
                                                <Trash2 className="w-6 h-6" />
                                            </button>
                                        </div>
                                    )) : <EmptyState type="offres" />}
                                </div>
                            )}

                            {activeTab === 'POST' && (
                                <div className="max-w-2xl mx-auto space-y-6">
                                    {savedPosts.length > 0 ? savedPosts.map(p => (
                                        <PostCard
                                            key={p.idPublication}
                                            post={p}
                                            currentUser={currentUser}
                                            onPostUpdated={fetchData}
                                        />
                                    )) : <EmptyState type="publications" />}
                                </div>
                            )}

                            {activeTab === 'EVENT' && (
                                <div className="max-w-4xl mx-auto space-y-6">
                                    {savedEvents.length > 0 ? savedEvents.map((e, idx) => {
                                        const coverImage = resolveMediaUrl(e.image) || eventImages[idx % eventImages.length];
                                        const d = parseSafeDate(e.dateEvenement);
                                        const dateStr = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
                                        const timeStr = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

                                        return (
                                            <div key={e.idEvenement} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden group hover:border-[#0a66c2] hover:shadow-md transition-all duration-300">
                                                <div className="h-48 relative overflow-hidden">
                                                    <img src={coverImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                    <button
                                                        onClick={() => handleToggleSave('EVENT', e.idEvenement)}
                                                        className="absolute top-4 right-4 p-2.5 bg-white/90 backdrop-blur text-red-500 rounded-full shadow-lg hover:scale-110 transition-all z-10"
                                                        title="Retirer"
                                                    >
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                                <div className="p-6">
                                                    <div className="flex flex-col md:flex-row justify-between gap-6">
                                                        <div className="flex-1">
                                                            <h3 className="text-xl font-black text-gray-900 group-hover:text-[#0a66c2] transition mb-3">{e.titre}</h3>
                                                            <div className="space-y-2.5 mb-5">
                                                                <div className="flex items-center text-sm text-gray-600 font-bold">
                                                                    <Calendar className="w-4.5 h-4.5 mr-2.5 text-blue-600" />
                                                                    {dateStr} • {timeStr}
                                                                </div>
                                                                <div className="flex items-center text-sm text-gray-600 font-bold">
                                                                    <MapPin className="w-4.5 h-4.5 mr-2.5 text-blue-600" />
                                                                    {e.lieu || 'En ligne'}
                                                                </div>
                                                            </div>
                                                            <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">{e.description}</p>
                                                        </div>

                                                        <div className="flex flex-col items-start md:items-end justify-between md:w-56 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
                                                            <div className="flex items-center gap-2 mb-4">
                                                                <div className="flex -space-x-2">
                                                                    {(e.participants || []).slice(0, 3).map((m, i) => {
                                                                        if (!m) return null;
                                                                        return m.photoProfil ?
                                                                            <img key={i} src={resolveMediaUrl(m.photoProfil)} className="w-[28px] h-[28px] rounded-full border-2 border-white object-cover bg-gray-100 z-10" alt="" /> :
                                                                            <div key={i} className="w-[28px] h-[28px] rounded-full border-2 border-white bg-blue-100 text-blue-600 text-[10px] flex items-center justify-center font-bold z-10">
                                                                                {(m.prenom || '').charAt(0)}{(m.nom || '').charAt(0)}
                                                                            </div>
                                                                    })}
                                                                </div>
                                                                <span className="text-[13px] text-gray-500 font-bold">
                                                                    {e.participants?.length || 0} participants
                                                                </span>
                                                            </div>
                                                            <button
                                                                onClick={() => navigate(`/groupes/${e.idGroupe}`, { state: { selectedGroupId: e.idGroupe, activeTab: 'Événements' } })}
                                                                className="w-full py-2.5 bg-[#0a66c2] text-white text-[13px] font-black rounded-full shadow-sm hover:bg-blue-800 transition-all"
                                                            >
                                                                Voir
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {e.createur && (
                                                        <div className="mt-5 pt-4 border-t border-gray-50 flex items-center gap-3">
                                                            {e.createur.photoProfil ? (
                                                                <img src={resolveMediaUrl(e.createur.photoProfil)} className="w-8 h-8 rounded-full object-cover border border-gray-100" />
                                                            ) : (
                                                                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 text-xs flex items-center justify-center font-bold">
                                                                    {e.createur.prenom?.charAt(0)}{e.createur.nom?.charAt(0)}
                                                                </div>
                                                            )}
                                                            <div className="text-[12px]">
                                                                <span className="text-gray-400">Organisé par </span>
                                                                <span className="font-bold text-gray-700">{e.createur.prenom} {e.createur.nom}</span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    }) : <EmptyState type="événements" />}
                                </div>
                            )}

                            {activeTab === 'GROUPE' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {savedGroups.length > 0 ? savedGroups.map(g => {
                                        const groupImg = getGroupImages(g.nom);
                                        return (
                                            <div key={g.idGroupe} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col group hover:border-[#0a66c2] hover:shadow-md transition-all duration-300 relative">
                                                <div className="h-28 relative overflow-hidden">
                                                    <img src={groupImg.banner} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                    <div className="absolute inset-0 bg-black/10"></div>
                                                    <button
                                                        onClick={() => handleToggleSave('GROUPE', g.idGroupe)}
                                                        className="absolute top-2 right-2 p-2 bg-white/90 backdrop-blur text-gray-300 hover:text-red-500 rounded-full transition shadow-sm z-10"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <div className="px-5 pb-5 pt-10 relative">
                                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-16 bg-white rounded-xl shadow-md border-2 border-white flex items-center justify-center text-3xl overflow-hidden">
                                                        {groupImg.logo}
                                                    </div>
                                                    <div className="text-center">
                                                        <h3 className="font-bold text-gray-900 text-[15px] truncate px-2">{g.nom}</h3>
                                                        <div className="flex items-center justify-between mt-3 mb-5 px-1">
                                                            <p className="text-gray-500 text-[13px] font-medium">{g.membres?.length || 0} membres</p>
                                                            <div className="flex -space-x-2">
                                                                {(g.membres || []).slice(0, 3).map((m, i) => {
                                                                    if (!m) return null;
                                                                    return m.photoProfil ?
                                                                        <img key={i} src={resolveMediaUrl(m.photoProfil)} className="w-[24px] h-[24px] rounded-full border-2 border-white object-cover bg-gray-100 z-10" alt="" /> :
                                                                        <div key={i} className="w-[24px] h-[24px] rounded-full border-2 border-white bg-blue-100 text-blue-600 text-[8px] flex items-center justify-center font-bold z-10">
                                                                            {(m.prenom || '').charAt(0)}{(m.nom || '').charAt(0)}
                                                                        </div>
                                                                })}
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => navigate(`/groupes?id=${g.idGroupe}`)}
                                                            className="w-full mt-2 py-2 bg-[#0a66c2] hover:bg-blue-800 text-white text-xs font-bold rounded-full transition shadow-sm"
                                                        >
                                                            Voir
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    }) : <EmptyState type="groupes" />}
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

const EmptyState = ({ type }) => (
    <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bookmark className="w-8 h-8 text-gray-200" />
        </div>
        <h3 className="text-lg font-bold text-gray-800">Aucun(e) {type} enregistré(e)</h3>
        <p className="text-gray-500 text-sm max-w-xs mx-auto mt-2 font-medium">Vous n'avez pas encore sauvegardé d'éléments dans cette catégorie.</p>
    </div>
);

const X = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);

export default Saved;
