import React, { useEffect, useState, useMemo, useRef } from 'react';
import Navbar from '../components/Navbar';
import SidebarEnseignant from '../components/SidebarEnseignant';
import api, { resolveMediaUrl } from '../api';

/* ─── icons ─── */
import {
    Megaphone, Edit2, Trash2, Plus, Search,
    MessageCircle, Bookmark, X, ImageIcon, ChevronDown,
    MoreHorizontal, Globe
} from 'lucide-react';

/* ─────────────── constants ─────────────── */
const REACTIONS = [
    { type: 'LIKE',          emoji: '👍', label: "J'aime",       color: '#0a66c2' },
    { type: 'LOVE',          emoji: '❤️', label: 'Love',         color: '#df704d' },
    { type: 'BRAVO',         emoji: '👏', label: 'Bravo',        color: '#f5a623' },
    { type: 'FELICITATION',  emoji: '🎉', label: 'Félicitations', color: '#44712e' },
];

const TYPE_META = {
    EXAMEN:    { label: 'Examen',    bg: '#fef2f2', color: '#dc2626' },
    STAGE:     { label: 'Stage',     bg: '#eff6ff', color: '#2563eb' },
    EVENEMENT: { label: 'Événement', bg: '#f5f3ff', color: '#7c3aed' },
    PFE:       { label: 'PFE',       bg: '#f0fdf4', color: '#16a34a' },
    GENERAL:   { label: 'Général',   bg: '#f8fafc', color: '#475569' },
};

const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `http://localhost:8083/uploads/${path.replace('/uploads/', '')}`;
};

const getUserPhoto = (u) => {
    if (!u) return '';
    const photoPath = u.photoProfil || u.profil?.photo || u.photo;
    return resolveMediaUrl(photoPath);
};

function UserAvatar({ user, size = 'md' }) {
    const photo = getUserPhoto(user);
    const sz = size === 'sm' ? 'w-8 h-8 text-[10px]' : 'w-12 h-12 text-sm';
    const initials = `${(user?.prenom || '?').charAt(0)}${(user?.nom || '').charAt(0)}`.toUpperCase();

    if (photo) {
        return (
            <img
                src={photo}
                alt=""
                className={`${sz} rounded-full object-cover ring-2 ring-slate-100 flex-shrink-0`}
                onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                }}
            />
        );
    }

    return (
        <div className={`${sz} rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white flex items-center justify-center font-bold ring-2 ring-slate-100 flex-shrink-0`}>
            {initials}
        </div>
    );
}

const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

/* ─────────────── sub-components ─────────────── */

