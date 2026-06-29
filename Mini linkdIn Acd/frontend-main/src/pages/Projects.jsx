import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Braces, Brain, Database, GitBranch, MoreVertical, Network, Palette, Pencil, Plus, Search, Server, Trash2, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import api, { BACKEND_URL } from '../api';

const TECHNO_OPTIONS = [
  'React',
  'Node.js',
  'Spring Boot',
  'MySQL',
  'MongoDB',
  'Python',
  'TensorFlow',
  'Docker',
  'Kubernetes',
  'Git',
  'Tailwind',
  'TypeScript'
];

const CATEGORY_OPTIONS = [
  { value: 'WEB', label: 'Web' },
  { value: 'MOBILE', label: 'Mobile' },
  { value: 'IA', label: 'IA' },
  { value: 'RESEAU', label: 'Réseau' },
  { value: 'BASE_DE_DONNEES', label: 'Base de données' }
];

const emptyProject = {
  titre: '',
  description: '',
  statut: 'EN_COURS',
  categorie: 'WEB',
  mediaType: 'IMAGE',
  mediaUrl: '',
  dateFinPrevue: '',
  captures: {
    img1: '',
    img2: '',
    img3: '',
    img4: ''
  },
  technologies: [], // array
  partagerAuFeed: true,
  memberSearch: '',
  memberResults: [],
  members: [] // { idUtilisateur, nom, prenom, roleEquipe }
};

const getDefaultEndDate = () => {
  const d = new Date();
  d.setMonth(d.getMonth() + 3);
  return d.toISOString().slice(0, 10);
};

const CAPTURE_KEYS = ['img1', 'img2', 'img3', 'img4'];

const parseMemberRoles = (raw) => {
  const map = {};
  (raw || '')
    .split('||')
    .map((x) => x.trim())
    .filter(Boolean)
    .forEach((entry) => {
      const idx = entry.indexOf(':');
      if (idx <= 0) return;
      const id = entry.slice(0, idx).trim();
      const role = entry.slice(idx + 1).trim();
      if (id && role) map[id] = role;
    });
  return map;
};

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

const isImageUrl = (url = '') => {
  if (!url) return false;
  if (url.includes('unsplash.com')) return true;
  return /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(url.split('?')[0]);
};

const techVisualMap = {
  React: { icon: Braces, className: 'text-cyan-500 bg-cyan-50' },
  'Node.js': { icon: Server, className: 'text-green-600 bg-green-50' },
  'Spring Boot': { icon: Server, className: 'text-green-700 bg-green-50' },
  MySQL: { icon: Database, className: 'text-blue-700 bg-blue-50' },
  MongoDB: { icon: Database, className: 'text-emerald-700 bg-emerald-50' },
  Python: { icon: Braces, className: 'text-yellow-700 bg-yellow-50' },
  TensorFlow: { icon: Brain, className: 'text-orange-700 bg-orange-50' },
  Docker: { icon: Server, className: 'text-blue-600 bg-blue-50' },
  Kubernetes: { icon: Network, className: 'text-indigo-600 bg-indigo-50' },
  Git: { icon: GitBranch, className: 'text-rose-600 bg-rose-50' },
  Tailwind: { icon: Palette, className: 'text-sky-600 bg-sky-50' },
  TypeScript: { icon: Braces, className: 'text-blue-700 bg-blue-50' }
};

const memberPhoto = (m) => {
  if (m?.photo) return resolveMediaUrl(m.photo);
  if (m?.photoProfil) return resolveMediaUrl(m.photoProfil);
  if (m?.profil?.photo) return resolveMediaUrl(m.profil.photo);
  const name = encodeURIComponent(`${m?.prenom || ''} ${m?.nom || ''}`.trim());
  return `https://ui-avatars.com/api/?name=${name}&background=E2E8F0&color=334155&size=96`;
};

const badgeClass = (statut) => {
  switch (statut) {
    case 'TERMINE':
      return 'bg-green-100 text-green-700';
    case 'EN_PAUSE':
      return 'bg-orange-100 text-orange-700';
    case 'EN_COURS':
    default:
      return 'bg-blue-100 text-blue-700';
  }
};

