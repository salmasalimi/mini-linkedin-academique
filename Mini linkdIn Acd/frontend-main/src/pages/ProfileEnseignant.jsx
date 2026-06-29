import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
    AtSign, BookOpen, Code2, Download, Edit2, Eye, Globe,
    Mail, MapPin, Plus, Trash2, User, MessageSquare,
    Megaphone, Layers, Building2, Calendar, FileText,
    GraduationCap, Beaker, FlaskConical, ExternalLink, X, Upload
} from 'lucide-react';
import html2pdf from 'html2pdf.js';
import Navbar from '../components/Navbar';
import api, { BACKEND_URL } from '../api';

const BACKEND_ORIGIN = BACKEND_URL;

const resolveMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:') || url.startsWith('data:')) return url;
    const normalized = String(url).replace(/\\/g, '/');
    if (normalized.startsWith('/images/') || normalized.startsWith('images/') || normalized.startsWith('/assets/') || normalized.startsWith('assets/')) {
        return normalized.startsWith('/') ? normalized : `/${normalized}`;
    }
    if (normalized.startsWith('/')) return `${BACKEND_ORIGIN}${normalized}`;
    return `${BACKEND_ORIGIN}/${normalized}`;
};

const escapeHtml = (value = '') =>
    String(value)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#039;');

const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

// ── File meta helpers ──────────────────────────────────────────────────────────
const getFileMeta = (fichier) => {
    if (!fichier) return { icon: '📁', colorClass: 'bg-slate-100 text-slate-600', gradient: 'from-slate-400 to-slate-600', label: 'Fichier' };
    const ext = fichier.split('.').pop().toLowerCase();
    if (ext === 'pdf') return { icon: '📕', colorClass: 'bg-red-100 text-red-600', gradient: 'from-red-400 to-red-600', label: 'PDF' };
    if (['doc', 'docx'].includes(ext)) return { icon: '📘', colorClass: 'bg-blue-100 text-blue-600', gradient: 'from-blue-400 to-blue-600', label: 'Word' };
    if (['ppt', 'pptx'].includes(ext)) return { icon: '📙', colorClass: 'bg-orange-100 text-orange-600', gradient: 'from-orange-400 to-orange-600', label: 'PPT' };
    return { icon: '📁', colorClass: 'bg-slate-100 text-slate-600', gradient: 'from-slate-400 to-slate-600', label: 'Fichier' };
};

// ── Annonce badge ──────────────────────────────────────────────────────────────
const TYPE_META = {
    EXAMEN: { label: 'Examen', cls: 'bg-red-100 text-red-700' },
    STAGE: { label: 'Stage', cls: 'bg-blue-100 text-blue-700' },
    EVENEMENT: { label: 'Événement', cls: 'bg-purple-100 text-purple-700' },
    PFE: { label: 'PFE', cls: 'bg-green-100 text-green-700' },
    GENERAL: { label: 'Général', cls: 'bg-gray-100 text-gray-600' },
};
const annonceBadgeCls = (type = '') => (TYPE_META[type.toUpperCase()] || TYPE_META.GENERAL).cls;
const annonceLabel = (type = '') => (TYPE_META[type.toUpperCase()] || TYPE_META.GENERAL).label;