function ReactionBubble({ annonceId, onReact }) {
    const [open, setOpen] = useState(false);
    const timerRef = useRef();

    const enter = () => { clearTimeout(timerRef.current); setOpen(true); };
    const leave = () => { timerRef.current = setTimeout(() => setOpen(false), 300); };

    return (
        <div className="relative" onMouseEnter={enter} onMouseLeave={leave}>
            <button
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-600 font-medium text-sm"
                onClick={() => onReact(annonceId, 'LIKE')}
            >
                👍 <span>J'aime</span>
            </button>

            {open && (
                <div
                    className="absolute bottom-12 left-0 bg-white shadow-2xl border border-slate-100 rounded-full px-3 py-2 flex items-center gap-1 z-50"
                    style={{ animation: 'popIn .15s ease' }}
                    onMouseEnter={enter}
                    onMouseLeave={leave}
                >
                    {REACTIONS.map(r => (
                        <button
                            key={r.type}
                            title={r.label}
                            onClick={() => { onReact(annonceId, r.type); setOpen(false); }}
                            className="text-2xl hover:scale-150 transition-transform duration-150 px-1"
                        >
                            {r.emoji}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

function AnnonceCard({ a, currentUser, onEdit, onDelete, onReact }) {
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [localComments, setLocalComments] = useState(a.commentaires || []);
    const [saved, setSaved] = useState(false);
    const currentUserId = currentUser?.id || currentUser?.idUtilisateur;
    const isOwner = (a.enseignant?.idUtilisateur || a.enseignant?.id) === currentUserId;
    const meta = TYPE_META[a.type] || TYPE_META.GENERAL;

    const submitComment = async () => {
        if (!commentText.trim()) return;
        const isUserEnseignant = currentUser?.typeUtilisateur === 'ENSEIGNANT' || currentUser?.role === 'ROLE_ENSEIGNANT';
        const isUserEtudiant = currentUser?.typeUtilisateur === 'ETUDIANT' || currentUser?.role === 'ROLE_ETUDIANT';
        const userId = currentUser?.id || currentUser?.idUtilisateur;

        try {
            await api.post('/commentaires', {
                contenu: commentText,
                annonce: { idAnnonce: a.idAnnonce },
                enseignant: isUserEnseignant ? { idUtilisateur: userId } : null,
                etudiant: isUserEtudiant ? { idUtilisateur: userId } : null,
            });
            setLocalComments(prev => [...prev, {
                idCommentaire: Date.now(),
                contenu: commentText,
                enseignant: isUserEnseignant ? currentUser : null,
                etudiant: isUserEtudiant ? currentUser : null,
            }]);
            setCommentText('');
        } catch (err) { console.error(err); }
    };

    // aggregate reactions
    const reactionCounts = useMemo(() => {
        const counts = {};
        (a.reactions || []).forEach(r => { counts[r.type] = (counts[r.type] || 0) + 1; });
        return counts;
    }, [a.reactions]);

    const topReactions = Object.entries(reactionCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([type]) => REACTIONS.find(r => r.type === type)?.emoji)
        .filter(Boolean);

    return (
        <article className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-4 shadow-sm hover:shadow-md transition-shadow">

            {/* ── header ── */}
            <div className="flex items-start justify-between px-5 pt-5 pb-3">
                <div className="flex gap-3">
                    <UserAvatar user={a.enseignant} size="md" />
                    <div>
                        <p className="font-semibold text-slate-800 leading-tight">
                            {a.enseignant?.prenom} {a.enseignant?.nom}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                            {a.enseignant?.specialite || 'Enseignant'} · {a.enseignant?.departement || ''}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1">
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Globe size={11} /> {fmtDate(a.datePublication)}
              </span>
                            <span
                                className="text-xs px-2 py-0.5 rounded-full font-medium"
                                style={{ background: meta.bg, color: meta.color }}
                            >
                {meta.label}
              </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    {isOwner && (
                        <>
                            <button
                                onClick={() => onEdit(a)}
                                className="p-2 rounded-full hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors"
                            >
                                <Edit2 size={16} />
                            </button>
                            <button
                                onClick={() => onDelete(a.idAnnonce)}
                                className="p-2 rounded-full hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                            >
                                <Trash2 size={16} />
                            </button>
                        </>
                    )}
                    <button className="p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors">
                        <MoreHorizontal size={16} />
                    </button>
                </div>
            </div>

            {/* ── body ── */}
            <div className="px-5 pb-4">
                <h2 className="text-lg font-bold text-slate-900 mb-2">{a.titre}</h2>
                <p className="text-slate-600 text-sm leading-7 whitespace-pre-line">{a.contenu}</p>
            </div>

            {/* ── image ── */}
            {a.imageUrl && (
                <div className="mx-4 mb-4 rounded-xl overflow-hidden border border-slate-100">
                    <img
                        src={getImageUrl(a.imageUrl)}
                        alt=""
                        className="w-full max-h-[420px] object-cover"
                    />
                </div>
            )}

            {/* ── stats bar ── */}
            {(a.reactions?.length > 0 || localComments.length > 0) && (
                <div className="px-5 py-2 flex justify-between text-xs text-slate-400 border-t border-slate-100">
          <span className="flex items-center gap-1">
            {topReactions.length > 0 && <span>{topReactions.join('')}</span>}
              {a.reactions?.length > 0 && <span>{a.reactions.length} réaction{a.reactions.length > 1 ? 's' : ''}</span>}
          </span>
                    {localComments.length > 0 && (
                        <button
                            onClick={() => setShowComments(v => !v)}
                            className="hover:underline hover:text-slate-600"
                        >
                            {localComments.length} commentaire{localComments.length > 1 ? 's' : ''}
                        </button>
                    )}
                </div>
            )}

            {/* ── action bar ── */}
            <div className="border-t border-slate-100 px-3 py-1 flex items-center justify-around">
                <ReactionBubble annonceId={a.idAnnonce} onReact={onReact} />

                <button
                    onClick={() => setShowComments(v => !v)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-600 font-medium text-sm"
                >
                    <MessageCircle size={16} /> Commenter
                </button>

                <button
                    onClick={() => setSaved(v => !v)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors font-medium text-sm ${saved ? 'text-blue-600' : 'text-slate-600'}`}
                >
                    <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} /> Enregistrer
                </button>
            </div>

            {/* ── comments ── */}
            {showComments && (
                <div className="bg-slate-50 border-t border-slate-100 px-5 py-4">
                    {localComments.map(c => {
                        const author = c.enseignant || c.etudiant || c.administrateur;
                        return (
                            <div key={c.idCommentaire} className="flex gap-3 mb-3">
                                <UserAvatar user={author} size="sm" />
                                <div className="bg-white rounded-xl px-4 py-2.5 shadow-sm border border-slate-100 flex-1">
                                    <p className="text-xs font-semibold text-slate-700">
                                        {author ? `${author.prenom || ''} ${author.nom || ''}`.trim() || 'Utilisateur' : 'Utilisateur'}
                                    </p>
                                    <p className="text-sm text-slate-600 mt-0.5">{c.contenu}</p>
                                </div>
                            </div>
                        );
                    })}

                    <div className="flex gap-2 mt-3">
                        <UserAvatar user={currentUser} size="sm" />
                        <div className="flex-1 flex gap-2">
                            <input
                                type="text"
                                placeholder="Ajouter un commentaire…"
                                className="flex-1 bg-white border border-slate-200 rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition"
                                value={commentText}
                                onChange={e => setCommentText(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && submitComment()}
                            />
                            <button
                                onClick={submitComment}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-full text-sm font-medium transition-colors"
                            >
                                Publier
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </article>
    );
}

/* ─────────────── modal ─────────────── */
function AnnonceModal({ editingId, form, setForm, onSave, onClose }) {
    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState(form.imageUrl ? getImageUrl(form.imageUrl) : null);
    const [saving, setSaving] = useState(false);
    const fileRef = useRef();

    const handleFile = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setImageFile(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async () => {
        setSaving(true);
        await onSave(form, imageFile);
        setSaving(false);
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div
                className="bg-white rounded-2xl w-full max-w-lg shadow-2xl"
                style={{ animation: 'slideUp .2s ease' }}
            >
                {/* header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800">
                        {editingId ? 'Modifier l\'annonce' : 'Nouvelle annonce'}
                    </h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 text-slate-500">
                        <X size={20} />
                    </button>
                </div>

                {/* body */}
                <div className="px-6 py-5 space-y-4">
                    <input
                        type="text"
                        placeholder="Titre de l'annonce"
                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition"
                        value={form.titre}
                        onChange={e => setForm({ ...form, titre: e.target.value })}
                    />

                    <div className="relative">
                        <select
                            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none appearance-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition bg-white"
                            value={form.type}
                            onChange={e => setForm({ ...form, type: e.target.value })}
                        >
                            {Object.entries(TYPE_META).map(([k, v]) => (
                                <option key={k} value={k}>{v.label}</option>
                            ))}
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>

                    <textarea
                        rows={5}
                        placeholder="Que souhaitez-vous partager ?"
                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none resize-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition"
                        value={form.contenu}
                        onChange={e => setForm({ ...form, contenu: e.target.value })}
                    />

                    {/* image picker */}
                    <div>
                        <button
                            type="button"
                            onClick={() => fileRef.current.click()}
                            className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors"
                        >
                            <ImageIcon size={18} /> Ajouter une image
                        </button>
                        <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
                        {preview && (
                            <div className="relative mt-3">
                                <img src={preview} alt="" className="w-full rounded-xl max-h-[200px] object-cover" />
                                <button
                                    onClick={() => { setPreview(null); setImageFile(null); setForm(f => ({ ...f, imageUrl: null })); }}
                                    className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* footer */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100">
                    <button
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
                    >
                        Annuler
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={saving || !form.titre.trim() || !form.contenu.trim()}
                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-semibold transition-colors flex items-center gap-2"
                    >
                        {saving ? (
                            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        ) : null}
                        {editingId ? 'Mettre à jour' : 'Publier'}
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ─────────────── main page ─────────────── */
export default function AnnoncesPage() {
    const [annonces, setAnnonces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isModalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ titre: '', contenu: '', type: 'GENERAL', imageUrl: null });

    const currentUser = useMemo(() => {
        try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
    }, []);

    const isEnseignant = currentUser?.typeUtilisateur === 'ENSEIGNANT' || currentUser?.role === 'ROLE_ENSEIGNANT';

    /* fetch */
    const fetchAnnonces = async () => {
        try {
            const res = await api.get('/annonces');
            const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
            setAnnonces(data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchAnnonces(); }, []);

    /* filter and sort */
    const filtered = useMemo(() => {
        const list = annonces.filter(a =>
            (a.titre || '').toLowerCase().includes(search.toLowerCase()) ||
            (a.contenu || '').toLowerCase().includes(search.toLowerCase())
        );
        return list.sort((a, b) => {
            const dateA = a.datePublication ? new Date(a.datePublication).getTime() : 0;
            const dateB = b.datePublication ? new Date(b.datePublication).getTime() : 0;
            if (dateA !== dateB) return dateB - dateA;
            return b.idAnnonce - a.idAnnonce;
        });
    }, [annonces, search]);

    /* upload image */
    const uploadImage = async (file) => {
        if (!file) return null;
        const fd = new FormData();
        fd.append('file', file);
        const res = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        return res.data.url;
    };

    /* save */
    const handleSave = async (formData, imageFile) => {
        try {
            let imageUrl = formData.imageUrl;
            if (imageFile) imageUrl = await uploadImage(imageFile);

            const payload = {
                titre: formData.titre,
                contenu: formData.contenu,
                type: formData.type,
                imageUrl,
                datePublication: new Date().toISOString(),
                enseignant: { idUtilisateur: currentUser.id || currentUser.idUtilisateur },
            };

            if (editingId) await api.put(`/annonces/${editingId}`, payload);
            else await api.post('/annonces', payload);

            resetModal();
            fetchAnnonces();
        } catch (err) { console.error(err); }
    };

    /* delete */
    const handleDelete = async (id) => {
        if (!window.confirm('Supprimer cette annonce ?')) return;
        try { await api.delete(`/annonces/${id}`); fetchAnnonces(); }
        catch (err) { console.error(err); }
    };

    /* edit */
    const openEdit = (a) => {
        setEditingId(a.idAnnonce);
        setForm({ titre: a.titre, contenu: a.contenu, type: a.type, imageUrl: a.imageUrl });
        setModalOpen(true);
    };

    /* reset */
    const resetModal = () => {
        setEditingId(null);
        setForm({ titre: '', contenu: '', type: 'GENERAL', imageUrl: null });
        setModalOpen(false);
    };

    /* react */
    const handleReact = async (annonceId, type) => {
        try {
            await api.post('/reactions', {
                annonceId: annonceId,
                userId: currentUser.id || currentUser.idUtilisateur,
                type: type
            });
            fetchAnnonces();
        } catch (err) { console.error(err); }
    };

    return (
        <>
            <style>{`
        @keyframes popIn {
          from { opacity: 0; transform: scale(.8) translateY(6px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

            <div className="bg-slate-100 min-h-screen">
                <Navbar />

                <div className="max-w-6xl mx-auto flex gap-6 px-4 pt-6 pb-12">

                    {/* sidebar */}
                    <div className="w-[260px] shrink-0 hidden lg:block">
                        <SidebarEnseignant currentUser={currentUser} />
                    </div>

                    {/* main */}
                    <div className="flex-1 min-w-0">

                        {/* top bar */}
                        <div className="flex items-center justify-between mb-5">
                            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                                <Megaphone className="text-blue-600" size={24} /> Annonces
                            </h1>
                            {isEnseignant && (
                                <button
                                    onClick={() => setModalOpen(true)}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm font-medium text-sm transition-colors"
                                >
                                    <Plus size={17} /> Nouvelle annonce
                                </button>
                            )}
                        </div>

                        {/* search */}
                        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 mb-5 flex items-center gap-3 shadow-sm">
                            <Search size={17} className="text-slate-400 shrink-0" />
                            <input
                                type="text"
                                placeholder="Rechercher une annonce…"
                                className="w-full outline-none text-sm text-slate-700 placeholder-slate-400"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                            {search && (
                                <button onClick={() => setSearch('')} className="text-slate-400 hover:text-slate-600">
                                    <X size={16} />
                                </button>
                            )}
                        </div>

                        {/* list */}
                        {loading ? (
                            <div className="space-y-4">
                                {[1,2,3].map(i => (
                                    <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse">
                                        <div className="flex gap-3 mb-4">
                                            <div className="w-12 h-12 bg-slate-200 rounded-full" />
                                            <div className="flex-1 space-y-2">
                                                <div className="h-4 bg-slate-200 rounded w-1/3" />
                                                <div className="h-3 bg-slate-200 rounded w-1/4" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="h-5 bg-slate-200 rounded w-2/3" />
                                            <div className="h-3 bg-slate-200 rounded" />
                                            <div className="h-3 bg-slate-200 rounded w-5/6" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="text-center py-20 text-slate-400">
                                <Megaphone size={48} className="mx-auto mb-4 opacity-30" />
                                <p className="text-lg font-medium">Aucune annonce trouvée</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {filtered.map(a => (
                                    <AnnonceCard
                                        key={a.idAnnonce}
                                        a={a}
                                        currentUser={currentUser}
                                        onEdit={openEdit}
                                        onDelete={handleDelete}
                                        onReact={handleReact}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* modal */}
            {isModalOpen && (
                <AnnonceModal
                    editingId={editingId}
                    form={form}
                    setForm={setForm}
                    onSave={handleSave}
                    onClose={resetModal}
                />
            )}
        </>
    );
}