const Projects = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState(emptyProject);
  const [uploading, setUploading] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const currentUserId = currentUser?.id || currentUser?.idUtilisateur;

  const fetchProjects = async (userId) => {
    const res = await api.get(`/etudiants/${userId}/projets`);
    setProjects(res.data || []);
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
        await fetchProjects(user.id || user.idUtilisateur);
      } catch (error) {
        console.error('Erreur chargement projets:', error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [navigate]);

  useEffect(() => {
    const editProjectId = location.state?.editProjectId;
    if (!editProjectId || !projects.length) return;
    const projectToEdit = projects.find((p) => p.idProjet === editProjectId);
    if (projectToEdit) {
      openEdit(projectToEdit);
      navigate('/projets', { replace: true, state: null });
    }
  }, [location.state, projects, navigate]);

  const filteredProjects = useMemo(() => {
    if (!query.trim()) return projects;
    const q = query.toLowerCase();
    return (projects || []).filter(
      (p) =>
        (p.titre || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.technologies || '').toLowerCase().includes(q)
    );
  }, [projects, query]);

  const openCreate = () => {
    setEditingProject(null);
    setSelectedProjectId(null);
    setForm({
      ...emptyProject,
      dateFinPrevue: getDefaultEndDate()
    });
    setDrawerOpen(true);
  };

  const openEdit = (p) => {
    const rolesMap = parseMemberRoles(p.memberRoles);
    setEditingProject(p);
    setSelectedProjectId(p.idProjet);
    setForm({
      ...emptyProject,
      titre: p.titre || '',
      description: p.description || '',
      statut: p.statut || 'EN_COURS',
      categorie: p.categorie || 'WEB',
      mediaType: 'IMAGE',
      mediaUrl: p.mediaUrl || '',
      dateFinPrevue: p.dateFinPrevue || getDefaultEndDate(),
      captures: (() => {
        const values = (p.capturesUrls || '').split('||').map((x) => x.trim());
        return {
          img1: values[0] || '',
          img2: values[1] || '',
          img3: values[2] || '',
          img4: values[3] || ''
        };
      })(),
      technologies: (p.technologies || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      members: (p.etudiants || []).map((m) => ({
        idUtilisateur: m.idUtilisateur,
        nom: m.nom,
        prenom: m.prenom,
        roleEquipe: rolesMap[String(m.idUtilisateur)] || 'Membre'
      }))
    });
    setDrawerOpen(true);
  };

  const removeTech = (t) => setForm((prev) => ({ ...prev, technologies: prev.technologies.filter((x) => x !== t) }));
  const addTech = (t) => {
    const tech = (t || '').trim();
    if (!tech) return;
    if (form.technologies.includes(tech)) return;
    setForm((prev) => ({ ...prev, technologies: [...prev.technologies, tech] }));
  };

  const searchMembers = async () => {
    const term = (form.memberSearch || '').trim();
    if (!term) return;
    try {
      const res = await api.get(`/etudiants/${currentUserId}/reseau/recherche?nom=${encodeURIComponent(term)}`);
      const results = (res.data || []).filter((u) => u.idUtilisateur !== currentUserId);
      setForm((prev) => ({ ...prev, memberResults: results }));
    } catch (e) {
      alert('Erreur recherche membres');
    }
  };

  const addMemberToForm = (u) => {
    if (form.members.some((m) => m.idUtilisateur === u.idUtilisateur)) return;
    setForm((prev) => ({
      ...prev,
      members: [...prev.members, { idUtilisateur: u.idUtilisateur, nom: u.nom, prenom: u.prenom, roleEquipe: 'Membre' }]
    }));
  };

  const removeMemberFromForm = (idUtilisateur) => {
    setForm((prev) => ({ ...prev, members: prev.members.filter((m) => m.idUtilisateur !== idUtilisateur) }));
  };

  const updateMemberRole = (idUtilisateur, roleEquipe) => {
    setForm((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.idUtilisateur === idUtilisateur ? { ...m, roleEquipe } : m))
    }));
  };

  const saveProject = async () => {
    if (!form.titre.trim() || !form.description.trim()) return;
    try {
      const payload = {
        titre: form.titre,
        description: form.description,
        technologies: form.technologies.join(', '),
        statut: form.statut,
        categorie: form.categorie,
        mediaType: 'IMAGE',
        mediaUrl: form.mediaUrl,
        dateFinPrevue: form.dateFinPrevue || getDefaultEndDate(),
        capturesUrls: [
          form.captures.img1,
          form.captures.img2,
          form.captures.img3,
          form.captures.img4
        ].join('||'),
        memberRoles: form.members
          .map((m) => `${m.idUtilisateur}:${m.roleEquipe || 'Membre'}`)
          .join('||')
      };

      let saved;
      if (editingProject?.idProjet) {
        // Remove members that were in editingProject but not in form.members
        const initialMemberIds = (editingProject.etudiants || []).map((e) => e.idUtilisateur);
        const currentMemberIds = form.members.map((m) => m.idUtilisateur);
        const toRemove = initialMemberIds.filter((id) => !currentMemberIds.includes(id));

        for (const idToRemove of toRemove) {
          await api.delete(`/etudiants/${currentUserId}/projets/${editingProject.idProjet}/membres/${idToRemove}`);
        }

        const res = await api.put(`/etudiants/${currentUserId}/projets/${editingProject.idProjet}/v2`, payload);
        saved = res.data;
      } else {
        const res = await api.post(`/etudiants/${currentUserId}/projets/v2`, payload);
        saved = res.data;
      }

      // Add members (backend supports only add, no remove - but we added it above manually)
      for (const m of form.members) {
        const isAlreadyIn = saved.etudiants?.some((e) => e.idUtilisateur === m.idUtilisateur);
        if (!isAlreadyIn && m.idUtilisateur !== currentUserId) {
          await api.post(`/etudiants/${currentUserId}/projets/${saved.idProjet}/membres/${m.idUtilisateur}`);
        }
      }

      if (form.partagerAuFeed) {
        await api.post(`/etudiants/${currentUserId}/projets/${saved.idProjet}/partager`);
      }

      await fetchProjects(currentUserId);
      setDrawerOpen(false);
    } catch (e) {
      alert('Erreur enregistrement projet');
    }
  };

  const uploadMediaFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/uploads', fd);

      const isVideo = file.type?.startsWith('video/');
      if (isVideo) {
        alert('La vidéo est désactivée ici. Choisissez une image JPG/PNG.');
        setUploading(false);
        return;
      }

      // backend returns url like /uploads/xxx -> keep it (served by spring)
      setForm((p) => ({
        ...p,
        mediaType: 'IMAGE',
        mediaUrl: res.data?.url || ''
      }));
    } catch (e) {
      const msg = e.response?.data?.message || e.message || "";
      if (msg.includes("SizeLimitExceeded") || msg.includes("too large")) {
        alert("L'image est trop volumineuse (max 10Mo).");
      } else {
        alert("Erreur upload média (image/vidéo).");
      }
    } finally {
      setUploading(false);
    }
  };

  const uploadCaptureFiles = async (filesList) => {
    const files = Array.from(filesList || []).filter((f) => f?.type?.startsWith('image/'));
    if (!files.length) return;
    setUploading(true);
    try {
      const uploadedUrls = [];
      for (const file of files.slice(0, CAPTURE_KEYS.length)) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await api.post('/uploads', fd);
        uploadedUrls.push(res.data?.url || '');
      }

      setForm((prev) => {
        const nextCaptures = { ...prev.captures };
        const emptySlots = CAPTURE_KEYS.filter((key) => !nextCaptures[key]);
        let cursor = 0;

        // Fill empty slots first so user can add images progressively.
        for (const slot of emptySlots) {
          if (!uploadedUrls[cursor]) break;
          nextCaptures[slot] = uploadedUrls[cursor];
          cursor += 1;
        }

        // If user uploads more files than empty slots, overwrite from IMG1.
        for (let i = cursor; i < uploadedUrls.length; i += 1) {
          const slot = CAPTURE_KEYS[(i - cursor) % CAPTURE_KEYS.length];
          nextCaptures[slot] = uploadedUrls[i];
        }

        return { ...prev, captures: nextCaptures };
      });
    } catch (e) {
      const msg = e.response?.data?.message || e.message || "";
      if (msg.includes("SizeLimitExceeded") || msg.includes("too large")) {
        alert("Une ou plusieurs images sont trop volumineuses (max 10Mo).");
      } else {
        alert("Erreur upload captures d'écran.");
      }
    } finally {
      setUploading(false);
    }
  };

  const deleteProject = async (idProjet) => {
    try {
      await api.delete(`/etudiants/${currentUserId}/projets/${idProjet}`);
      await fetchProjects(currentUserId);
      if (selectedProjectId === idProjet) setSelectedProjectId(null);
    } catch (e) {
      alert('Erreur suppression projet');
    }
  };

  if (loading) return <div className="text-center py-20">Chargement...</div>;

  return (
    <div className="bg-linkedin-bg min-h-screen pb-10">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-6 flex gap-6">
        <div className={`flex-1 ${drawerOpen ? 'pr-[380px]' : ''} transition-all`}>
          <div className="glass-card p-5 mb-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Mes Projets</h1>
                <p className="text-gray-600 text-sm">Gérez et suivez vos projets académiques</p>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    className="input-linkedin pl-9 w-[260px]"
                    placeholder="Rechercher un projet..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>

                <button onClick={openCreate} className="btn btn-primary flex items-center gap-2">
                  <Plus size={16} /> Nouveau projet
                </button>

              </div>
            </div>
          </div>

          {filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredProjects.map((p) => (
                <div
                  key={p.idProjet}
                  onClick={() => navigate(`/projets/${p.idProjet}`)}
                  className={`glass-card p-0 overflow-hidden text-left w-full cursor-pointer ${selectedProjectId === p.idProjet ? 'ring-2 ring-linkedin-blue' : ''
                    }`}
                >
                  <div className="relative h-44 bg-gray-100">
                    {p.mediaUrl && isImageUrl(p.mediaUrl) ? (
                      <img src={resolveMediaUrl(p.mediaUrl)} alt="cover" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-r from-blue-50 to-indigo-50" />
                    )}
                    <span className={`absolute top-3 right-3 text-xs font-bold px-3 py-1 rounded-full ${badgeClass(p.statut)}`}>
                      {p.statut === 'TERMINE' ? 'Terminé' : p.statut === 'EN_PAUSE' ? 'En pause' : 'En cours'}
                    </span>
                  </div>

                  <div className="p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-base font-bold text-gray-900 break-words leading-snug">{p.titre}</h2>
                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">{p.description}</p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <p className="text-[11px] font-bold text-gray-700">Technologies</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(p.technologies || '')
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean)
                          .map((t) => (
                            <span
                              key={`${p.idProjet}-${t}`}
                              className="text-[11px] px-2 py-1 rounded-full bg-gray-50 border border-gray-200 text-gray-700 font-semibold inline-flex items-center gap-1"
                            >
                              {(() => {
                                const visual = techVisualMap[t];
                                const Icon = visual?.icon || Braces;
                                return (
                                  <span className={`w-4 h-4 rounded-full inline-flex items-center justify-center ${visual?.className || 'text-slate-600 bg-slate-100'}`}>
                                    <Icon className="w-3 h-3" />
                                  </span>
                                );
                              })()}
                              {t}
                            </span>
                          ))}
                      </div>
                    </div>

                    <div className="mt-4">
                      <p className="text-[11px] font-bold text-gray-700">Catégorie</p>
                      <p className="text-xs text-gray-700 mt-1">
                        {CATEGORY_OPTIONS.find((c) => c.value === p.categorie)?.label || 'Web'}
                      </p>
                    </div>

                    <div className="mt-4">
                      <p className="text-[11px] font-bold text-gray-700">Membres de l’équipe</p>
                      <div className="mt-2 flex items-center">
                        {(p.etudiants || []).slice(0, 4).map((m) => (
                          <img
                            key={m.idUtilisateur}
                            src={memberPhoto(m)}
                            alt={`${m.prenom || ''} ${m.nom || ''}`}
                            className="-ml-2 first:ml-0 w-7 h-7 rounded-full object-cover border-2 border-white shadow-sm"
                            title={`${m.prenom} ${m.nom}`}
                          />
                        ))}
                        {(p.etudiants || []).length > 4 && (
                          <div className="-ml-2 w-7 h-7 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-600">
                            +{(p.etudiants || []).length - 4}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(p);
                        }}
                        className="btn btn-outline text-xs px-2.5 py-1.5 flex items-center gap-1"
                      >
                        <Pencil size={14} />
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProject(p.idProjet);
                        }}
                        className="btn btn-outline text-xs px-2.5 py-1.5 text-red-600 border-red-200 hover:bg-red-50 flex items-center gap-1"
                      >
                        <Trash2 size={14} />
                        Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card text-center text-gray-500 p-8">Aucun projet.</div>
          )}
        </div>

        {drawerOpen && (
          <div className="fixed top-14 right-0 h-[calc(100vh-56px)] w-[380px] bg-white border-l border-gray-200 shadow-lg z-40 overflow-hidden flex flex-col">
            <div className="p-5 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold">{editingProject ? 'Modifier projet' : 'Nouveau projet'}</h2>
                <p className="text-xs text-gray-500">Remplissez les informations comme la maquette.</p>
              </div>
              <button className="text-gray-500 hover:text-gray-800" onClick={() => setDrawerOpen(false)}>
                <X />
              </button>
            </div>

            <div className="px-5 pb-6 space-y-4 overflow-auto flex-1">
              <div>
                <label className="text-sm font-semibold text-gray-700">Titre</label>
                <input className="input-linkedin mt-2" placeholder="Entrez le titre du projet" value={form.titre} onChange={(e) => setForm((p) => ({ ...p, titre: e.target.value }))} />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">Description</label>
                <textarea className="input-linkedin mt-2 h-24" placeholder="Décrivez brièvement votre projet..." value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">Statut</label>
                <select className="input-linkedin mt-2" value={form.statut} onChange={(e) => setForm((p) => ({ ...p, statut: e.target.value }))}>
                  <option value="EN_COURS">En cours</option>
                  <option value="EN_PAUSE">En pause</option>
                  <option value="TERMINE">Terminé</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">Catégorie</label>
                <select className="input-linkedin mt-2" value={form.categorie} onChange={(e) => setForm((p) => ({ ...p, categorie: e.target.value }))}>
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">Partager image (JPG/PNG)</label>
                <input className="input-linkedin mt-2" placeholder="URL image" value={form.mediaUrl} onChange={(e) => setForm((p) => ({ ...p, mediaUrl: e.target.value }))} />
                <div className="mt-2">
                  <label className="text-xs font-semibold text-gray-500">Ou uploader une image</label>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                    className="mt-2 block w-full text-sm"
                    disabled={uploading}
                    onChange={(e) => uploadMediaFile(e.target.files?.[0])}
                  />
                  {uploading && <p className="text-xs text-gray-500 mt-1">Upload en cours...</p>}
                </div>
                {form.mediaUrl && isImageUrl(form.mediaUrl) && (
                  <div className="mt-3 rounded-xl overflow-hidden border bg-gray-50">
                    <img src={resolveMediaUrl(form.mediaUrl)} alt="preview" className="w-full h-40 object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">Fin prévue</label>
                <input
                  type="date"
                  className="input-linkedin mt-2"
                  value={form.dateFinPrevue}
                  onChange={(e) => setForm((p) => ({ ...p, dateFinPrevue: e.target.value }))}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">Captures d'écran du projet</label>
                <div className="mt-2">
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                    className="block w-full text-sm"
                    disabled={uploading}
                    onChange={(e) => uploadCaptureFiles(e.target.files)}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Choisir 4 images (ordre: img1, img2, img3, img4)
                  </p>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {CAPTURE_KEYS.map((key) => (
                    <div key={key} className="relative rounded-lg border px-2 py-2 bg-gray-50 group">
                      <p className="text-[11px] font-semibold text-gray-700 mb-1">{key.toUpperCase()}</p>
                      {form.captures[key] ? (
                        <div className="relative">
                          <img src={resolveMediaUrl(form.captures[key])} alt={key} className="w-full h-16 object-cover rounded-md" />
                          <button
                            className="absolute -top-1 -right-1 bg-red-100 text-red-600 rounded-full p-0.5 hover:bg-red-200 transition-colors shadow-sm"
                            onClick={() => setForm(prev => ({
                              ...prev,
                              captures: { ...prev.captures, [key]: '' }
                            }))}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        <div className="w-full h-16 rounded-md bg-gray-100 text-[11px] text-gray-500 flex items-center justify-center">
                          Non sélectionnée
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">Technologies utilisées</label>
                <select
                  className="input-linkedin mt-2 bg-white"
                  value=""
                  onChange={(e) => {
                    addTech(e.target.value);
                    e.target.value = '';
                  }}
                >
                  <option value="" disabled> Sélectionnez ou ajoutez des technologies </option>
                  {TECHNO_OPTIONS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <div className="mt-2 flex flex-wrap gap-2">
                  {form.technologies.map((t) => (
                    <span key={t} className="px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold flex items-center gap-2">
                      {t}
                      <button className="text-blue-700/60 hover:text-blue-900" onClick={() => removeTech(t)}>
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">Membres de l’équipe</label>
                <div className="mt-2 flex gap-2">
                  <input
                    className="input-linkedin"
                    placeholder="Rechercher et ajouter des membres"
                    value={form.memberSearch}
                    onChange={(e) => setForm((p) => ({ ...p, memberSearch: e.target.value }))}
                  />
                  <button className="btn btn-outline" onClick={searchMembers}>OK</button>
                </div>

                {form.memberResults.length > 0 && (
                  <div className="mt-2 border rounded-xl max-h-40 overflow-auto">
                    {form.memberResults.slice(0, 10).map((u) => (
                      <button
                        key={u.idUtilisateur}
                        onClick={() => addMemberToForm(u)}
                        className="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center justify-between"
                      >
                        <span className="text-sm font-semibold">{u.prenom} {u.nom}</span>
                        <span className="text-xs text-gray-500">{u.email}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-3 space-y-2">
                  {form.members.map((m) => (
                    <div key={m.idUtilisateur} className="flex items-center justify-between gap-2 border rounded-xl px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                          {m.prenom?.charAt(0)}{m.nom?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{m.prenom} {m.nom}</p>
                          <select
                            className="text-xs text-gray-500 border rounded-md px-2 py-1 mt-1 bg-white"
                            value={m.roleEquipe}
                            onChange={(e) => updateMemberRole(m.idUtilisateur, e.target.value)}
                          >
                            <option value="Chef de projet">Chef de projet</option>
                            <option value="Développeur">Développeur</option>
                            <option value="Data Scientist">Data Scientist</option>
                            <option value="Designer">Designer</option>
                            <option value="Membre">Membre</option>
                          </select>
                        </div>
                      </div>
                      <button className="text-gray-400 hover:text-red-500" onClick={() => removeMemberFromForm(m.idUtilisateur)}>
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.partagerAuFeed}
                  onChange={(e) => setForm((p) => ({ ...p, partagerAuFeed: e.target.checked }))}
                />
                <span className="text-sm text-gray-700 font-semibold">Partager ce projet sur le feed</span>
              </div>

            </div>

            <div className="p-5 border-t bg-white">
              <div className="flex justify-end gap-3">
                <button className="btn btn-outline" onClick={() => setDrawerOpen(false)}>Annuler</button>
                <button className="btn btn-primary" onClick={saveProject}>Enregistrer</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Projects;