// ── FIX 1 : Parser le contenu d'une publication ────────────────────────────────
// Format réel en BDD : [FILE]:URL|TYPE|NOM   et   [LINK]:URL
const parsePublicationContent = (contenu = '') => {
    let text = contenu;
    let fileUrl = null;
    let fileType = null;
    let fileName = null;
    let linkUrl = null;

    // Extraire [FILE]:URL|TYPE|NOM
    const fileMatch = text.match(/\[FILE\]:([^\s|]+)\|([^|\n]+)\|([^\n]+)/);
    if (fileMatch) {
        fileUrl = fileMatch[1];
        fileType = fileMatch[2].trim(); // IMAGE, PDF, etc.
        fileName = fileMatch[3].trim();
        text = text.replace(fileMatch[0], '').trim();
    }

    // Extraire [LINK]:URL
    const linkMatch = text.match(/\[LINK\]:(https?:\/\/[^\s]+)/);
    if (linkMatch) {
        linkUrl = linkMatch[1];
        text = text.replace(linkMatch[0], '').trim();
    }

    // Nettoyer les marqueurs [PROJECT]:...
    text = text.replace(/\[PROJECT\]:[^\n]*/g, '').trim();

    return { text, fileUrl, fileType, fileName, linkUrl };
};

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function CoursCard({ c, isOwn, onEdit, onDelete }) {
    const meta = getFileMeta(c.fichier);
    const fileUrl = c.fichier ? `${BACKEND_ORIGIN}/uploads/${c.fichier}` : null;

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col">
            <div className={`h-1.5 bg-gradient-to-r ${meta.gradient}`} />
            <div className="p-4 flex flex-col gap-2 flex-1">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${meta.colorClass}`}>
                            {meta.icon} {meta.label}
                        </span>
                        {c.module && (
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                                {c.module}
                            </span>
                        )}
                    </div>
                    {isOwn && (
                        <div className="flex items-center gap-1 shrink-0">
                            <button onClick={() => onEdit(c)} className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors">
                                <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => onDelete(c.idCours)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors">
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}
                </div>
                <h3 className="font-bold text-[14px] text-gray-900 leading-snug line-clamp-2">{c.titre}</h3>
                {c.description && (
                    <p className="text-[12px] text-gray-500 leading-relaxed line-clamp-2 flex-1">{c.description}</p>
                )}
                {c.datePublication && (
                    <div className="flex items-center gap-1 text-[11px] text-gray-400 mt-auto pt-1">
                        <Calendar className="w-3 h-3" />
                        <span>Publié le {fmtDate(c.datePublication)}</span>
                    </div>
                )}
            </div>
            {fileUrl && (
                <div className="border-t border-gray-100 px-4 py-2.5 flex items-center justify-between bg-gray-50">
                    <a href={fileUrl} target="_blank" rel="noreferrer"
                        className="flex items-center gap-1.5 text-[12px] font-semibold text-gray-600 hover:text-blue-600 transition-colors">
                        <Eye className="w-3.5 h-3.5" /> Voir
                    </a>
                    <a href={fileUrl} download
                        className="flex items-center gap-1.5 text-[12px] font-semibold px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                        <Download className="w-3.5 h-3.5" /> Télécharger
                    </a>
                </div>
            )}
        </div>
    );
}

function AnnonceCard({ a, isOwn, onEdit, onDelete }) {
    const [expanded, setExpanded] = useState(false);
    const badgeCls = annonceBadgeCls(a.type);
    const label = annonceLabel(a.type);
    const isLong = (a.contenu || '').length > 200;

    const getImageUrl = (path) => {
        if (!path) return null;
        if (path.startsWith('http')) return path;
        return `${BACKEND_ORIGIN}/uploads/${path.replace('/uploads/', '')}`;
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-0 overflow-hidden">
            <div className="flex items-start justify-between gap-3 p-5 pb-3">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${badgeCls}`}>{label}</span>
                        {a.datePublication && (
                            <span className="text-[11px] text-gray-400">{fmtDate(a.datePublication)}</span>
                        )}
                    </div>
                    <h3 className="font-bold text-[15px] text-gray-900 leading-snug">{a.titre}</h3>
                </div>
                {isOwn && (
                    <div className="flex items-center gap-1 shrink-0">
                        <button onClick={() => onEdit(a)} className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors">
                            <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => onDelete(a.idAnnonce)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    </div>
                )}
            </div>
            {a.contenu && (
                <div className="px-5 pb-3">
                    <p className={`text-[13px] text-gray-600 leading-relaxed whitespace-pre-wrap ${!expanded && isLong ? 'line-clamp-3' : ''}`}>
                        {a.contenu}
                    </p>
                    {isLong && (
                        <button onClick={() => setExpanded(v => !v)} className="text-[12px] text-blue-600 font-semibold mt-1 hover:underline">
                            {expanded ? 'Voir moins' : 'Voir plus'}
                        </button>
                    )}
                </div>
            )}
            {a.imageUrl && (
                <div className="mx-4 mb-4 rounded-xl overflow-hidden border border-gray-100">
                    <img src={getImageUrl(a.imageUrl)} alt="" className="w-full max-h-[420px] object-cover" />
                </div>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

const ProfileEnseignant = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [loading, setLoading] = useState(true);
    const [profileUser, setProfileUser] = useState(null);
    const [currentUserId, setCurrentUserId] = useState(null);
    const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'A_PROPOS');

    // Cours
    const [cours, setCours] = useState([]);
    const coursFileRef = useRef();
    const [isCoursModalOpen, setCoursModalOpen] = useState(false);
    const [coursInput, setCoursInput] = useState({ titre: '', description: '', module: '', fichier: null });
    const [editingCoursId, setEditingCoursId] = useState(null);

    // Annonces
    const [annonces, setAnnonces] = useState([]);
    const [isAnnonceModalOpen, setAnnonceModalOpen] = useState(false);
    const [annonceInput, setAnnonceInput] = useState({ titre: '', contenu: '', type: 'GENERAL' });
    const [editingAnnonceId, setEditingAnnonceId] = useState(null);

    // Compétences
    const [competences, setCompetences] = useState([]);
    const [isSkillModalOpen, setSkillModalOpen] = useState(false);
    const [skillInput, setSkillInput] = useState({ intitule: '', niveau: 'INTERMEDIAIRE' });
    const [editingSkillId, setEditingSkillId] = useState(null);

    // Publications
    const [isPublicationModalOpen, setPublicationModalOpen] = useState(false);
    const [publicationInput, setPublicationInput] = useState({ contenu: '', type: 'POST', fichierUrl: '' });
    const [editingPublicationId, setEditingPublicationId] = useState(null);

    // Profil modal
    const [isProfileModalOpen, setProfileModalOpen] = useState(false);
    const [profileInput, setProfileInput] = useState({ photoProfil: '', bio: '', departement: '', laboratoire: '', specialite: '' });

    // Bio modal
    const [isBioModalOpen, setBioModalOpen] = useState(false);
    const [bioInput, setBioInput] = useState('');

    // ─── Derived ──────────────────────────────────────────────────────────────
    const targetId = id || currentUserId;
    const isOwnProfile = useMemo(() => {
        if (!currentUserId || !targetId) return false;
        return Number(currentUserId) === Number(targetId);
    }, [currentUserId, targetId]);

    // ─── Fetch helpers ─────────────────────────────────────────────────────────

    const fetchProfile = async (userId) => {
        try {
            const res = await api.get(`/enseignants/${userId}/profil-complet`);
            setProfileUser(res.data);
        } catch (err) { console.error('Erreur fetch profil:', err); }
    };

    const fetchCours = async (userId) => {
        try {
            const res = await api.get(`/cours/enseignant/${userId}`);
            const sorted = (Array.isArray(res.data) ? res.data : []).sort(
                (a, b) => new Date(b.datePublication || b.createdAt || 0) - new Date(a.datePublication || a.createdAt || 0)
            );
            setCours(sorted);
        } catch (err) {
            console.error('Erreur fetch cours:', err);
            setCours([]);
        }
    };

    const fetchAnnonces = async (userId) => {
        try {
            const res = await api.get(`/annonces`);
            const data = Array.isArray(res.data) ? res.data : res.data?.content || res.data?.data || [];
            const filtered = data.filter(
                (a) => a.enseignant?.idUtilisateur === Number(userId) || a.idEnseignant === Number(userId)
            );
            const sorted = filtered.sort(
                (a, b) => new Date(b.datePublication || b.createdAt || 0) - new Date(a.datePublication || a.createdAt || 0)
            );
            setAnnonces(sorted);
        } catch (err) {
            console.error('Erreur fetch annonces:', err);
            setAnnonces([]);
        }
    };

    const fetchCompetences = async (userId) => {
        try {
            const res = await api.get(`/enseignants/${userId}/competences`);
            setCompetences(res.data || []);
        } catch (err) {
            console.error(err);
            setCompetences([]);
        }
    };

    // ─── Init ──────────────────────────────────────────────────────────────────

    useEffect(() => {
        const init = async () => {
            try {
                const userStr = localStorage.getItem('user');
                if (!userStr) return navigate('/login');
                const loggedUser = JSON.parse(userStr);
                const loggedUserId = loggedUser.id || loggedUser.idUtilisateur;
                setCurrentUserId(loggedUserId);
                const resolvedId = id || loggedUserId;
                await fetchProfile(resolvedId);
                await fetchCours(resolvedId);
                await fetchAnnonces(resolvedId);
                await fetchCompetences(resolvedId);
            } catch (error) {
                console.error('Erreur chargement profil enseignant:', error);
            } finally {
                setLoading(false);
            }
        };
        init();
    }, [id, navigate]);

    useEffect(() => {
        if (profileUser?.competences?.length > 0 && competences.length === 0) {
            setCompetences(profileUser.competences);
        }
    }, [profileUser]);

    // ─── Profil handlers ───────────────────────────────────────────────────────

    const openProfileModal = () => {
        setProfileInput({
            photoProfil: profileUser?.photoProfil || profileUser?.profil?.photo || '',
            bio: profileUser?.profil?.biographie || '',
            departement: profileUser?.departement || '',
            laboratoire: profileUser?.laboratoire || '',
            specialite: profileUser?.specialite || '',
        });
        setProfileModalOpen(true);
    };

    const handleUpdateProfile = async () => {
        try {
            const params = new URLSearchParams({
                bio: profileInput.bio || '',
                photo: profileInput.photoProfil || '',
                departement: profileInput.departement || '',
                specialite: profileInput.specialite || '',
            });
            await api.put(`/enseignants/${targetId}/profil?${params.toString()}`);
            await fetchProfile(targetId);
            setProfileModalOpen(false);
        } catch (error) {
            console.error('Erreur mise à jour profil:', error);
            alert('Erreur de mise à jour du profil');
        }
    };

    const handleUpdateBio = async () => {
        try {
            const params = new URLSearchParams({
                bio: bioInput || '',
                photo: profileUser?.photoProfil || profileUser?.profil?.photo || '',
                departement: profileUser?.departement || '',
                specialite: profileUser?.specialite || '',
            });
            await api.put(`/enseignants/${targetId}/profil?${params.toString()}`);
            await fetchProfile(targetId);
            setBioModalOpen(false);
        } catch (error) {
            console.error('Erreur mise à jour bio:', error);
            alert('Erreur lors de la mise à jour');
        }
    };

    const handleUploadProfilePhoto = async (file) => {
        if (!file || !file.type?.startsWith('image/')) return;
        try {
            const fd = new FormData();
            fd.append('file', file);
            const res = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            setProfileInput((prev) => ({ ...prev, photoProfil: res.data?.url || prev.photoProfil }));
        } catch { alert('Erreur upload photo profil'); }
    };

    // ─── Compétences handlers ──────────────────────────────────────────────────

    const handleAddSkill = async () => {
        if (!skillInput.intitule.trim()) return;
        try {
            const formData = new URLSearchParams();
            formData.append('nom', skillInput.intitule);
            formData.append('niveau', skillInput.niveau);
            if (editingSkillId) {
                await api.put(`/enseignants/${targetId}/competences/${editingSkillId}`, formData, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
            } else {
                await api.post(`/enseignants/${targetId}/competences`, formData, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
            }
            await fetchCompetences(targetId);
            setSkillInput({ intitule: '', niveau: 'INTERMEDIAIRE' });
            setEditingSkillId(null);
            setSkillModalOpen(false);
        } catch (err) {
            console.error('Erreur compétence:', err.response?.data || err.message);
            alert('Erreur enregistrement compétence');
        }
    };

    const handleDeleteSkill = async (idCompetence) => {
        if (!window.confirm('Supprimer cette compétence ?')) return;
        try {
            await api.delete(`/enseignants/${targetId}/competences/${idCompetence}`);
            setCompetences((prev) => prev.filter((c) => c.idCompetence !== idCompetence));
        } catch (err) {
            console.error(err);
            alert('Erreur suppression compétence');
        }
    };

    // ─── Cours handlers ────────────────────────────────────────────────────────

    const handleSaveCours = async () => {
        if (!coursInput.titre.trim() || !coursInput.module.trim()) {
            alert('Le titre et le module sont obligatoires.');
            return;
        }
        if (!editingCoursId && !coursInput.fichier) {
            alert('Le fichier est obligatoire pour un nouveau cours.');
            return;
        }
        try {
            const data = new FormData();
            data.append('titre', coursInput.titre);
            data.append('description', coursInput.description || '');
            data.append('module', coursInput.module);
            data.append('idEnseignant', targetId);
            if (coursInput.fichier instanceof File) {
                data.append('file', coursInput.fichier);
            }
            if (editingCoursId) {
                await api.put(`/cours/${editingCoursId}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
            } else {
                await api.post(`/cours`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
            }
            await fetchCours(targetId);
            setCoursInput({ titre: '', description: '', module: '', fichier: null });
            setEditingCoursId(null);
            setCoursModalOpen(false);
        } catch (err) {
            console.error('Erreur cours:', err);
            alert('Erreur enregistrement cours');
        }
    };

    const handleDeleteCours = async (idCours) => {
        if (!window.confirm('Supprimer ce cours ?')) return;
        try {
            await api.delete(`/cours/${idCours}`);
            setCours((prev) => prev.filter((c) => c.idCours !== idCours));
        } catch { alert('Erreur suppression cours'); }
    };

    const openEditCours = (c) => {
        setEditingCoursId(c.idCours);
        setCoursInput({ titre: c.titre, description: c.description || '', module: c.module || '', fichier: c.fichier || null });
        setCoursModalOpen(true);
    };

    // ─── Annonces handlers ─────────────────────────────────────────────────────

    const handleSaveAnnonce = async () => {
        if (!annonceInput.titre.trim()) return;
        try {
            const payload = {
                titre: annonceInput.titre,
                contenu: annonceInput.contenu,
                type: annonceInput.type,
                datePublication: new Date().toISOString(),
                enseignant: { idUtilisateur: Number(targetId) },
            };
            if (editingAnnonceId) {
                await api.put(`/annonces/${editingAnnonceId}`, payload);
            } else {
                await api.post(`/annonces`, payload);
            }
            await fetchAnnonces(targetId);
            setAnnonceInput({ titre: '', contenu: '', type: 'GENERAL' });
            setEditingAnnonceId(null);
            setAnnonceModalOpen(false);
        } catch (err) {
            console.error('Erreur annonce:', err);
            alert('Erreur enregistrement annonce');
        }
    };

    const handleDeleteAnnonce = async (idAnnonce) => {
        if (!window.confirm('Supprimer cette annonce ?')) return;
        try {
            await api.delete(`/annonces/${idAnnonce}`);
            setAnnonces((prev) => prev.filter((a) => a.idAnnonce !== idAnnonce));
        } catch { alert('Erreur suppression annonce'); }
    };

    const openEditAnnonce = (a) => {
        setEditingAnnonceId(a.idAnnonce);
        setAnnonceInput({ titre: a.titre, contenu: a.contenu || '', type: a.type || 'GENERAL' });
        setAnnonceModalOpen(true);
    };

    // ─── Publications handlers (FIX 2 + FIX 3) ────────────────────────────────

    const handleSavePublication = async () => {
        if (!publicationInput.contenu.trim() && !publicationInput.fichierUrl) return;
        try {
            // Reconstruit le contenu avec le bon format [FILE]:URL|TYPE|NOM
            let finalContenu = publicationInput.contenu;
            if (publicationInput.fichierUrl) {
                const ext = publicationInput.fichierUrl.split('.').pop().toLowerCase();
                const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);
                const typePart = isImage ? 'IMAGE' : 'PDF';
                const namePart = publicationInput.fichierUrl.split('/').pop();
                finalContenu += `\n[FILE]:${publicationInput.fichierUrl}|${typePart}|${namePart}`;
            }
            const payload = {
                contenu: finalContenu,
                type: publicationInput.type,
                datePublication: new Date().toISOString(),
                enseignant: { idUtilisateur: Number(targetId) },
            };
            if (editingPublicationId) {
                // FIX 3 : retiré le préfixe /api/ (l'instance `api` a déjà baseURL /api)
                await api.put(`/publications/${editingPublicationId}`, payload);
            } else {
                await api.post(`/publications`, payload);
            }
            await fetchProfile(targetId);
            setPublicationInput({ contenu: '', type: 'POST', fichierUrl: '' });
            setEditingPublicationId(null);
            setPublicationModalOpen(false);
        } catch (err) {
            console.error('Erreur publication:', err);
            alert('Erreur enregistrement publication');
        }
    };

    const handleDeletePublication = async (idPub) => {
        if (!window.confirm('Supprimer cette publication ?')) return;
        try {
            // FIX 3 : retiré le préfixe /api/
            await api.delete(`/publications/${idPub}`);
            await fetchProfile(targetId);
        } catch { alert('Erreur suppression publication'); }
    };

    const handleUploadMedia = async (file) => {
        if (!file) return null;
        try {
            const fd = new FormData();
            fd.append('file', file);
            const res = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            return res.data?.url || null;
        } catch (err) { console.error('Erreur upload:', err); return null; }
    };

    // ─── Export CV ─────────────────────────────────────────────────────────────

    const handleExportCV = () => {
        if (!profileUser) return;
        const photo = resolveMediaUrl(profileUser.photoProfil || profileUser.profil?.photo || '');
        const fullName = `${profileUser.prenom || ''} ${profileUser.nom || ''}`.trim() || 'Enseignant';
        const title = `Enseignant${profileUser.specialite ? ` — ${profileUser.specialite}` : ''}`;
        const bioText = profileUser?.profil?.biographie?.trim() || 'Enseignant-Chercheur passionné par la transmission des savoirs.';
        const temp = document.createElement('div');
        temp.style.cssText = 'position:fixed;left:0;top:0;width:794px;z-index:-9999;opacity:0;pointer-events:none;background:#fff';
        temp.innerHTML = `
      <div style="font-family:'Open Sans','Helvetica Neue',Arial,sans-serif;color:#333;padding:40px 50px;min-height:1123px;">
        <div style="display:flex;align-items:flex-start;margin-bottom:20px;">
          ${photo ? `<img src="${photo}" style="width:110px;height:120px;object-fit:cover;margin-right:25px;" crossorigin="anonymous"/>` : `<div style="width:110px;height:120px;background:#e0e0e0;margin-right:25px;display:flex;align-items:center;justify-content:center;font-size:24px;color:#666;">Photo</div>`}
          <div style="flex:1;padding-top:5px;">
            <h1 style="margin:0 0 5px;font-size:26px;color:#1F4E79;font-weight:700;">${escapeHtml(fullName)}</h1>
            <p style="margin:0 0 10px;font-size:13px;font-weight:600;color:#1F4E79;font-style:italic;">${escapeHtml(title)}</p>
            <div style="font-size:11px;color:#444;line-height:1.6;">
              <div>📧 ${escapeHtml(profileUser.email || '')} &nbsp;&nbsp; 🏛 ${escapeHtml(profileUser.departement || '')}</div>
              <div>🔬 ${escapeHtml(profileUser.laboratoire || '')}</div>
            </div>
          </div>
        </div>
        <div style="height:2px;background:#1F4E79;margin-bottom:25px;"></div>
        <div style="margin-bottom:20px;"><h2 style="margin:0;font-size:14px;color:#1F4E79;font-weight:700;text-transform:uppercase;">PROFIL</h2><div style="height:1.5px;background:#1F4E79;margin:4px 0 10px;"></div><p style="margin:0;font-size:11.5px;line-height:1.6;">${escapeHtml(bioText)}</p></div>
        <div style="margin-bottom:20px;"><h2 style="margin:0;font-size:14px;color:#1F4E79;font-weight:700;text-transform:uppercase;">COURS DISPENSÉS</h2><div style="height:1.5px;background:#1F4E79;margin:4px 0 10px;"></div>${cours.slice(0, 5).map(c => `<div style="margin-bottom:8px;"><strong style="font-size:12.5px;">${escapeHtml(c.titre)}</strong><span style="font-size:11px;color:#555;"> — ${escapeHtml(c.module || '')}</span></div>`).join('') || '<p style="font-size:11px;color:#666;font-style:italic;">Aucun cours renseigné</p>'}</div>
        <div style="margin-bottom:20px;"><h2 style="margin:0;font-size:14px;color:#1F4E79;font-weight:700;text-transform:uppercase;">COMPÉTENCES</h2><div style="height:1.5px;background:#1F4E79;margin:4px 0 10px;"></div><div style="display:flex;flex-wrap:wrap;gap:5px;">${competences.map(c => `<span style="background:#e8f0fe;color:#1F4E79;padding:3px 8px;border-radius:4px;font-size:11px;font-weight:600;">${escapeHtml(c.intitule || '')} (${escapeHtml((c.niveau || '').toLowerCase())})</span>`).join('') || '<span style="font-size:11px;color:#666;font-style:italic;">Aucune compétence</span>'}</div></div>
      </div>`;
        document.body.appendChild(temp);
        window.setTimeout(() => {
            html2pdf().set({
                margin: [0, 0, 0, 0],
                filename: `cv_enseignant_${profileUser.nom || 'enseignant'}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false },
                jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
            }).from(temp).save().finally(() => temp.remove());
        }, 1500);
    };

    // ─── Skill bar ─────────────────────────────────────────────────────────────

    const toPct = (niveau) => {
        const n = (niveau || '').toUpperCase();
        if (n === 'EXPERT') return 100;
        if (n === 'AVANCE') return 80;
        if (n === 'INTERMEDIAIRE') return 55;
        return 30;
    };
    const skillBars = useMemo(() => competences.map((c) => ({ ...c, pct: toPct(c.niveau) })), [competences]);

    const publications = useMemo(() => {
        const list = [...(profileUser?.publications || [])];
        return list.sort((a, b) => {
            const dateA = a.datePublication ? new Date(a.datePublication).getTime() : 0;
            const dateB = b.datePublication ? new Date(b.datePublication).getTime() : 0;
            if (dateA !== dateB) return dateB - dateA;
            return b.idPublication - a.idPublication;
        });
    }, [profileUser?.publications]);

    // ─── Render ────────────────────────────────────────────────────────────────

    if (loading) return <div className="text-center py-20 text-gray-500">Chargement...</div>;
    if (!profileUser) return <div className="text-center py-20 text-gray-500">Profil introuvable</div>;

    const tabs = [
        { key: 'A_PROPOS', label: 'À propos', icon: User },
        { key: 'COMP', label: 'Compétences', icon: Code2 },
        { key: 'COURS', label: `Cours (${cours.length})`, icon: BookOpen },
        { key: 'ANNONCES', label: `Annonces (${annonces.length})`, icon: Megaphone },
        { key: 'PUBLI', label: 'Publications', icon: Layers },
    ];

    return (
        <div className="bg-[#EDF3F8] min-h-screen pb-10 font-sans text-gray-900">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8">
                <div className="flex flex-col lg:flex-row gap-6">

                    {/* ── Left Sidebar ─────────────────────────────────────────── */}
                    <div className="w-full lg:w-[300px] xl:w-[330px] flex-shrink-0">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-6">
                            <div className="h-16 bg-gradient-to-r from-blue-700 to-blue-500" />
                            <div className="px-5 pb-5 -mt-8 text-center flex flex-col items-center">
                                <div className="relative">
                                    {(profileUser.photoProfil || profileUser.profil?.photo) ? (
                                        <img src={resolveMediaUrl(profileUser.photoProfil || profileUser.profil?.photo)} alt="Photo profil"
                                            className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md" />
                                    ) : (
                                        <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-bold border-4 border-white shadow-md">
                                            {(profileUser.prenom || '').charAt(0)}{(profileUser.nom || '').charAt(0)}
                                        </div>
                                    )}
                                </div>
                                <h1 className="mt-3 text-[18px] font-bold text-gray-900">{profileUser.prenom} {profileUser.nom}</h1>
                                <p className="text-[12px] font-semibold text-blue-600 mt-0.5">
                                    Enseignant{profileUser.specialite ? ` — ${profileUser.specialite}` : ''}
                                </p>
                                <p className="text-sm text-gray-500 mt-2 leading-relaxed text-center line-clamp-3">
                                    {profileUser?.profil?.biographie || 'Passionné par la transmission des savoirs et la recherche.'}
                                </p>
                            </div>

                            {/* Info */}
                            <div className="border-t border-gray-100 mx-5 py-4 space-y-2.5">
                                {[
                                    { Icon: Building2, label: 'Département', value: profileUser.departement },
                                    { Icon: Beaker, label: 'Laboratoire', value: profileUser.laboratoire },
                                    { Icon: FlaskConical, label: 'Spécialité', value: profileUser.specialite },
                                    { Icon: GraduationCap, label: 'Université', value: profileUser.universite },
                                    { Icon: MapPin, label: 'Ville', value: profileUser.ville },
                                    { Icon: Mail, label: 'Email', value: profileUser.email },
                                ].map(({ Icon, label, value }) =>
                                    value ? (
                                        <div key={label} className="flex items-start gap-2.5">
                                            <Icon className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-gray-400 text-[10px] font-medium leading-none mb-0.5">{label}</p>
                                                <p className="text-[#0a66c2] text-[12px] font-semibold break-all">{value}</p>
                                            </div>
                                        </div>
                                    ) : null
                                )}
                            </div>

                            {/* Social */}
                            <div className="border-t border-gray-100 mx-5 py-3 flex items-center justify-center gap-3">
                                {[AtSign, Globe, Mail].map((Icon, i) => (
                                    <div key={i} className="w-8 h-8 rounded-full bg-[#1e293b] text-white flex items-center justify-center cursor-pointer hover:bg-gray-700 transition">
                                        <Icon className="w-3.5 h-3.5" />
                                    </div>
                                ))}
                            </div>

                            {/* Stats */}
                            <div className="border-t border-gray-100 mx-5 py-3 grid grid-cols-3 text-center gap-2">
                                {[
                                    { label: 'Cours', value: cours.length },
                                    { label: 'Annonces', value: annonces.length },
                                    { label: 'Compétences', value: competences.length },
                                ].map(({ label, value }) => (
                                    <div key={label}>
                                        <p className="text-[16px] font-bold text-blue-600">{value}</p>
                                        <p className="text-[10px] text-gray-500">{label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ── Right content ─────────────────────────────────────────── */}
                    <div className="flex-1 flex flex-col gap-5 min-w-0">

                        {/* Action buttons */}
                        <div className="flex flex-wrap items-center lg:justify-end gap-2 no-print w-full justify-center">
                            {!isOwnProfile && (
                                <button onClick={() => navigate('/messagerie', { state: { openChatWith: profileUser } })}
                                    className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-bold flex items-center gap-2 transition shadow-sm">
                                    <MessageSquare className="w-4 h-4" /> Message
                                </button>
                            )}
                            {isOwnProfile && (
                                <>
                                    <button onClick={openProfileModal}
                                        className="px-4 py-2 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50 text-sm font-bold flex items-center gap-2 transition bg-white">
                                        <Edit2 className="w-4 h-4" /> Modifier profil
                                    </button>
                                    <button onClick={() => { setEditingSkillId(null); setSkillInput({ intitule: '', niveau: 'INTERMEDIAIRE' }); setSkillModalOpen(true); }}
                                        className="px-4 py-2 rounded-lg border border-gray-300 text-blue-600 hover:bg-gray-50 text-sm font-bold flex items-center gap-2 transition bg-white">
                                        <Plus className="w-4 h-4" /> Compétence
                                    </button>
                                    <button onClick={() => { setEditingCoursId(null); setCoursInput({ titre: '', description: '', module: '', fichier: null }); setCoursModalOpen(true); }}
                                        className="px-4 py-2 rounded-lg border border-gray-300 text-blue-600 hover:bg-gray-50 text-sm font-bold flex items-center gap-2 transition bg-white">
                                        <BookOpen className="w-4 h-4" /> Publier cours
                                    </button>
                                    <button onClick={() => { setEditingAnnonceId(null); setAnnonceInput({ titre: '', contenu: '', type: 'GENERAL' }); setAnnonceModalOpen(true); }}
                                        className="px-4 py-2 rounded-lg border border-gray-300 text-blue-600 hover:bg-gray-50 text-sm font-bold flex items-center gap-2 transition bg-white">
                                        <Megaphone className="w-4 h-4" /> Annonce
                                    </button>
                                </>
                            )}
                            <button onClick={handleExportCV}
                                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-bold flex items-center gap-2 transition shadow-sm">
                                <Download className="w-4 h-4" /> Exporter CV
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex no-print">
                            {tabs.map((t) => (
                                <button key={t.key} onClick={() => setActiveTab(t.key)}
                                    className={`flex-1 py-3.5 text-xs font-bold flex flex-col md:flex-row items-center justify-center gap-1.5 border-b-[3px] transition-colors ${activeTab === t.key ? 'border-blue-600 text-blue-600 bg-blue-50/40' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}>
                                    <t.icon className={`w-4 h-4 ${activeTab === t.key ? 'text-blue-600' : 'text-gray-400'}`} />
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        {/* ── Tab content ────────────────────────────────────── */}
                        <div className="flex flex-col gap-5">

                            {/* À PROPOS */}
                            {activeTab === 'A_PROPOS' && (
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                                                <User className="w-4 h-4" />
                                            </div>
                                            <h2 className="text-lg font-bold text-gray-900">À propos</h2>
                                        </div>
                                        {isOwnProfile && (
                                            <button onClick={() => { setBioInput(profileUser?.profil?.biographie || ''); setBioModalOpen(true); }}
                                                className="px-3 py-1.5 border border-blue-600 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-50 flex items-center gap-1.5">
                                                <Edit2 className="w-3.5 h-3.5" /> Modifier
                                            </button>
                                        )}
                                    </div>
                                    <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                                        <p className="text-[14px] text-gray-700 leading-relaxed whitespace-pre-wrap">
                                            {profileUser?.profil?.biographie || "Cet enseignant n'a pas encore ajouté de biographie."}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* COMPÉTENCES */}
                            {activeTab === 'COMP' && (
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                                                <Code2 className="w-4 h-4" />
                                            </div>
                                            <h2 className="text-lg font-bold text-[#0a66c2]">Compétences</h2>
                                        </div>
                                        {isOwnProfile && (
                                            <button onClick={() => { setEditingSkillId(null); setSkillInput({ intitule: '', niveau: 'INTERMEDIAIRE' }); setSkillModalOpen(true); }}
                                                className="px-3 py-1.5 border border-blue-600 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-50 flex items-center gap-1.5">
                                                <Plus className="w-3.5 h-3.5" /> Ajouter
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex flex-col gap-3 mt-1">
                                        {skillBars.length > 0 ? skillBars.map((comp) => (
                                            <div key={comp.idCompetence} className="flex items-center gap-4 group">
                                                <div className="w-36 text-[13px] font-semibold text-gray-800 truncate">{comp.intitule}</div>
                                                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                    <div className="h-full bg-blue-600 rounded-full transition-all duration-500" style={{ width: `${comp.pct}%` }} />
                                                </div>
                                                <div className="w-24 text-right text-[11px] font-semibold text-gray-400 capitalize">
                                                    {comp.niveau ? comp.niveau.toLowerCase() : '-'}
                                                </div>
                                                {isOwnProfile && (
                                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                                                        <button onClick={() => { setEditingSkillId(comp.idCompetence); setSkillInput({ intitule: comp.intitule, niveau: comp.niveau }); setSkillModalOpen(true); }}
                                                            className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors">
                                                            <Edit2 className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button onClick={() => handleDeleteSkill(comp.idCompetence)}
                                                            className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors">
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        )) : (
                                            <p className="text-sm text-gray-500 py-2">Aucune compétence ajoutée.</p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* COURS */}
                            {activeTab === 'COURS' && (
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                                                <BookOpen className="w-4 h-4" />
                                            </div>
                                            <h2 className="text-lg font-bold text-[#0a66c2]">Cours publiés</h2>
                                            <span className="text-sm text-gray-400 font-normal">({cours.length})</span>
                                        </div>
                                        {isOwnProfile && (
                                            <button onClick={() => { setEditingCoursId(null); setCoursInput({ titre: '', description: '', module: '', fichier: null }); setCoursModalOpen(true); }}
                                                className="px-3 py-1.5 border border-blue-600 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-50 flex items-center gap-1.5">
                                                <Plus className="w-3.5 h-3.5" /> Nouveau cours
                                            </button>
                                        )}
                                    </div>
                                    {cours.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {cours.map((c) => (
                                                <CoursCard key={c.idCours} c={c} isOwn={isOwnProfile} onEdit={openEditCours} onDelete={handleDeleteCours} />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-10 text-gray-400">
                                            <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                            <p className="text-sm">Aucun cours publié.</p>
                                            {isOwnProfile && (
                                                <button onClick={() => setCoursModalOpen(true)}
                                                    className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">
                                                    Publier mon premier cours
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ANNONCES */}
                            {activeTab === 'ANNONCES' && (
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
                                                <Megaphone className="w-4 h-4" />
                                            </div>
                                            <h2 className="text-lg font-bold text-[#0a66c2]">Annonces</h2>
                                            <span className="text-sm text-gray-400 font-normal">({annonces.length})</span>
                                        </div>
                                        {isOwnProfile && (
                                            <button onClick={() => { setEditingAnnonceId(null); setAnnonceInput({ titre: '', contenu: '', type: 'GENERAL' }); setAnnonceModalOpen(true); }}
                                                className="px-3 py-1.5 border border-blue-600 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-50 flex items-center gap-1.5">
                                                <Plus className="w-3.5 h-3.5" /> Nouvelle annonce
                                            </button>
                                        )}
                                    </div>
                                    {annonces.length > 0 ? (
                                        <div className="flex flex-col gap-3">
                                            {annonces.map((a) => (
                                                <AnnonceCard key={a.idAnnonce} a={a} isOwn={isOwnProfile} onEdit={openEditAnnonce} onDelete={handleDeleteAnnonce} />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-10 text-gray-400">
                                            <Megaphone className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                            <p className="text-sm">Aucune annonce publiée.</p>
                                            {isOwnProfile && (
                                                <button onClick={() => setAnnonceModalOpen(true)}
                                                    className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">
                                                    Créer ma première annonce
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ── PUBLICATIONS (FIX 1 : parsing correct du contenu) ── */}
                            {activeTab === 'PUBLI' && (
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                                                <Layers className="w-4 h-4" />
                                            </div>
                                            <h2 className="text-lg font-bold text-[#0a66c2]">Publications</h2>
                                        </div>
                                        {isOwnProfile && (
                                            <button onClick={() => { setEditingPublicationId(null); setPublicationInput({ contenu: '', type: 'POST', fichierUrl: '' }); setPublicationModalOpen(true); }}
                                                className="px-3 py-1.5 border border-blue-600 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-50 flex items-center gap-1.5">
                                                <Plus className="w-3.5 h-3.5" /> Publier
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-5 mt-1">
                                        {publications.length > 0 ? publications.map((p) => {
                                            // FIX 1 : utilise le bon parser
                                            const { text, fileUrl, fileType, fileName, linkUrl } = parsePublicationContent(p.contenu || '');
                                            const isImage = fileType === 'IMAGE' || (fileUrl && /\.(jpg|jpeg|png|gif|webp)$/i.test(fileUrl));

                                            return (
                                                <div key={p.idPublication} className="flex gap-4 pb-5 border-b border-gray-100 last:border-b-0 last:pb-0">
                                                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                                                        {(profileUser.prenom || '').charAt(0)}{(profileUser.nom || '').charAt(0)}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        {/* En-tête */}
                                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                            <span className="font-bold text-[13px] text-gray-900">{profileUser.prenom} {profileUser.nom}</span>
                                                            {p.datePublication && (
                                                                <span className="text-[11px] text-gray-400">· {new Date(p.datePublication).toLocaleDateString('fr-FR')}</span>
                                                            )}
                                                            {p.type && (
                                                                <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-semibold">{p.type}</span>
                                                            )}
                                                        </div>

                                                        {/* Texte principal */}
                                                        {text && (
                                                            <p className="text-[13px] text-gray-700 leading-relaxed whitespace-pre-wrap break-words">{text}</p>
                                                        )}

                                                        {/* Lien externe / YouTube */}
                                                        {linkUrl && (
                                                            <a href={linkUrl} target="_blank" rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1.5 text-sm text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg font-semibold hover:bg-blue-100 mt-2">
                                                                <ExternalLink className="w-3.5 h-3.5" /> Voir le lien
                                                            </a>
                                                        )}

                                                        {/* Fichier joint : image OU document */}
                                                        {fileUrl && (
                                                            <div className="mt-2">
                                                                {isImage ? (
                                                                    <img
                                                                        src={resolveMediaUrl(fileUrl)}
                                                                        alt={fileName || 'Image jointe'}
                                                                        className="max-w-full rounded-xl border border-gray-200 object-cover"
                                                                        style={{ maxHeight: '320px' }}
                                                                    />
                                                                ) : (
                                                                    <a href={resolveMediaUrl(fileUrl)} target="_blank" rel="noopener noreferrer"
                                                                        className="inline-flex items-center gap-2 text-sm text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg font-semibold hover:bg-blue-100">
                                                                        <Download className="w-3.5 h-3.5" /> {fileName || 'Voir le fichier joint'}
                                                                    </a>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* Footer */}
                                                        <div className="flex items-center gap-3 mt-2 text-[12px] text-gray-500">
                                                            <span>👍 {p.nbLikes || 0}</span>
                                                            {isOwnProfile && (
                                                                <>
                                                                    {/* FIX 2 : pré-remplit correctement le formulaire */}
                                                                    <button
                                                                        onClick={() => {
                                                                            const parsed = parsePublicationContent(p.contenu || '');
                                                                            setEditingPublicationId(p.idPublication);
                                                                            setPublicationInput({
                                                                                contenu: parsed.text,
                                                                                type: p.type || 'POST',
                                                                                fichierUrl: parsed.fileUrl || '',
                                                                            });
                                                                            setPublicationModalOpen(true);
                                                                        }}
                                                                        className="hover:text-blue-600 flex items-center gap-1 ml-auto">
                                                                        <Edit2 className="w-3 h-3" /> Modifier
                                                                    </button>
                                                                    <button onClick={() => handleDeletePublication(p.idPublication)}
                                                                        className="hover:text-red-500 flex items-center gap-1">
                                                                        <Trash2 className="w-3 h-3" /> Supprimer
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        }) : (
                                            <p className="text-sm text-gray-500 py-2">Aucune publication.</p>
                                        )}
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            </div>

            {/* ── MODAL : Bio ─────────────────────────────────────────────────── */}
            {isBioModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl w-full max-w-lg p-6 shadow-lg">
                        <h3 className="text-xl font-bold mb-4 text-gray-800">Modifier la présentation</h3>
                        <textarea className="w-full border border-gray-300 rounded-lg p-3 text-sm h-32 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Écris ta biographie..." value={bioInput} onChange={(e) => setBioInput(e.target.value)} />
                        <div className="flex justify-end gap-3 mt-4">
                            <button onClick={() => setBioModalOpen(false)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 text-sm font-semibold">Annuler</button>
                            <button onClick={handleUpdateBio} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-semibold">Enregistrer</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── MODAL : Modifier profil ──────────────────────────────────────── */}
            {isProfileModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto shadow-lg">
                        <h3 className="text-xl font-bold mb-4 text-gray-800">Modifier le profil</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {[
                                { label: 'Département', key: 'departement' },
                                { label: 'Spécialité', key: 'specialite' },
                                { label: 'Laboratoire', key: 'laboratoire' },
                            ].map(({ label, key }) => (
                                <div key={key}>
                                    <label className="text-xs font-semibold text-gray-500 mb-1 block">{label}</label>
                                    <input className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder={label} value={profileInput[key]}
                                        onChange={(e) => setProfileInput({ ...profileInput, [key]: e.target.value })} />
                                </div>
                            ))}
                            <div>
                                <label className="text-xs font-semibold text-gray-500 mb-1 block">Photo URL</label>
                                <input className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="URL de la photo" value={profileInput.photoProfil}
                                    onChange={(e) => setProfileInput({ ...profileInput, photoProfil: e.target.value })} />
                            </div>
                        </div>
                        <div className="mt-3">
                            <label className="text-xs font-semibold text-gray-500 block mb-1">Ou uploader une photo de profil</label>
                            <input type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" className="block w-full text-sm"
                                onChange={(e) => handleUploadProfilePhoto(e.target.files?.[0])} />
                            {profileInput.photoProfil && (
                                <img src={resolveMediaUrl(profileInput.photoProfil)} alt="Aperçu" className="mt-3 w-16 h-16 rounded-full object-cover border" />
                            )}
                        </div>
                        <div className="mt-3">
                            <label className="text-xs font-semibold text-gray-500 block mb-1">Biographie</label>
                            <textarea className="w-full border border-gray-300 rounded-lg p-3 text-sm h-28 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Biographie / présentation" value={profileInput.bio}
                                onChange={(e) => setProfileInput({ ...profileInput, bio: e.target.value })} />
                        </div>
                        <div className="flex justify-end gap-3 mt-4">
                            <button onClick={() => setProfileModalOpen(false)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 text-sm font-semibold">Annuler</button>
                            <button onClick={handleUpdateProfile} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-semibold">Enregistrer</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── MODAL : Compétence ───────────────────────────────────────────── */}
            {isSkillModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl w-full max-w-lg p-6 shadow-lg">
                        <h3 className="text-xl font-bold mb-4 text-gray-800">{editingSkillId ? 'Modifier la compétence' : 'Ajouter une compétence'}</h3>
                        <input className="w-full border border-gray-300 rounded-lg p-3 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Nom (ex: Java, React, Machine Learning...)" value={skillInput.intitule}
                            onChange={(e) => setSkillInput({ ...skillInput, intitule: e.target.value })} />
                        <select className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={skillInput.niveau} onChange={(e) => setSkillInput({ ...skillInput, niveau: e.target.value })}>
                            <option value="DEBUTANT">Débutant</option>
                            <option value="INTERMEDIAIRE">Intermédiaire</option>
                            <option value="AVANCE">Avancé</option>
                            <option value="EXPERT">Expert</option>
                        </select>
                        <div className="flex justify-end gap-3 mt-4">
                            <button onClick={() => { setSkillModalOpen(false); setEditingSkillId(null); setSkillInput({ intitule: '', niveau: 'INTERMEDIAIRE' }); }}
                                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 text-sm font-semibold">Annuler</button>
                            <button onClick={handleAddSkill} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-semibold">
                                {editingSkillId ? 'Enregistrer' : 'Ajouter'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── MODAL : Cours ────────────────────────────────────────────────── */}
            {isCoursModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-blue-600" />
                                {editingCoursId ? 'Modifier le cours' : 'Publier un cours'}
                            </h3>
                            <button onClick={() => { setCoursModalOpen(false); setEditingCoursId(null); setCoursInput({ titre: '', description: '', module: '', fichier: null }); }}
                                className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="px-6 py-5 space-y-4">
                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Titre *</label>
                                <input className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                                    placeholder="Ex : Introduction à l'algèbre linéaire" value={coursInput.titre}
                                    onChange={(e) => setCoursInput({ ...coursInput, titre: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Module *</label>
                                <input className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                                    placeholder="Ex : Mathématiques, BDD, IA..." value={coursInput.module}
                                    onChange={(e) => setCoursInput({ ...coursInput, module: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Description</label>
                                <textarea rows={3} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 resize-none"
                                    placeholder="Décrivez le contenu de ce cours..." value={coursInput.description}
                                    onChange={(e) => setCoursInput({ ...coursInput, description: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
                                    Fichier {!editingCoursId && '*'} (PDF, Word, PowerPoint)
                                </label>
                                <input type="file" ref={coursFileRef} accept=".pdf,.doc,.docx,.ppt,.pptx"
                                    className="hidden"
                                    onChange={(e) => setCoursInput({ ...coursInput, fichier: e.target.files[0] })} />
                                <button type="button" onClick={() => coursFileRef.current.click()}
                                    className="w-full border-2 border-dashed border-gray-300 rounded-xl py-5 hover:border-blue-400 hover:bg-blue-50 transition-all group">
                                    {coursInput.fichier instanceof File ? (
                                        <div className="flex flex-col items-center gap-1">
                                            <FileText className="w-6 h-6 text-blue-500" />
                                            <p className="text-sm font-medium text-blue-600">{coursInput.fichier.name}</p>
                                            <p className="text-xs text-gray-400">Cliquer pour changer</p>
                                        </div>
                                    ) : coursInput.fichier ? (
                                        <div className="flex flex-col items-center gap-1">
                                            <FileText className="w-6 h-6 text-gray-400" />
                                            <p className="text-sm text-gray-500">{coursInput.fichier}</p>
                                            <p className="text-xs text-gray-400">Cliquer pour remplacer</p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-1">
                                            <Upload className="w-6 h-6 text-gray-400 group-hover:text-blue-400" />
                                            <p className="text-sm text-gray-500 group-hover:text-blue-500 font-medium">Cliquer pour parcourir</p>
                                        </div>
                                    )}
                                </button>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
                            <button onClick={() => { setCoursModalOpen(false); setEditingCoursId(null); setCoursInput({ titre: '', description: '', module: '', fichier: null }); }}
                                className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-100">Annuler</button>
                            <button onClick={handleSaveCours}
                                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
                                {editingCoursId ? 'Mettre à jour' : 'Publier'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── MODAL : Annonce ──────────────────────────────────────────────── */}
            {isAnnonceModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <Megaphone className="w-5 h-5 text-amber-500" />
                                {editingAnnonceId ? "Modifier l'annonce" : 'Créer une annonce'}
                            </h3>
                            <button onClick={() => { setAnnonceModalOpen(false); setEditingAnnonceId(null); setAnnonceInput({ titre: '', contenu: '', type: 'GENERAL' }); }}
                                className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="px-6 py-5 space-y-4">
                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Titre *</label>
                                <input className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                                    placeholder="Titre de l'annonce" value={annonceInput.titre}
                                    onChange={(e) => setAnnonceInput({ ...annonceInput, titre: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Type</label>
                                <select className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                                    value={annonceInput.type} onChange={(e) => setAnnonceInput({ ...annonceInput, type: e.target.value })}>
                                    <option value="GENERAL">Général</option>
                                    <option value="PFE">PFE</option>
                                    <option value="STAGE">Stage</option>
                                    <option value="EXAMEN">Examen</option>
                                    <option value="EVENEMENT">Événement</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Contenu</label>
                                <textarea rows={4} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 resize-none"
                                    placeholder="Contenu de l'annonce..." value={annonceInput.contenu}
                                    onChange={(e) => setAnnonceInput({ ...annonceInput, contenu: e.target.value })} />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
                            <button onClick={() => { setAnnonceModalOpen(false); setEditingAnnonceId(null); setAnnonceInput({ titre: '', contenu: '', type: 'GENERAL' }); }}
                                className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-100">Annuler</button>
                            <button onClick={handleSaveAnnonce}
                                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
                                {editingAnnonceId ? 'Enregistrer' : 'Publier'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── MODAL : Publication ──────────────────────────────────────────── */}
            {isPublicationModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-lg p-6 shadow-lg">
                        <h3 className="text-xl font-bold mb-4 text-gray-800">
                            {editingPublicationId ? 'Modifier la publication' : 'Créer une publication'}
                        </h3>
                        <textarea className="w-full border border-gray-300 rounded-lg p-3 text-sm h-28 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
                            placeholder="Que souhaitez-vous partager ?" value={publicationInput.contenu}
                            onChange={(e) => setPublicationInput({ ...publicationInput, contenu: e.target.value })} />
                        <div className="mb-3">
                            <label className="text-xs font-semibold text-gray-500 block mb-1">Joindre une image ou un fichier (optionnel)</label>
                            <input type="file" className="text-sm w-full mt-1" onChange={async (e) => {
                                const url = await handleUploadMedia(e.target.files?.[0]);
                                if (url) setPublicationInput({ ...publicationInput, fichierUrl: url });
                            }} />
                            {publicationInput.fichierUrl && (
                                <span className="text-[10px] text-green-600 font-bold block mt-1 break-all">✓ {publicationInput.fichierUrl}</span>
                            )}
                        </div>
                        <div className="flex justify-end gap-3 mt-4">
                            <button onClick={() => { setPublicationModalOpen(false); setEditingPublicationId(null); setPublicationInput({ contenu: '', type: 'POST', fichierUrl: '' }); }}
                                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 text-sm font-semibold">Annuler</button>
                            <button onClick={handleSavePublication}
                                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-semibold">
                                {editingPublicationId ? 'Enregistrer' : 'Publier'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfileEnseignant;
