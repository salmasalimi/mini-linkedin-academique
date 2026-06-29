import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import SidebarLeft from '../components/SidebarLeft';
import api, { resolveMediaUrl } from '../api';
import PostulerModal from '../components/PostulerModal';
import {
    Briefcase, Calendar, Clock, MapPin, Search, ChevronRight,
    Filter, Bookmark, Send, Globe, Users, Info, Building2,
    CheckCircle2, X, CheckCircle, FileText, AlertCircle
} from 'lucide-react';
import Toast from '../admin/components/Toast';
import { useToast } from '../admin/hooks/useToast';

const TYPE_OPTIONS = ['PFE', 'PFA', "Stage d'été", 'Stage Technique', 'Stage de découverte'];
const MODE_OPTIONS = ['Présentiel', 'Télétravail', 'Hybride'];
const CITY_OPTIONS = ['Casablanca', 'Rabat', 'Tanger', 'Marrakech', 'Beni Mellal', 'Agadir', 'Fès'];

const Internships = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [currentUser, setCurrentUser] = useState(null);
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOffer, setSelectedOffer] = useState(null);
    const [savedOffers, setSavedOffers] = useState([]);
    const [myApplications, setMyApplications] = useState([]);
    const { toasts, addToast, removeToast } = useToast();

    const [showPostulerModal, setShowPostulerModal] = useState(false);
    const [alreadyApplied, setAlreadyApplied] = useState(false);

    useEffect(() => {
        const checkApplied = async () => {
            if (!selectedOffer) {
                setAlreadyApplied(false);
                return;
            }
            const userId = currentUser?.id || currentUser?.idUtilisateur;
            if (!userId) return;

            try {
                const res = await api.get(`/candidatures/check?idOffre=${selectedOffer.idOffre}&idEtudiant=${userId}`);
                if (res.data === true) {
                    setAlreadyApplied(true);
                } else {
                    setAlreadyApplied(false);
                }
            } catch (err) {
                console.error("Erreur check candidature:", err);
                setAlreadyApplied(false);
            }
        };
        checkApplied();
    }, [selectedOffer, currentUser]);

    // Filters
    const [query, setQuery] = useState('');
    const [filterType, setFilterType] = useState('Tous');
    const [filterMode, setFilterMode] = useState('Tous');
    const [filterCity, setFilterCity] = useState('Toutes');

    const fetchOffers = async () => {
        try {
            const res = await api.get('/offres-stage');
            const data = (res.data || []).sort(
                (a, b) => b.idOffre - a.idOffre
            );
            setOffers(data);
            if (data.length > 0 && !selectedOffer) {
                setSelectedOffer(data[0]);
            }
            return data;
        } catch (err) {
            console.error('Erreur fetch internships', err);
            return [];
        } finally {
            setLoading(false);
        }
    };

    const fetchMyApplications = async (userId) => {
        try {
            const res = await api.get(`/candidatures/etudiant/${userId}`);
            setMyApplications(res.data.map(c => c.offre.idOffre));
        } catch (err) {
            console.error("Erreur candidatures:", err);
        }
    };

    useEffect(() => {
        const init = async () => {
            const userStr = localStorage.getItem('user');
            if (!userStr) {
                navigate('/login');
                return;
            }
            const user = JSON.parse(userStr);
            setCurrentUser(user);
            const userId = user.id || user.idUtilisateur;
            const offresData = await fetchOffers();
            fetchMyApplications(userId);

            try {
                const savedRes = await api.get(`/saved/${userId}`);
                if (Array.isArray(savedRes.data)) {
                    const savedOffreIds = savedRes.data
                        .filter(s => s.type === 'OFFRE')
                        .map(s => s.idItem);
                    setSavedOffers(savedOffreIds);
                }
            } catch (err) {
                console.error("Erreur chargement favoris", err);
            }

            // Auto-sélectionner l'offre si ?id= est présent dans l'URL (venant du Feed)
            const params = new URLSearchParams(location.search);
            const targetId = params.get('id');
            if (targetId) {
                const targetOffer = (offresData || []).find(o => String(o.idOffre) === String(targetId));
                if (targetOffer) {
                    setSelectedOffer(targetOffer);
                    setShowPostulerModal(true);
                }
            }
        };
        init();
    }, [navigate, location.search]);

    const filteredOffers = useMemo(() => {
        let filtered = [...offers];

        if (query.trim()) {
            const q = query.toLowerCase();
            filtered = filtered.filter(o =>
                (o.titre || '').toLowerCase().includes(q) ||
                (o.nomEntreprise || '').toLowerCase().includes(q) ||
                (o.description || '').toLowerCase().includes(q)
            );
        }

        if (filterType !== 'Tous') {
            filtered = filtered.filter(o => o.typeStage === filterType);
        }

        if (filterMode !== 'Tous') {
            filtered = filtered.filter(o => o.modeStage === filterMode);
        }

        if (filterCity !== 'Toutes') {
            filtered = filtered.filter(o => o.ville === filterCity);
        }

        return filtered;
    }, [offers, query, filterType, filterMode, filterCity]);

    const handleSelectOffer = (offer) => {
        setSelectedOffer(offer);
    };

    const toggleSaveOffer = async (id) => {
        try {
            const userId = currentUser?.id || currentUser?.idUtilisateur;
            await api.post('/saved/toggle', {
                type: 'OFFRE',
                idItem: id,
                idUtilisateur: userId
            });
            setSavedOffers(prev => {
                const isSaved = prev.includes(id);
                if (isSaved) {
                    addToast("Offre retirée des favoris", "success");
                    return prev.filter(x => x !== id);
                } else {
                    addToast("Offre enregistrée !", "success");
                    return [...prev, id];
                }
            });
        } catch (err) {
            console.error("Erreur toggle save", err);
            addToast("Erreur lors de l'enregistrement", "error");
        }
    };

    const formatDate = (dateString, relative = false) => {
        if (!dateString) return 'Non spécifiée';
        const d = new Date(dateString);
        if (relative) {
            return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
        }
        return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    if (loading) {
        return (
            <div className="bg-[#F3F2EF] min-h-screen">
                <Navbar />
                <div className="flex items-center justify-center h-[80vh]">
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                            <Briefcase className="w-8 h-8 text-[#0a66c2]" />
                        </div>
                        <p className="text-gray-500 font-bold">Chargement des opportunités...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-[#F3F2EF] min-h-screen font-sans">
            <Navbar />

            {/* SEARCH & FILTERS HEADER */}
            <div className="bg-white border-b border-gray-200 sticky top-14 z-30 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex flex-col lg:flex-row gap-4 items-center">
                        <div className="relative flex-1 w-full">
                            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Titre de stage, entreprise ou mots-clés"
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#0a66c2] focus:border-transparent outline-none transition-all text-sm font-medium"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                            <select
                                value={filterCity}
                                onChange={(e) => setFilterCity(e.target.value)}
                                className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-bold text-gray-600 bg-gray-50 outline-none focus:ring-2 focus:ring-[#0a66c2]"
                            >
                                <option value="Toutes">📍 Toutes les villes</option>
                                {CITY_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>

                            <select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                                className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-bold text-gray-600 bg-gray-50 outline-none focus:ring-2 focus:ring-[#0a66c2]"
                            >
                                <option value="Tous">🏷️ Tous les types</option>
                                {TYPE_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>

                            <select
                                value={filterMode}
                                onChange={(e) => setFilterMode(e.target.value)}
                                className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-bold text-gray-600 bg-gray-50 outline-none focus:ring-2 focus:ring-[#0a66c2]"
                            >
                                <option value="Tous">💻 Tous les modes</option>
                                {MODE_OPTIONS.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">

                {/* LIST COLUMN (LEFT) */}
                <div className="w-full lg:w-[400px] flex-shrink-0">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h2 className="font-bold text-gray-900 text-sm uppercase tracking-wider">
                                {filteredOffers.length} Offres trouvées
                            </h2>
                            {query && (
                                <button
                                    onClick={() => { setQuery(''); setFilterType('Tous'); setFilterMode('Tous'); setFilterCity('Toutes'); }}
                                    className="text-xs font-bold text-[#0a66c2] hover:underline"
                                >
                                    Effacer
                                </button>
                            )}
                        </div>

                        <div className="max-h-[calc(100vh-280px)] overflow-y-auto divide-y divide-gray-100 scrollbar-thin scrollbar-thumb-gray-200">
                            {filteredOffers.length > 0 ? (
                                filteredOffers.map((offer) => (
                                    <div
                                        key={offer.idOffre}
                                        onClick={() => handleSelectOffer(offer)}
                                        className={`p-4 cursor-pointer transition-all duration-200 relative hover:bg-gray-50 ${selectedOffer?.idOffre === offer.idOffre ? 'bg-blue-50 border-r-4 border-r-[#0a66c2]' : ''}`}
                                    >
                                        <div className="flex gap-3">
                                            <div className="w-12 h-12 rounded-lg bg-white border border-gray-100 flex items-center justify-center shadow-sm flex-shrink-0">
                                                <Building2 className="w-6 h-6 text-gray-400" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-gray-900 text-sm truncate">{offer.titre}</h3>
                                                <p className="text-xs text-gray-700 font-medium truncate">{offer.nomEntreprise || 'Entreprise Académique'}</p>
                                                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                                    <MapPin className="w-3 h-3" /> {offer.ville || 'Maroc'} ({offer.modeStage || 'Hybride'})
                                                </p>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <span className="px-2 py-0.5 bg-blue-100 text-[#0a66c2] text-[10px] font-bold rounded">
                                                        {offer.typeStage || 'Stage'}
                                                    </span>
                                                    <span className="text-[10px] text-gray-400 font-medium">
                                                        Expire le {formatDate(offer.dateLimit, true)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-8 text-center bg-white">
                                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <Search className="w-8 h-8 text-gray-300" />
                                    </div>
                                    <h3 className="font-bold text-gray-900 text-sm mb-1">Aucune offre 😕</h3>
                                    <p className="text-xs text-gray-500">Essayez de modifier vos filtres ou votre recherche.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* DETAIL COLUMN (RIGHT) */}
                <div className="flex-1 min-w-0">
                    {selectedOffer ? (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden sticky top-[138px]">
                            {/* Header Section */}
                            <div className="p-6 border-b border-gray-100">
                                <div className="flex justify-between items-start gap-4 mb-6">
                                    <div className="flex gap-4">
                                        <div className="w-20 h-20 rounded-xl bg-blue-50 flex items-center justify-center text-[#0a66c2] border border-blue-100 shadow-sm">
                                            <Building2 className="w-10 h-10" />
                                        </div>
                                        <div>
                                            <h1 className="text-2xl font-bold text-gray-900 leading-tight">{selectedOffer.titre}</h1>
                                            <p className="text-lg text-[#0a66c2] font-semibold mt-1">
                                                {selectedOffer.nomEntreprise || 'Entreprise Académique'}
                                            </p>
                                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mt-3 font-medium">
                                                <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1 rounded-full border border-gray-100 text-gray-700">
                                                    <MapPin className="w-4 h-4 text-red-500" /> {selectedOffer.ville || 'Maroc'}
                                                </span>
                                                <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1 rounded-full border border-gray-100 text-gray-700">
                                                    <Clock className="w-4 h-4 text-blue-500" /> {selectedOffer.duree || '3-6 mois'}
                                                </span>
                                                <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1 rounded-full border border-gray-100 text-gray-700">
                                                    <Globe className="w-4 h-4 text-green-500" /> {selectedOffer.modeStage || 'Présentiel'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <button
                                            onClick={() => toggleSaveOffer(selectedOffer.idOffre)}
                                            className={`p-3 rounded-full border transition-all ${savedOffers.includes(selectedOffer.idOffre) ? 'bg-blue-50 border-[#0a66c2] text-[#0a66c2]' : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'}`}
                                            title="Sauvegarder l'offre"
                                        >
                                            <Bookmark className={`w-5 h-5 ${savedOffers.includes(selectedOffer.idOffre) ? 'fill-current' : ''}`} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    {(new Date(selectedOffer.dateLimit) < new Date()) ? (
                                        <button disabled className="flex-1 bg-red-50 text-red-400 font-bold py-3 px-6 rounded-full flex items-center justify-center gap-2 border border-red-100 cursor-not-allowed">
                                            Offre expirée
                                        </button>
                                    ) : alreadyApplied || myApplications.includes(selectedOffer.idOffre) ? (
                                        <button disabled className="flex-1 bg-slate-100 text-slate-500 font-bold py-3 px-6 rounded-full flex items-center justify-center gap-2 border border-slate-200 cursor-not-allowed opacity-60">
                                            ✅ Candidature déjà envoyée
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => setShowPostulerModal(true)}
                                            className="flex-1 bg-[#0a66c2] hover:bg-[#004182] text-white font-bold py-3 px-6 rounded-full flex items-center justify-center gap-2 transition shadow-md shadow-blue-100"
                                        >
                                            <Send className="w-4 h-4" /> Postuler maintenant
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Content Section */}
                            <div className="p-6 overflow-y-auto max-h-[calc(100vh-480px)] scrollbar-thin scrollbar-thumb-gray-200">
                                <div className="mb-8">
                                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                                        <Info className="w-5 h-5 text-blue-500" /> À propos du stage
                                    </h3>
                                    <div className="text-gray-600 leading-relaxed space-y-4 text-sm font-medium">
                                        <p className="whitespace-pre-wrap">{selectedOffer.description || "Aucune description détaillée n'a été fournie pour cette offre."}</p>
                                    </div>
                                </div>

                                {selectedOffer.competences && (
                                    <div className="mb-8">
                                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                            <CheckCircle2 className="w-5 h-5 text-green-500" /> Compétences requises
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedOffer.competences.split(',').map((skill, idx) => (
                                                <span key={idx} className="px-4 py-2 bg-green-50 text-green-700 text-xs font-bold rounded-lg border border-green-100">
                                                    {skill.trim()}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                                    <h4 className="font-bold text-gray-900 text-sm mb-3">Informations complémentaires</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Type de stage</p>
                                            <p className="text-sm text-gray-700 font-bold">{selectedOffer.typeStage || "Non spécifié"}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Date limite</p>
                                            <p className="text-sm text-gray-700 font-bold">{formatDate(selectedOffer.dateLimit)}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Publié par</p>
                                            <p className="text-sm text-[#0a66c2] font-bold">
                                                Admin. {selectedOffer.administrateur?.nom || 'LinkedIn Académique'}
                                            </p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Partages</p>
                                            <p className="text-sm text-gray-700 font-bold">Lycée / Université</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-[600px] flex flex-col items-center justify-center p-12 text-center">
                            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6 animate-bounce">
                                <Briefcase className="w-12 h-12 text-[#0a66c2]" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Sélectionnez une offre</h2>
                            <p className="text-gray-500 max-w-sm mx-auto font-medium">
                                Parcourez la liste à gauche pour voir les détails d'un stage et postuler directement.
                            </p>
                        </div>
                    )}
                </div>

                {/* RIGHT COLUMN (Recommended) */}
                <div className="hidden xl:block w-[300px] flex-shrink-0 space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                        <h3 className="font-bold text-gray-900 text-sm mb-4 uppercase tracking-wider flex items-center gap-2">
                            <Users className="w-4 h-4 text-orange-500" /> Recommandées
                        </h3>
                        <div className="space-y-5">
                            {offers.slice(0, 3).map(o => (
                                <div key={o.idOffre} className="group cursor-pointer">
                                    <h4 className="font-bold text-xs text-gray-800 hover:text-[#0a66c2] transition truncate">{o.titre}</h4>
                                    <p className="text-[10px] text-gray-500 mt-0.5">{o.nomEntreprise || 'Innovation Corp.'}</p>
                                    <p className="text-[10px] text-blue-600 font-bold mt-1">Nouveauté • {o.ville || 'Maroc'}</p>
                                </div>
                            ))}
                            {offers.length === 0 && <p className="text-xs text-gray-400 italic">Bientôt disponible...</p>}
                        </div>
                        <button className="w-full mt-6 py-2 text-xs font-bold text-[#0a66c2] border border-[#0a66c2] rounded-full hover:bg-blue-50 transition">
                            Voir plus de suggestions
                        </button>
                    </div>

                    <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                        <img
                            src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=500&q=80"
                            className="w-full h-32 object-cover rounded-lg mb-4"
                            alt="ad"
                        />
                        <h4 className="font-bold text-sm text-gray-900">Booster votre carrière</h4>
                        <p className="text-xs text-gray-500 mt-2 leading-relaxed font-medium">
                            Accédez à des centaines de modèles de CV et de lettres de motivation pour vous démarquer.
                        </p>
                    </div>
                </div>
            </div>

            {/* MODALS AND TOASTS OUTSIDE HIDDEN CONTAINER */}
            <PostulerModal
                isOpen={showPostulerModal}
                onClose={() => setShowPostulerModal(false)}
                onSuccess={() => {
                    setShowPostulerModal(false);
                    setAlreadyApplied(true);
                    if (selectedOffer) {
                        setMyApplications(prev => [...prev, selectedOffer.idOffre]);
                    }
                }}
                offre={selectedOffer}
                etudiantId={currentUser?.id || currentUser?.idUtilisateur}
            />
            <Toast toasts={toasts} removeToast={removeToast} />

        </div>
    );
};

export default Internships;
