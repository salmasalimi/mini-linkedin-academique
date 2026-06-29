import React, { useEffect, useRef, useState } from 'react';
import { Image, Tag, AtSign, X, ChevronDown } from 'lucide-react';
import api from '../api';

const CreatePost = ({ currentUser, onPostCreated }) => {
  const backendOrigin = (api.defaults?.baseURL || 'http://localhost:8083/api').replace(/\/api\/?$/, '');

  /* ── helpers ── */
  const resolveMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    const n = String(url).replace(/\\/g, '/');
    if (n.startsWith('/uploads/') || n.startsWith('/')) return `${backendOrigin}${n}`;
    return `${backendOrigin}/${n}`;
  };

  /* ── user info ── */
  const userId    = currentUser?.id || currentUser?.idUtilisateur;
  const userType  = (currentUser?.typeUtilisateur || currentUser?.role || '').toUpperCase();
  const isEtudiant   = userType.includes('ETUDIANT');
  const isEnseignant = userType.includes('ENSEIGNANT');

  const currentUserPhoto = resolveMediaUrl(currentUser?.photoProfil || currentUser?.profil?.photo || '');
  const userInitials = `${(currentUser?.prenom || '?').charAt(0)}${(currentUser?.nom || '').charAt(0)}`.toUpperCase();

  /* ── state ── */
  const [contenu,           setContenu]           = useState('');
  const [type,              setType]              = useState('POST');
  const [loading,           setLoading]           = useState(false);
  const [uploadingImage,    setUploadingImage]    = useState(false);
  const [attachment,        setAttachment]        = useState({ url: '', type: '', name: '' });

  const [projects,          setProjects]          = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [showProjectSelect, setShowProjectSelect] = useState(false);
  const [mentions,          setMentions]          = useState([]);
  const [selectedMentionId, setSelectedMentionId] = useState('');
  const [showMentionSelect, setShowMentionSelect] = useState(false);

  const imageInputRef = useRef(null);

  /* ── load etudiant-only data ── */
  useEffect(() => {
    if (!isEtudiant || !userId) return;
    const load = async () => {
      try {
        const [projRes, mentRes] = await Promise.all([
          api.get(`/etudiants/${userId}/projets`),
          api.get(`/etudiants/${userId}/reseau/recherche?nom=`),
        ]);
        setProjects(Array.isArray(projRes.data) ? projRes.data : []);
        const list = (mentRes.data || [])
            .filter(u => String(u.idUtilisateur) !== String(userId))
            .filter(u => String(u.typeUtilisateur).toUpperCase() !== 'ADMIN')
            .map(u => ({
              id: u.idUtilisateur,
              name: `${u.prenom || ''} ${u.nom || ''}`.trim() || 'Utilisateur',
              filiere: u.filiere || u.specialite || 'Membre',
            }));
        setMentions(list);
      } catch (err) {
        console.error('Erreur chargement données publication', err);
      }
    };
    load();
  }, [userId, isEtudiant]);

  const selectedProject = projects.find(p => String(p.idProjet) === String(selectedProjectId));
  const getProjectLogo  = (p) => resolveMediaUrl(p?.mediaUrl || '');

  /* ── submit ── */
  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!contenu.trim() && !selectedProjectId && !attachment.url) return;

    setLoading(true);
    try {
      let contentToSend = contenu;
      const imageUrl = attachment.url || '';

      if (isEtudiant) {
        let finalImageUrl = imageUrl;
        if (!finalImageUrl && selectedProjectId && selectedProject && selectedProject.mediaUrl) {
          finalImageUrl = resolveMediaUrl(selectedProject.mediaUrl);
        }
        if (finalImageUrl) {
          contentToSend = `${contentToSend}\n[IMAGE]:${finalImageUrl}`.trim();
        }
        if (selectedProjectId && selectedProject) {
          const p = selectedProject;
          const members = (p.etudiants || [])
              .map(m => `${m.prenom || ''} ${m.nom || ''}`.trim())
              .filter(Boolean)
              .join(', ') || 'Non renseigné';

          contentToSend = `${contentToSend}
[PROJECT]:${p.idProjet}|${p.titre}
📌 Projet: ${p.titre}
Description: ${p.description || '-'}
Technologies: ${p.technologies || '-'}
Membres: ${members}
Fin prévue: ${p.dateFinPrevue || 'Non renseignée'}`.trim();
        }

        if (selectedMentionId) {
          const m = mentions.find(m => String(m.id) === String(selectedMentionId));
          if (m) contentToSend = contentToSend ? `${contentToSend}\n\n@${m.name}` : `@${m.name}`;
        }
      }

      let res;
      const payload = {
        contenu: contentToSend,
        type,
        datePublication: new Date().toISOString(),
        imageUrl: imageUrl || null,
      };

      if (isEtudiant) {
        res = await api.post(
            `/etudiants/${userId}/publications?type=${encodeURIComponent(type)}`,
            contentToSend,
            { headers: { 'Content-Type': 'text/plain' } }
        );
      } else if (isEnseignant) {
        payload.enseignant = { idUtilisateur: userId };
        res = await api.post('/publications', payload);
      } else {
        res = await api.post('/publications', payload);
      }

      setContenu('');
      setType('POST');
      setAttachment({ url: '', type: '', name: '' });
      setSelectedProjectId('');
      setSelectedMentionId('');
      setShowProjectSelect(false);
      setShowMentionSelect(false);

      if (onPostCreated) onPostCreated(res.data);

    } catch (err) {
      console.error(err);
      alert('Erreur publication');
    } finally {
      setLoading(false);
    }
  };

  /* ── image upload ── */
  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const url = resolveMediaUrl(res.data?.url || '');
      const ext = (file.name || '').toLowerCase().split('.').pop();
      const fType = file.type === 'application/pdf' || ext === 'pdf' ? 'PDF' : 'IMAGE';
      setAttachment({ url, type: fType, name: file.name || '' });
    } catch (err) {
      console.error('Erreur upload', err);
      alert("Impossible d'ajouter le fichier.");
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const clearAttachment = () => setAttachment({ url: '', type: '', name: '' });

  /* ── type options by role ── */
  const typeOptions = isEnseignant
      ? [
        { value: 'POST',          label: 'Publication'    },
        { value: 'PROJET',        label: 'Projet'         },
        { value: 'CERTIFICATION', label: 'Certification'  },
        { value: 'COURS',         label: 'Cours'          },
      ]
      : [
        { value: 'POST',          label: 'Publication'    },
        { value: 'PROJET',        label: 'Projet'         },
        { value: 'STAGE',         label: 'Stage'          },
        { value: 'CERTIFICATION', label: 'Certification'  },
      ];

  const showExtras = attachment.url || showProjectSelect || showMentionSelect;

  /* ── render ── */
  return (
      <div className="glass-card mb-4 p-0 overflow-hidden">

        {/* ── top: avatar + input ── */}
        <div className="p-4 pb-3">
          <div className="flex gap-3 items-center">

            {/* Avatar */}
            {currentUserPhoto ? (
                <img
                    src={currentUserPhoto}
                    alt={`${currentUser?.prenom || ''} ${currentUser?.nom || ''}`}
                    className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                />
            ) : (
                <div className="w-12 h-12 rounded-full bg-linkedin-blue text-white flex-shrink-0 flex items-center justify-center font-bold text-lg">
                  {userInitials}
                </div>
            )}

            {/* Input */}
            <input
                type="text"
                placeholder={
                  isEnseignant
                      ? 'Partagez une ressource, un cours, une actualité…'
                      : 'Partagez un projet, une certification ou recherchez un stage…'
                }
                className="flex-1 border border-gray-300 rounded-full py-3 px-5 outline-none hover:bg-gray-50 transition-colors text-sm text-gray-700 cursor-text"
                value={contenu}
                onChange={e => setContenu(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleSubmit(); }}
            />
          </div>
        </div>

        {/* ── action bar ── */}
        <div className="px-4 py-3 border-t border-gray-200 flex flex-wrap items-center justify-between gap-2">

          {/* Type selector — left side */}
          <div className="relative">
            <select
                className="appearance-none text-sm border border-gray-200 rounded-full pl-3 pr-7 py-1.5 text-gray-600 bg-white cursor-pointer focus:outline-none"
                value={type}
                onChange={e => setType(e.target.value)}
            >
              {typeOptions.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <ChevronDown size={13} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          {/* Action buttons — middle */}
          <div className="flex flex-wrap items-center gap-1">

            {/* Image button */}
            <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-500 text-sm font-semibold transition"
            >
              <Image className="w-5 h-5 text-blue-500" />
              {uploadingImage ? 'Ajout fichier...' : 'Ajouter une image'}
            </button>

            {/* Tag project — étudiant only */}
            {isEtudiant && (
                <button
                    type="button"
                    onClick={() => { setType('PROJET'); setShowProjectSelect(v => !v); }}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-500 text-sm font-semibold transition"
                >
                  <Tag className="w-5 h-5 text-green-500" />
                  Taguer un projet
                </button>
            )}

            {/* Mention — étudiant only */}
            {isEtudiant && (
                <button
                    type="button"
                    onClick={() => { setType('POST'); setShowMentionSelect(v => !v); }}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-500 text-sm font-semibold transition"
                >
                  <AtSign className="w-5 h-5 text-purple-500" />
                  @ Mentionner
                </button>
            )}
          </div>

          {/* Publish button */}
          <button
              type="button"
              disabled={loading || (!contenu.trim() && !selectedProjectId)}
              onClick={handleSubmit}
              className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed px-5"
          >
            {loading ? (
                <span className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Publication…
            </span>
            ) : 'Publier'}
          </button>
        </div>

        {/* Hidden file input */}
        <input
            ref={imageInputRef}
            type="file"
            accept="image/*,.pdf,application/pdf"
            className="hidden"
            onChange={handleUploadImage}
        />

        {/* ── extras panel ── */}
        {showExtras && (
            <div className="px-4 pb-4 pt-2 border-t border-gray-100 space-y-3">

              {/* Project picker */}
              {showProjectSelect && isEtudiant && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Projet à taguer</label>
                    <select
                        className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm text-gray-700"
                        value={selectedProjectId}
                        onChange={e => setSelectedProjectId(e.target.value)}
                    >
                      <option value="">Choisir un projet</option>
                      {projects.map(p => (
                          <option key={p.idProjet} value={p.idProjet}>{p.titre}</option>
                      ))}
                    </select>
                  </div>
              )}

              {/* Project preview */}
              {selectedProject && (
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <p className="text-sm font-bold text-gray-800">{selectedProject.titre}</p>
                    <p className="text-xs text-gray-600 mt-1">{selectedProject.description || 'Aucune description'}</p>
                    <p className="text-xs text-gray-500 mt-1">Technologies : {selectedProject.technologies || '-'}</p>
                    <p className="text-xs text-gray-500">Statut : {selectedProject.statut || '-'}</p>
                    <p className="text-xs text-gray-500">Fin prévue : {selectedProject.dateFinPrevue || 'Non renseignée'}</p>
                    {getProjectLogo(selectedProject) && (
                        <img
                            src={getProjectLogo(selectedProject)}
                            alt={selectedProject.titre}
                            className="mt-2 w-full max-h-44 object-cover rounded-md border border-gray-200"
                        />
                    )}
                  </div>
              )}

              {/* Mention picker */}
              {showMentionSelect && isEtudiant && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Mentionner un utilisateur</label>
                    <select
                        className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm text-gray-700"
                        value={selectedMentionId}
                        onChange={e => setSelectedMentionId(e.target.value)}
                    >
                      <option value="">Choisir un utilisateur</option>
                      {mentions.map(m => (
                          <option key={m.id} value={m.id}>{m.name} - {m.filiere}</option>
                      ))}
                    </select>
                  </div>
              )}

              {/* Image attachment preview */}
              {attachment.url && attachment.type === 'IMAGE' && (
                  <div className="relative">
                    <p className="text-xs font-semibold text-gray-600 mb-2">Image sélectionnée</p>
                    <img
                        src={attachment.url}
                        alt="Aperçu publication"
                        className="w-full max-h-52 object-cover rounded-lg border border-gray-200"
                    />
                    <button
                        onClick={clearAttachment}
                        className="absolute top-8 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
              )}

              {/* PDF attachment preview */}
              {attachment.url && attachment.type === 'PDF' && (
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-gray-600 mb-1">Fichier PDF sélectionné</p>
                      <a
                          href={attachment.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm text-linkedin-blue underline break-all"
                      >
                        {attachment.name || 'Voir le PDF'}
                      </a>
                    </div>
                    <button onClick={clearAttachment} className="text-gray-400 hover:text-red-500 transition-colors ml-3">
                      <X size={16} />
                    </button>
                  </div>
              )}
            </div>
        )}
      </div>
  );
};

export default CreatePost;
