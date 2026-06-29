import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";

import Navbar from "../components/Navbar";
import SidebarEnseignant from "../components/SidebarEnseignant";
import api from "../api";
import {
    BookOpen,
    Search,
    Calendar,
    FolderOpen,
    Eye,
    Download,
    Plus,
    Edit2,
    Trash2,
    X,
    Upload,
    FileText,
    Layers,
} from "lucide-react";

/* ───────── HELPERS ───────── */

const getFileMeta = (fichier) => {
    if (!fichier) return { icon: "📁", color: "bg-slate-100 text-slate-600", label: "Fichier", gradient: "from-slate-400 to-slate-600" };
    const ext = fichier.split(".").pop().toLowerCase();
    if (ext === "pdf")  return { icon: "📕", color: "bg-red-100 text-red-600",    label: "PDF",        gradient: "from-red-400 to-red-600" };
    if (["doc","docx"].includes(ext)) return { icon: "📘", color: "bg-blue-100 text-blue-600",   label: "Word",   gradient: "from-blue-400 to-blue-600" };
    if (["ppt","pptx"].includes(ext)) return { icon: "📙", color: "bg-orange-100 text-orange-600", label: "PowerPoint", gradient: "from-orange-400 to-orange-600" };
    return { icon: "📁", color: "bg-slate-100 text-slate-600", label: "Fichier", gradient: "from-slate-400 to-slate-600" };
};

const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "";

/* ───────── CARD ───────── */

function CourseCard({ c, onEdit, onDelete }) {
    const fileMeta = getFileMeta(c.fichier);

    return (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col">

            {/* colored top bar */}
            <div className={`h-2 w-full bg-gradient-to-r ${fileMeta.gradient}`} />

            {/* header */}
            <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${fileMeta.color}`}>
                            {fileMeta.icon} {fileMeta.label}
                        </span>
                        <span className="text-xs bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full font-semibold flex items-center gap-1">
                            <Layers size={11} />
                            {c.module}
                        </span>
                    </div>
                    <h2 className="text-base font-bold text-slate-800 leading-snug line-clamp-2">
                        {c.titre}
                    </h2>
                </div>

                {/* actions */}
                <div className="flex items-center gap-1 shrink-0">
                    <button
                        onClick={() => onEdit(c)}
                        title="Modifier"
                        className="p-2 rounded-xl hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors"
                    >
                        <Edit2 size={16} />
                    </button>
                    <button
                        onClick={() => onDelete(c.idCours)}
                        title="Supprimer"
                        className="p-2 rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            {/* description */}
            <div className="px-5 pb-3 flex-1">
                <p className="text-slate-500 text-sm leading-relaxed line-clamp-3">
                    {c.description || "Aucune description."}
                </p>
            </div>

            {/* date */}
            <div className="px-5 pb-4 flex items-center gap-1.5 text-xs text-slate-400">
                <Calendar size={13} />
                <span>Publié le {fmtDate(c.datePublication)}</span>
            </div>

            {/* footer */}
            <div className="border-t border-slate-100 px-4 py-3 flex items-center justify-between bg-slate-50">
                <a
                    href={`http://localhost:8083/uploads/${c.fichier}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-white border border-transparent hover:border-slate-200 text-slate-600 text-sm font-medium transition-all"
                >
                    <Eye size={15} />
                    Voir
                </a>
                <a
                    href={`http://localhost:8083/uploads/${c.fichier}`}
                    download
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl flex items-center gap-1.5 text-sm font-semibold transition-colors shadow-sm"
                >
                    <Download size={15} />
                    Télécharger
                </a>
            </div>
        </div>
    );
}

/* ───────── MODAL ───────── */

