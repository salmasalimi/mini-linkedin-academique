import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api, { BACKEND_URL } from '../api';

const BACKEND_ORIGIN = BACKEND_URL;

const resolveMediaUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) return url;
  if (url.startsWith('/')) return `${BACKEND_ORIGIN}${url}`;
  return `${BACKEND_ORIGIN}/${url}`;
};

const isImageUrl = (url = '') => /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(url.split('?')[0]);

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

const memberPhoto = (m) => {
  if (m?.photo) return resolveMediaUrl(m.photo);
  if (m?.photoProfil) return resolveMediaUrl(m.photoProfil);
  if (m?.profil?.photo) return resolveMediaUrl(m.profil.photo);
  const name = encodeURIComponent(`${m?.prenom || ''} ${m?.nom || ''}`.trim());
  return `https://ui-avatars.com/api/?name=${name}&background=E2E8F0&color=334155&size=96`;
};

const formatDate = (value) => {
  if (!value) return 'Non renseignée';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Non renseignée';
  return date.toLocaleDateString('fr-FR');
};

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

const ProjectDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [slideIndex, setSlideIndex] = useState(0);

  const fetchProject = async (userId) => {
    const res = await api.get(`/etudiants/${userId}/projets`);
    const found = (res.data || []).find((p) => String(p.idProjet) === String(id));
    setProject(found || null);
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
        const userId = user.id || user.idUtilisateur;
        setCurrentUserId(userId);
        await fetchProject(userId);
      } catch (error) {
        console.error('Erreur chargement détail projet:', error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id, navigate]);

  const technologies = useMemo(
    () =>
      (project?.technologies || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    [project]
  );

  const debut = project?.dateDebut || project?.dateCreation;
  const finPrevue = project?.dateFinPrevue || project?.dateCreation || null;
  const captures = useMemo(() => {
    const urls = (project?.capturesUrls || '').split('||').map((x) => x.trim());
    const fromSaved = urls
      .slice(0, 4)
      .map((url, idx) => ({ id: idx + 1, url }))
      .filter((x) => x.url && isImageUrl(x.url));
    if (fromSaved.length > 0) return fromSaved;
    if (project?.mediaUrl && isImageUrl(project.mediaUrl)) {
      return [{ id: 1, url: project.mediaUrl }];
    }
    return [];
  }, [project]);
  const memberRoles = useMemo(() => parseMemberRoles(project?.memberRoles), [project?.memberRoles]);

  useEffect(() => {
    setSlideIndex(0);
  }, [id, captures.length]);

  const deleteProject = async () => {
    if (!project || !currentUserId) return;
    const confirmed = window.confirm('Voulez-vous supprimer ce projet ?');
    if (!confirmed) return;
    try {
      await api.delete(`/etudiants/${currentUserId}/projets/${project.idProjet}`);
      navigate('/projets');
    } catch (e) {
      alert('Erreur suppression projet');
    }
  };

  if (loading) {
    return <div className="text-center py-20">Chargement...</div>;
  }

  if (!project) {
    return (
      <div className="bg-linkedin-bg min-h-screen pb-10">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-8">
          <div className="glass-card p-8 text-center">
            <p className="text-gray-700 font-semibold">Projet introuvable.</p>
            <button className="btn btn-primary mt-4" onClick={() => navigate('/projets')}>
              Retour
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-linkedin-bg min-h-screen pb-10">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-6">
        <div className="glass-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div className="flex items-center gap-3">
              <img
                src={project.mediaUrl && isImageUrl(project.mediaUrl) ? resolveMediaUrl(project.mediaUrl) : 'https://via.placeholder.com/64x64?text=PRJ'}
                alt="Logo projet"
                className="w-14 h-14 rounded-xl object-cover border"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{project.titre}</h1>
                <span className={`inline-block mt-1 text-xs font-bold px-3 py-1 rounded-full ${badgeClass(project.statut)}`}>
                  {project.statut === 'TERMINE' ? 'Terminé' : project.statut === 'EN_PAUSE' ? 'En pause' : 'En cours'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-sm font-bold text-gray-700">Description complète</h2>
            <p className="mt-2 text-gray-700 leading-relaxed whitespace-pre-line">{project.description || 'Aucune description.'}</p>
          </div>

          <div className="mt-6">
            <h2 className="text-sm font-bold text-gray-700">Technologies</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {technologies.length > 0 ? (
                technologies.map((tech) => (
                  <span key={tech} className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                    {tech}
                  </span>
                ))
              ) : (
                <p className="text-sm text-gray-500">Non renseignées</p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-sm font-bold text-gray-700">Membres</h2>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {(project.etudiants || []).length > 0 ? (
                project.etudiants.map((member) => (
                  <div key={member.idUtilisateur} className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-xl border">
                    <img
                      src={memberPhoto(member)}
                      alt={`${member.prenom || ''} ${member.nom || ''}`}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-800">{member.prenom} {member.nom}</p>
                      <p className="text-xs text-gray-500">{memberRoles[String(member.idUtilisateur)] || 'Membre'}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">Aucun membre.</p>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 rounded-xl border bg-gray-50">
              <p className="text-xs text-gray-500 flex items-center gap-1.5"><CalendarDays className="w-4 h-4" />Début</p>
              <p className="text-sm font-semibold text-gray-800 mt-1">{formatDate(debut)}</p>
            </div>
            <div className="p-3 rounded-xl border bg-gray-50">
              <p className="text-xs text-gray-500 flex items-center gap-1.5"><CalendarDays className="w-4 h-4" />Fin prévue</p>
              <p className="text-sm font-semibold text-gray-800 mt-1">{formatDate(finPrevue)}</p>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-sm font-bold text-gray-700">Captures d'écran du projet</h2>
            <div className="mt-2 rounded-xl border overflow-hidden bg-gray-100">
              {captures.length > 0 ? (
                <div>
                  <div className="relative">
                    <img
                      src={resolveMediaUrl(captures[slideIndex].url)}
                      alt={`Capture ${slideIndex + 1}`}
                      className="w-full h-[380px] object-cover"
                    />
                    {captures.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => setSlideIndex((idx) => (idx - 1 + captures.length) % captures.length)}
                          className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border text-gray-700 inline-flex items-center justify-center"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSlideIndex((idx) => (idx + 1) % captures.length)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border text-gray-700 inline-flex items-center justify-center"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </div>
                  <div className="px-4 py-3 bg-white border-t">
                    {captures.length > 1 && (
                      <div className="flex items-center gap-2">
                        {captures.map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSlideIndex(idx)}
                            className={`h-2.5 rounded-full transition-all ${idx === slideIndex ? 'w-6 bg-linkedin-blue' : 'w-2.5 bg-gray-300'}`}
                            aria-label={`Aller à image ${idx + 1}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-sm text-gray-500">Aucune image disponible.</div>
              )}
            </div>
          </div>

          <div className="mt-8 pt-4 border-t flex flex-wrap gap-3">
            <button
              className="btn btn-outline flex items-center gap-2"
              onClick={() => navigate('/projets', { state: { editProjectId: project.idProjet } })}
            >
              <Pencil className="w-4 h-4" />
              Modifier
            </button>
            <button className="btn btn-outline text-red-600 border-red-200 hover:bg-red-50 flex items-center gap-2" onClick={deleteProject}>
              <Trash2 className="w-4 h-4" />
              Supprimer
            </button>
            <button className="btn btn-primary flex items-center gap-2" onClick={() => navigate('/projets')}>
              <ArrowLeft className="w-4 h-4" />
              Retour
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;
