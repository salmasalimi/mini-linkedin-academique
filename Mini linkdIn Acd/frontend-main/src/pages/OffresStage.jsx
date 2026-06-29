import React, { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import SidebarEnseignant from "../components/SidebarEnseignant";
import api, { resolveMediaUrl } from "../api";
import PostulerModal from '../components/PostulerModal';
import {
    Search, PlusCircle, Briefcase, Pencil, Trash2,
    Calendar, Building2, MapPin, Clock, Mail, X, Layers, Send, CheckCircle, FileText, AlertCircle
} from "lucide-react";
import Toast from "../admin/components/Toast";
import { useToast } from "../admin/hooks/useToast";

const EMPTY_FORM = {
    titre: "", description: "", nomEntreprise: "", ville: "",
    typeStage: "", modeStage: "", duree: "", competences: "",
    emailRh: "", dateLimit: "",
};

const TAG_COLORS = {
    typeStage: "bg-indigo-50 text-indigo-700 border border-indigo-200",
    modeStage: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    duree:     "bg-amber-50  text-amber-700  border border-amber-200",
};

const Field = ({ label, children }) => (
    <div>
        <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">
            {label}
        </label>
        {children}
    </div>
);

const inputCls = "w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";


const OffresStage = () => {
    const currentUser = JSON.parse(localStorage.getItem("user"));

    const enseignantId =
        currentUser?.idUtilisateur ||
        currentUser?.id;


    const [offres,      setOffres]      = useState([]);
    const [search,      setSearch]      = useState("");
    const [editingId,   setEditingId]   = useState(null);
    const [showForm,    setShowForm]    = useState(false);
    const [loading,     setLoading]     = useState(false);
    const [formData,    setFormData]    = useState(EMPTY_FORM);
    const [activeFilter,setActiveFilter]= useState("Tous");
    const [myApplications, setMyApplications] = useState([]);

    const [showPostulerModal, setShowPostulerModal] = useState(false);
    const [alreadyApplied, setAlreadyApplied] = useState(false);
    const [offreSelectionnee, setOffreSelectionnee] = useState(null);
    const user = { ...currentUser, id: currentUser?.id || currentUser?.idUtilisateur };

    useEffect(() => {
        const checkApplied = async () => {
            if (!offreSelectionnee) {
                setAlreadyApplied(false);
                return;
            }
            const etudiantId = user?.id;
            if (!etudiantId) return;

            try {
                const res = await api.get(`/candidatures/check?idOffre=${offreSelectionnee.idOffre}&idEtudiant=${etudiantId}`);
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
    }, [offreSelectionnee, user]);
    const { toasts, addToast, removeToast } = useToast();

    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        const checkQueryId = () => {
            const idParam = searchParams.get("id");
            if (idParam && offres.length > 0) {
                const targetOffre = offres.find(o => o.idOffre.toString() === idParam);
                if (targetOffre) {
                    setOffreSelectionnee(targetOffre);
                    setShowPostulerModal(true);
                    
                    const newParams = new URLSearchParams(searchParams);
                    newParams.delete("id");
                    setSearchParams(newParams, { replace: true });
                }
            }
        };
        checkQueryId();
    }, [searchParams, offres, setSearchParams]);

    const isEtudiant = currentUser?.role === "ROLE_ETUDIANT" || currentUser?.typeUtilisateur === "ETUDIANT";
    const isAdmin = currentUser?.role === "ROLE_ADMIN";
    const isEnseignant = !isEtudiant && !isAdmin;

    const filters = ["Tous", "PFE", "PFA", "Stage d'été"];

    useEffect(() => { 
        chargerOffres(); 
        if (isEtudiant) chargerMesCandidatures();
    }, []);

    const chargerMesCandidatures = async () => {
        try {
            const res = await api.get(`/candidatures/etudiant/${currentUser.idUtilisateur}`);
            setMyApplications(res.data.map(c => c.offre.idOffre));
        } catch (err) {
            console.error("Erreur chargement candidatures:", err);
        }
    };

    const chargerOffres = async () => {
        setLoading(true);
        try {
            // Déterminer l'URL en fonction du rôle
            let url = '/offres-stage'; // Par défaut pour les étudiants et admins
            
            if (isEnseignant) {
                url = `/enseignants/${enseignantId}/offres-stage`;
            }
            
            const res = await api.get(url);
            setOffres(res.data);
        } catch (err) {
            console.error("Erreur chargement offres:", err);
            // Fallback
            try {
                const res = await api.get('/offres-stage');
                setOffres(res.data);
            } catch(e) {}
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const publierOffre = async () => {
        if (!formData.titre.trim()) return;
        try {
            // ✅ On envoie l'objet JSON complet — le backend reçoit OffreStageRequest
            if (editingId) {
                await api.put(`/enseignants/${enseignantId}/offres-stage/${editingId}`, formData);
            } else {
                await api.post(`/enseignants/${enseignantId}/offres-stage`, formData);
            }
            resetForm();
            chargerOffres();
        } catch (err) {
            console.error("Erreur publication offre:", err);
        }
    };

    const supprimerOffre = async (id) => {
        if (!window.confirm("Supprimer cette offre ?")) return;
        try {
            await api.delete(`/enseignants/${enseignantId}/offres-stage/${id}`);
            chargerOffres();
        } catch (err) {
            console.error("Erreur suppression:", err);
        }
    };

    const modifierOffre = (offre) => {
        setEditingId(offre.idOffre);
        setFormData({
            titre:         offre.titre         || "",
            description:   offre.description   || "",
            nomEntreprise: offre.nomEntreprise  || "",
            ville:         offre.ville          || "",
            typeStage:     offre.typeStage      || "",
            modeStage:     offre.modeStage      || "",
            duree:         offre.duree          || "",
            competences:   offre.competences    || "",
            emailRh:       offre.emailRh        || "",
            dateLimit:     offre.dateLimit?.split("T")[0] || "",
        });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const resetForm = () => {
        setFormData(EMPTY_FORM);
        setEditingId(null);
        setShowForm(false);
    };

    const offresFiltrees = useMemo(() => {
        const list = offres.filter((o) => {
            const matchSearch =
                o.titre?.toLowerCase().includes(search.toLowerCase()) ||
                o.nomEntreprise?.toLowerCase().includes(search.toLowerCase());
            const matchFilter = activeFilter === "Tous" || o.typeStage === activeFilter;
            return matchSearch && matchFilter;
        });
        return list.sort((a, b) => b.idOffre - a.idOffre);
    }, [offres, search, activeFilter]);

    return (
        <div className="bg-slate-100 min-h-screen">
            <Navbar />

            <div className="max-w-6xl mx-auto flex gap-6 px-4 pt-6 pb-12">



                    {/* sidebar */}
                    <div className="w-[260px] shrink-0 hidden lg:block">
                        <SidebarEnseignant currentUser={currentUser} />
                    </div>


                    {/* ── MAIN ── */}
                    <div className="flex-1 min-w-0 space-y-5">


                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                                    <Briefcase className="text-blue-600" size={24} />
                                    Offres de Stage
                                </h1>
                                <p className="text-sm text-slate-500 mt-0.5">
                                    {offres.length} offre{offres.length !== 1 ? "s" : ""} publiée{offres.length !== 1 ? "s" : ""}
                                </p>
                            </div>
                            {!isEtudiant && (
                                <button
                                    onClick={() => { setShowForm(!showForm); if (showForm) resetForm(); }}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm shadow-sm transition"
                                >
                                    {showForm ? <X size={16} /> : <PlusCircle size={16} />}
                                    {showForm ? "Annuler" : "Nouvelle offre"}
                                </button>
                            )}
                        </div>

                        {/* ── FORMULAIRE ── */}
                        {showForm && (
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                                <h2 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2">
                                    {editingId
                                        ? <><Pencil size={18} className="text-blue-600" /> Modifier l'offre</>
                                        : <><PlusCircle size={18} className="text-blue-600" /> Nouvelle offre</>}
                                </h2>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <Field label="Titre *">
                                            <input type="text" name="titre" placeholder="Ex: Stage PFE – Développement Web"
                                                   value={formData.titre} onChange={handleChange} className={inputCls} />
                                        </Field>
                                    </div>

                                    <div className="col-span-2">
                                        <Field label="Description">
                                            <textarea rows={4} name="description" placeholder="Décrivez les missions, objectifs..."
                                                      value={formData.description} onChange={handleChange}
                                                      className={`${inputCls} resize-none`} />
                                        </Field>
                                    </div>

                                    <Field label="Entreprise">
                                        <input type="text" name="nomEntreprise" placeholder="Nom de l'entreprise"
                                               value={formData.nomEntreprise} onChange={handleChange} className={inputCls} />
                                    </Field>

                                    <Field label="Ville">
                                        <input type="text" name="ville" placeholder="Casablanca, Rabat…"
                                               value={formData.ville} onChange={handleChange} className={inputCls} />
                                    </Field>

                                    <Field label="Type de stage">
                                        <select name="typeStage" value={formData.typeStage}
                                                onChange={handleChange} className={inputCls}>
                                            <option value="">-- Choisir --</option>
                                            <option value="PFE">PFE</option>
                                            <option value="PFA">PFA</option>
                                            <option value="Stage d'été">Stage d'été</option>
                                        </select>
                                    </Field>

                                    <Field label="Mode de travail">
                                        <select name="modeStage" value={formData.modeStage}
                                                onChange={handleChange} className={inputCls}>
                                            <option value="">-- Choisir --</option>
                                            <option value="Présentiel">Présentiel</option>
                                            <option value="Télétravail">Télétravail</option>
                                            <option value="Hybride">Hybride</option>
                                        </select>
                                    </Field>

                                    <Field label="Durée">
                                        <input type="text" name="duree" placeholder="Ex: 3 mois"
                                               value={formData.duree} onChange={handleChange} className={inputCls} />
                                    </Field>

                                    <Field label="Email RH">
                                        <input type="email" name="emailRh" placeholder="rh@entreprise.com"
                                               value={formData.emailRh} onChange={handleChange} className={inputCls} />
                                    </Field>

                                    <div className="col-span-2">
                                        <Field label="Compétences requises">
                                            <input type="text" name="competences" placeholder="React, Spring Boot, Python…"
                                                   value={formData.competences} onChange={handleChange} className={inputCls} />
                                        </Field>
                                    </div>

                                    <Field label="Date limite">
                                        <input type="date" name="dateLimit" value={formData.dateLimit}
                                               onChange={handleChange} className={inputCls} />
                                    </Field>
                                </div>

                                <div className="flex gap-3 mt-6">
                                    <button onClick={publierOffre}
                                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-semibold text-sm transition shadow-sm">
                                        {editingId ? "Enregistrer les modifications" : "Publier l'offre"}
                                    </button>
                                    <button onClick={resetForm}
                                            className="px-5 border border-slate-200 hover:bg-slate-50 text-slate-600 py-2.5 rounded-xl font-semibold text-sm transition">
                                        Annuler
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ── SEARCH + FILTERS ── */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="flex-1 bg-white border border-slate-200 rounded-xl flex items-center gap-3 px-4 py-2.5 shadow-sm">
                                <Search size={16} className="text-slate-400" />
                                <input type="text" placeholder="Rechercher par titre ou entreprise…"
                                       className="w-full outline-none text-sm text-slate-700 placeholder-slate-400"
                                       value={search} onChange={(e) => setSearch(e.target.value)} />
                                {search && (
                                    <button onClick={() => setSearch("")} className="text-slate-400 hover:text-slate-600">
                                        <X size={14} />
                                    </button>
                                )}
                            </div>
                            <div className="flex gap-2 flex-wrap">
                                {filters.map((f) => (
                                    <button key={f} onClick={() => setActiveFilter(f)}
                                            className={`px-3 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                                                activeFilter === f
                                                    ? "bg-blue-600 text-white shadow-sm"
                                                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                                            }`}>
                                        {f}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* ── LISTE ── */}
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[1,2,3].map(i => (
                                    <div key={i} className="bg-white rounded-2xl h-40 animate-pulse border border-slate-100" />
                                ))}
                            </div>
                        ) : offresFiltrees.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
                                <Layers size={40} className="mx-auto text-slate-300 mb-3" />
                                <p className="text-slate-500 font-medium">
                                    {search || activeFilter !== "Tous"
                                        ? "Aucune offre ne correspond à votre recherche"
                                        : "Aucune offre publiée pour l'instant"}
                                </p>
                                {!showForm && (
                                    <button onClick={() => setShowForm(true)}
                                            className="mt-4 text-sm text-blue-600 hover:underline font-medium">
                                        Publier votre première offre →
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {offresFiltrees.map((offre) => (
                                    <div key={offre.idOffre}
                                         className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow p-5">
                                        <div className="flex justify-between items-start gap-4">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                        <Briefcase size={18} className="text-blue-600" />
                                                    </div>
                                                    <div>
                                                        <h2 className="text-base font-bold text-slate-800 leading-tight">
                                                            {offre.titre}
                                                        </h2>
                                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-500">
                                                            {offre.nomEntreprise && <span className="flex items-center gap-1"><Building2 size={12}/>{offre.nomEntreprise}</span>}
                                                            {offre.ville         && <span className="flex items-center gap-1"><MapPin size={12}/>{offre.ville}</span>}
                                                            {offre.emailRh && (
                                                                <a href={`mailto:${offre.emailRh}`} className="flex items-center gap-1 text-blue-600 hover:underline">
                                                                    <Mail size={12}/>{offre.emailRh}
                                                                </a>
                                                            )}
                                                            {offre.dateLimit && new Date(offre.dateLimit) < new Date() && (
                                                                <span className="px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-bold rounded uppercase ml-2">
                                                                    Expirée
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {offre.description && (
                                                    <p className="mt-3 text-sm text-slate-600 leading-relaxed line-clamp-2">
                                                        {offre.description}
                                                    </p>
                                                )}

                                                <div className="flex flex-wrap gap-2 mt-3">
                                                    {offre.typeStage && <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${TAG_COLORS.typeStage}`}>{offre.typeStage}</span>}
                                                    {offre.modeStage && <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${TAG_COLORS.modeStage}`}>{offre.modeStage}</span>}
                                                    {offre.duree     && <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${TAG_COLORS.duree}`}><Clock size={10} className="inline mr-1"/>{offre.duree}</span>}
                                                </div>

                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-slate-500">
                                                    {offre.competences && (
                                                        <span><span className="font-semibold text-slate-700">Compétences : </span>{offre.competences}</span>
                                                    )}
                                                    {offre.dateLimit && (
                                                        <span className={`flex items-center gap-1 ml-auto ${offre.dateLimit && new Date(offre.dateLimit) < new Date() ? 'text-red-500 font-semibold' : 'text-slate-400'}`}>
                                                            <Calendar size={12}/>
                                                            Limite : {new Date(offre.dateLimit).toLocaleDateString("fr-FR")}
                                                        </span>
                                                    )}
                                                </div>
                                                
                                                {/* Actions Étudiant */}
                                                {isEtudiant && (
                                                    <div className="mt-4 flex gap-2">
                                                        {(alreadyApplied && offreSelectionnee?.idOffre === offre.idOffre) || myApplications.includes(offre.idOffre) ? (
                                                            <button disabled className="flex-1 bg-slate-100 text-slate-500 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-not-allowed border border-slate-200 opacity-60">
                                                                ✅ Candidature déjà envoyée
                                                            </button>
                                                        ) : (new Date(offre.dateLimit) < new Date()) ? (
                                                            <button disabled className="flex-1 bg-red-50 text-red-400 py-2 rounded-xl font-bold text-sm cursor-not-allowed border border-red-100">
                                                                Offre expirée
                                                            </button>
                                                        ) : (
                                                            <button 
                                                                onClick={() => {
                                                                    setOffreSelectionnee(offre);
                                                                    setShowPostulerModal(true);
                                                                }}
                                                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl font-bold text-sm transition shadow-sm"
                                                            >
                                                                ✈️ Postuler maintenant
                                                            </button>
                                                        )}
                                                        <a href={`mailto:${offre.emailRh}`} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition">
                                                            Contacter RH
                                                        </a>
                                                    </div>
                                                )}
                                            </div>

                                            {!isEtudiant && (
                                                <div className="flex flex-col gap-2 flex-shrink-0">
                                                    <button onClick={() => modifierOffre(offre)} title="Modifier"
                                                            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition">
                                                        <Pencil size={15}/>
                                                    </button>
                                                    <button onClick={() => supprimerOffre(offre.idOffre)} title="Supprimer"
                                                            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition">
                                                        <Trash2 size={15}/>
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>


            <PostulerModal
                isOpen={showPostulerModal}
                onClose={() => setShowPostulerModal(false)}
                onSuccess={() => {
                    setShowPostulerModal(false);
                    setAlreadyApplied(true);
                    if (offreSelectionnee) {
                        setMyApplications(prev => [...prev, offreSelectionnee.idOffre]);
                    }
                }}
                offre={offreSelectionnee}
                etudiantId={user?.id}
            />
            <Toast toasts={toasts} removeToast={removeToast} />
        </div>
    );
};

export default OffresStage;