function CourseModal({ editingId, form, setForm, onSave, onClose }) {
    const [saving, setSaving] = useState(false);
    const fileRef = useRef();

    const handleSubmit = async () => {
        if (!form.titre.trim() || !form.module.trim()) {
            alert("Veuillez remplir le titre et le module.");
            return;
        }
        setSaving(true);
        await onSave();
        setSaving(false);
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">

                {/* header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <BookOpen size={20} className="text-blue-600" />
                        {editingId ? "Modifier le cours" : "Nouveau cours"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* body */}
                <div className="px-6 py-5 space-y-4">
                    <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                            Titre du cours *
                        </label>
                        <input
                            type="text"
                            placeholder="Ex : Introduction à l'algèbre linéaire"
                            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 transition"
                            value={form.titre}
                            onChange={(e) => setForm({ ...form, titre: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                            Module *
                        </label>
                        <input
                            type="text"
                            placeholder="Ex : Mathématiques, Informatique..."
                            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 transition"
                            value={form.module}
                            onChange={(e) => setForm({ ...form, module: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                            Description
                        </label>
                        <textarea
                            rows={4}
                            placeholder="Décrivez le contenu de ce cours..."
                            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 transition resize-none"
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                        />
                    </div>

                    {/* file upload */}
                    <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                            Fichier du cours {!editingId && "*"}
                        </label>
                        <input
                            type="file"
                            ref={fileRef}
                            accept=".pdf,.doc,.docx,.ppt,.pptx"
                            onChange={(e) => setForm({ ...form, fichier: e.target.files[0] })}
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={() => fileRef.current.click()}
                            className="w-full border-2 border-dashed border-slate-300 rounded-xl py-5 hover:border-blue-400 hover:bg-blue-50 transition-all group"
                        >
                            {form.fichier && form.fichier instanceof File ? (
                                <div className="flex flex-col items-center gap-1">
                                    <FileText size={26} className="text-blue-500" />
                                    <p className="text-sm font-medium text-blue-600">{form.fichier.name}</p>
                                    <p className="text-xs text-slate-400">Cliquer pour changer</p>
                                </div>
                            ) : form.fichier ? (
                                <div className="flex flex-col items-center gap-1">
                                    <FileText size={26} className="text-slate-400 group-hover:text-blue-400" />
                                    <p className="text-sm text-slate-500">{form.fichier}</p>
                                    <p className="text-xs text-slate-400">Cliquer pour remplacer</p>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-1">
                                    <Upload size={26} className="text-slate-400 group-hover:text-blue-400" />
                                    <p className="text-sm text-slate-500 group-hover:text-blue-500 font-medium">
                                        PDF, Word ou PowerPoint
                                    </p>
                                    <p className="text-xs text-slate-400">Cliquer pour parcourir</p>
                                </div>
                            )}
                        </button>
                    </div>
                </div>

                {/* footer */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
                    <button
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                        Annuler
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={saving}
                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors flex items-center gap-2"
                    >
                        {saving && (
                            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                            </svg>
                        )}
                        {editingId ? "Mettre à jour" : "Publier"}
                    </button>
                </div>

            </div>
        </div>
    );
}

/* ───────── PAGE ───────── */

export default function CoursesPage() {

    const [cours, setCours] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [isModalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ titre: "", description: "", module: "", fichier: null });

    const currentUser = useMemo(() => {
        try { return JSON.parse(localStorage.getItem("user")); }
        catch { return null; }
    }, []);

    const idEnseignant =
        currentUser?.idUtilisateur ||
        currentUser?.id ||
        localStorage.getItem("id");

    /* ── fetch ── */
    const fetchCours = async () => {
        try {
            const res = await api.get(`/cours/enseignant/${idEnseignant}`, {

            });
            setCours(res.data);
        } catch (err) {
            console.error("fetchCours error:", err.response?.data || err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCours(); }, []);

    /* ── save (create / update) ── */
    const handleSave = async () => {
        try {
            const data = new FormData();
            data.append("titre", form.titre);
            data.append("description", form.description);
            data.append("module", form.module);
            data.append("idEnseignant", idEnseignant);
            if (form.fichier instanceof File) {
                data.append("file", form.fichier);
            }

            if (editingId) {
                await api.put(`http://localhost:8083/api/cours/${editingId}`, data, {

                });
            } else {
                await api.post(
                    "http://localhost:8083/api/cours",
                    data,
                    {

                    }
                );
            }

            resetModal();
            fetchCours();
        } catch (err) {
            console.error(err);
        }
    };

    /* ── delete ── */
    const handleDelete = async (id) => {
        if (!window.confirm("Supprimer ce cours ?")) return;
        try {
            // Fixed: was /api/courss/ (double s) — now correct
            await api.delete(`http://localhost:8083/api/cours/${id}`, {

            });
            fetchCours();
        } catch (err) {
            console.error(err);
        }
    };

    /* ── open edit ── */
    const openEdit = (c) => {
        setEditingId(c.idCours);
        setForm({ titre: c.titre, description: c.description, module: c.module, fichier: c.fichier });
        setModalOpen(true);
    };

    /* ── reset modal ── */
    const resetModal = () => {
        setEditingId(null);
        setForm({ titre: "", description: "", module: "", fichier: null });
        setModalOpen(false);
    };

    const filteredCours = useMemo(() => {
        const list = cours.filter((c) =>
            c.titre?.toLowerCase().includes(search.toLowerCase()) ||
            c.module?.toLowerCase().includes(search.toLowerCase())
        );
        return list.sort((a, b) => {
            const dateA = a.datePublication ? new Date(a.datePublication).getTime() : 0;
            const dateB = b.datePublication ? new Date(b.datePublication).getTime() : 0;
            if (dateA !== dateB) return dateB - dateA;
            return b.idCours - a.idCours;
        });
    }, [cours, search]);

    return (
        <div className="bg-slate-100 min-h-screen">
            <Navbar />

            <div className="max-w-6xl mx-auto flex gap-6 px-4 pt-6 pb-12">

                {/* sidebar */}
                <div className="w-[260px] shrink-0 hidden lg:block">
                    <SidebarEnseignant currentUser={currentUser} />
                </div>

                {/* main content */}
                <div className="flex-1 min-w-0">

                    {/* header */}
                    <div className="flex items-center justify-between mb-5">
                        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                            <BookOpen className="text-blue-600" size={24} />
                            Mes cours
                            {!loading && (
                                <span className="text-sm font-normal text-slate-400 ml-1">
                                    ({filteredCours.length})
                                </span>
                            )}
                        </h1>

                        <button
                            onClick={() => setModalOpen(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm font-semibold text-sm transition-colors"
                        >
                            <Plus size={18} />
                            Nouveau cours
                        </button>
                    </div>

                    {/* search */}
                    <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 mb-5 flex items-center gap-3 shadow-sm">
                        <Search size={17} className="text-slate-400 shrink-0" />
                        <input
                            type="text"
                            placeholder="Rechercher par titre ou module…"
                            className="w-full outline-none text-sm text-slate-700 placeholder:text-slate-400"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        {search && (
                            <button onClick={() => setSearch("")} className="text-slate-400 hover:text-slate-600">
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    {/* grid */}
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="bg-white rounded-2xl border border-slate-200 h-52 animate-pulse" />
                            ))}
                        </div>
                    ) : filteredCours.length === 0 ? (
                        <div className="text-center py-24 text-slate-400">
                            <FolderOpen size={52} className="mx-auto mb-4 opacity-25" />
                            <p className="text-lg font-semibold">Aucun cours trouvé</p>
                            <p className="text-sm mt-1">
                                {search ? "Essayez un autre mot-clé." : "Cliquez sur « Nouveau cours » pour commencer."}
                            </p>
                        </div>
                    ) : (
                        /* 2 cards per row */
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {filteredCours.map((c) => (
                                <CourseCard
                                    key={c.idCours}
                                    c={c}
                                    onEdit={openEdit}
                                    onDelete={handleDelete}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* modal */}
            {isModalOpen && (
                <CourseModal
                    editingId={editingId}
                    form={form}
                    setForm={setForm}
                    onSave={handleSave}
                    onClose={resetModal}
                />
            )}
        </div>
    );
}
