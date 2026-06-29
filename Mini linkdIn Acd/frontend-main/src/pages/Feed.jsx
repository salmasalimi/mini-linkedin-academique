import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import SidebarRight from '../components/SidebarRight';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import { useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Download, Eye, Calendar, Layers, Send } from 'lucide-react';
import api from '../api';

/* ─── helpers ─── */
const BASE = (api.defaults?.baseURL || 'http://localhost:8083/api').replace(/\/api\/?$/, '');

const resolveUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http') || path.startsWith('blob:')) return path;
  if (path.startsWith('/')) return `${BASE}${path}`;
  return `${BASE}/${path}`;
};

const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

const getFileMeta = (fichier) => {
  if (!fichier) return { icon: '📁', color: 'bg-slate-100 text-slate-600', label: 'Fichier', gradient: 'from-slate-400 to-slate-600' };
  const ext = fichier.split('.').pop().toLowerCase();
  if (ext === 'pdf')                return { icon: '📕', color: 'bg-red-100 text-red-600',    label: 'PDF',        gradient: 'from-red-400 to-red-600' };
  if (['doc','docx'].includes(ext)) return { icon: '📘', color: 'bg-blue-100 text-blue-600',  label: 'Word',       gradient: 'from-blue-400 to-blue-600' };
  if (['ppt','pptx'].includes(ext)) return { icon: '📙', color: 'bg-orange-100 text-orange-600', label: 'PowerPoint', gradient: 'from-orange-400 to-orange-600' };
  return { icon: '📁', color: 'bg-slate-100 text-slate-600', label: 'Fichier', gradient: 'from-slate-400 to-slate-600' };
};

/* ─── CoursCard ─── */
function CoursCard({ cours }) {
  const enseignant = cours.enseignant || {};
  const authorPhoto = enseignant.photoProfil || enseignant.profil?.photoProfil;
  const fileUrl = cours.fichier ? `${BASE}/uploads/${cours.fichier}` : null;
  const meta = getFileMeta(cours.fichier);

  return (
      <article className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-4 shadow-sm hover:shadow-md transition-shadow duration-200">
        {/* colored top bar */}
        <div className={`h-1 w-full bg-gradient-to-r ${meta.gradient}`} />

        {/* header */}
        <div className="flex items-start gap-3 px-5 pt-4 pb-3">
          {authorPhoto ? (
              <img
                  src={resolveUrl(authorPhoto)}
                  alt=""
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-slate-100 flex-shrink-0"
                  onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
              />
          ) : null}
          <div
              className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white flex items-center justify-center text-sm font-bold ring-2 ring-slate-100 flex-shrink-0"
              style={{ display: authorPhoto ? 'none' : 'flex' }}
          >
            {(enseignant.prenom || '?').charAt(0)}{(enseignant.nom || '').charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-slate-900 text-sm leading-tight">
              {enseignant.prenom} {enseignant.nom}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {enseignant.specialite || 'Enseignant'}{enseignant.departement ? ` · ${enseignant.departement}` : ''}
            </p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-[10px] bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                <BookOpen size={9} /> Cours
              </span>
              {cours.module && (
                  <span className="text-[10px] bg-blue-50 text-blue-600 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Layers size={9} /> {cours.module}
                  </span>
              )}
              {cours.datePublication && (
                  <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                    <Calendar size={9} /> {fmtDate(cours.datePublication)}
                  </span>
              )}
            </div>
          </div>
        </div>

        {/* body */}
        <div className="px-5 pb-4">
          <h2 className="text-base font-bold text-slate-900 mb-1">{cours.titre}</h2>
          {cours.description && (
              <p className="text-slate-600 text-sm leading-6 line-clamp-3">{cours.description}</p>
          )}
        </div>

        {/* file card */}
        {fileUrl && (
            <div className="mx-4 mb-4 rounded-xl border border-slate-100 overflow-hidden bg-slate-50 flex items-center justify-between px-4 py-3 gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className={`text-sm font-bold px-2.5 py-1 rounded-lg flex-shrink-0 ${meta.color}`}>
                  {meta.icon} {meta.label}
                </span>
                <span className="text-sm text-slate-700 font-medium truncate">
                  {cours.fichier?.split('/').pop()}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <a href={fileUrl} target="_blank" rel="noreferrer"
                   className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
                  <Eye size={13} /> Voir
                </a>
                <a href={fileUrl} download
                   className="flex items-center gap-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-colors">
                  <Download size={13} /> Télécharger
                </a>
              </div>
            </div>
        )}
      </article>
  );
}

/* ─── OffreStageCard ─── */
function OffreStageCard({ offre, onPostuler }) {
  const auteur = offre.enseignant || offre.administrateur || {};
  const authorPhoto = auteur.photoProfil || auteur.profil?.photoProfil;

  const badgeColor = {
    'PFE':         'bg-purple-50 text-purple-700',
    'PFA':         'bg-blue-50 text-blue-700',
    "Stage d'été": 'bg-orange-50 text-orange-700',
  }[offre.typeStage] || 'bg-gray-50 text-gray-700';

  const modeColor = {
    'Présentiel':  'bg-green-50 text-green-700',
    'Télétravail': 'bg-cyan-50 text-cyan-700',
    'Hybride':     'bg-yellow-50 text-yellow-700',
  }[offre.modeStage] || 'bg-gray-50 text-gray-600';

  return (
      <article className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-4 shadow-sm hover:shadow-md transition-shadow duration-200">
        {/* top bar */}
        <div className="h-1 w-full bg-gradient-to-r from-violet-500 to-purple-700" />

        {/* header */}
        <div className="flex items-start gap-3 px-5 pt-4 pb-3">
          {authorPhoto ? (
              <img
                  src={resolveUrl(authorPhoto)}
                  alt=""
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-slate-100 flex-shrink-0"
                  onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
              />
          ) : null}
          <div
              className="w-11 h-11 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 text-white flex items-center justify-center text-sm font-bold ring-2 ring-slate-100 flex-shrink-0"
              style={{ display: authorPhoto ? 'none' : 'flex' }}
          >
            {(auteur.prenom || '?').charAt(0)}{(auteur.nom || '').charAt(0)}
          </div>

          <div className="flex-1 min-w-0">
            <p className="font-semibold text-slate-900 text-sm leading-tight">
              {auteur.prenom} {auteur.nom}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {auteur.specialite || auteur.departement || 'Enseignant'}
            </p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-[10px] bg-violet-50 text-violet-700 font-semibold px-2 py-0.5 rounded-full">
                💼 Offre de stage
              </span>
              {offre.typeStage && (
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${badgeColor}`}>
                    {offre.typeStage}
                  </span>
              )}
              {offre.modeStage && (
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${modeColor}`}>
                    {offre.modeStage}
                  </span>
              )}
            </div>
          </div>
        </div>

        {/* body */}
        <div className="px-5 pb-3">
          <h2 className="text-base font-bold text-slate-900 mb-1">{offre.titre}</h2>

          <div className="flex items-center gap-4 text-xs text-slate-500 mb-2 flex-wrap">
            {offre.nomEntreprise && (
                <span className="flex items-center gap-1">🏢 {offre.nomEntreprise}</span>
            )}
            {offre.ville && (
                <span className="flex items-center gap-1">📍 {offre.ville}</span>
            )}
            {offre.duree && (
                <span className="flex items-center gap-1">⏱ {offre.duree}</span>
            )}
            {offre.dateLimit && (
                <span className="flex items-center gap-1 text-red-500 font-medium">
                  📅 Limite : {fmtDate(offre.dateLimit)}
                </span>
            )}
          </div>

          {offre.description && (
              <p className="text-slate-600 text-sm leading-6 line-clamp-3 mb-2">{offre.description}</p>
          )}

          {offre.competences && (
              <div className="flex flex-wrap gap-1 mb-2">
                {offre.competences.split(',').map((c, i) => (
                    <span key={i} className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                      {c.trim()}
                    </span>
                ))}
              </div>
          )}
        </div>

          {/* footer — bouton Postuler */}
        <div className="mx-4 mb-4 px-4 py-3 bg-violet-50 rounded-xl flex items-center justify-between gap-3">
          {offre.emailRh ? (
            <span className="text-xs text-slate-600 truncate">
              📧 Candidature : <span className="font-medium text-violet-700">{offre.emailRh}</span>
            </span>
          ) : (
            <span className="text-xs text-slate-500 italic">Offre de stage</span>
          )}
          <button
            onClick={() => onPostuler && onPostuler(offre.idOffre)}
            className="flex-shrink-0 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 px-4 py-1.5 rounded-lg transition-colors flex items-center gap-1"
          >
            <Send size={12} /> Postuler
          </button>
        </div>
      </article>
  );
}

/* ─── Feed ─── */
const Feed = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ───────── INIT USER ───────── */
  useEffect(() => {
    const init = async () => {
      const userStr = localStorage.getItem('user');
      if (!userStr) { navigate('/login'); return; }

      const userObj = JSON.parse(userStr);
      const userId = userObj.id || userObj.idUtilisateur;
      const userType = userObj.typeUtilisateur || userObj.role || '';

      try {
        if (userType === 'ETUDIANT' || userType === 'ROLE_ETUDIANT') {
          const res = await api.get(`/etudiants/${userId}/profil-complet`);
          setCurrentUser({ ...userObj, ...res.data });
        } else if (userType === 'ENSEIGNANT' || userType === 'ROLE_ENSEIGNANT') {
          const res = await api.get(`/enseignants/${userId}/profil-complet`);
          setCurrentUser({ ...userObj, ...res.data });
        } else {
          setCurrentUser(userObj);
        }
      } catch (err) {
        console.error('Erreur chargement profil', err);
        setCurrentUser(userObj);
      }

      fetchPosts();
    };
    init();
  }, [navigate]);

  /* ───────── FETCH FEED ───────── */
  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/feed');
      let data = Array.isArray(res.data) ? res.data : [];
      
      // Trier les publications par date de publication décroissante (les plus récentes en premier) de manière stable et robuste
      data.sort((a, b) => {
        const dateA = a.publication?.datePublication || a.annonce?.datePublication || a.cours?.datePublication || a.offreStage?.datePublication || a.offreStage?.dateLimit;
        const dateB = b.publication?.datePublication || b.annonce?.datePublication || b.cours?.datePublication || b.offreStage?.datePublication || b.offreStage?.dateLimit;
        
        if (!dateA && !dateB) return 0;
        if (!dateA) return 1;
        if (!dateB) return -1;
        return new Date(dateB).getTime() - new Date(dateA).getTime();
      });

      setPosts(data);
    } catch (err) {
      console.error('Erreur feed', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = (newPost) => {
    // Recharger complètement le feed depuis le backend pour garantir un tri et un formattage parfaits
    fetchPosts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePostuler = (offreId) => {
    navigate(`/offres-stage?id=${offreId}`);
  };

  if (!currentUser) return null;

  return (
      <div className="bg-linkedin-bg min-h-screen pb-10">
        <Navbar />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* LEFT SIDEBAR */}
            <div className="hidden lg:block lg:col-span-3">
              <Sidebar currentUser={currentUser} />
            </div>

            {/* CENTER */}
            <div className="col-span-1 lg:col-span-6">

              <CreatePost currentUser={currentUser} onPostCreated={handlePostCreated} />

              {/* Sort label */}
              <div className="flex items-center gap-2 mb-4 mt-2">
                <div className="flex-1 h-px bg-gray-300" />
                <span className="text-xs text-gray-500 font-semibold flex items-center gap-1 whitespace-nowrap">
                  Classer par : <strong className="text-gray-800">Récent</strong>
                </span>
              </div>

              {/* FEED */}
              {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse">
                          <div className="flex gap-3 mb-4">
                            <div className="w-11 h-11 bg-slate-200 rounded-full" />
                            <div className="flex-1 space-y-2">
                              <div className="h-4 bg-slate-200 rounded w-1/3" />
                              <div className="h-3 bg-slate-200 rounded w-1/4" />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="h-4 bg-slate-200 rounded w-2/3" />
                            <div className="h-3 bg-slate-200 rounded" />
                            <div className="h-3 bg-slate-200 rounded w-5/6" />
                          </div>
                        </div>
                    ))}
                  </div>
              ) : posts.length === 0 ? (
                  <div className="text-center py-16 text-gray-400">
                    <p className="text-lg font-medium">Aucune publication pour le moment.</p>
                  </div>
              ) : (
                  posts.map((post, index) => {

                    /* ── COURS ── */
                    if (post.type === 'COURS') {
                      return <CoursCard key={`cours-${post.cours?.idCours ?? index}`} cours={post.cours} />;
                    }

                    /* ── OFFRE DE STAGE ── */
                    if (post.type === 'OFFRE_STAGE') {
                      return <OffreStageCard key={`offre-${post.offreStage?.idOffre ?? index}`} offre={post.offreStage} onPostuler={handlePostuler} />;
                    }

                    /* ── ANNONCE / PUBLICATION ── */
                    const key = post.type === 'ANNONCE'
                        ? `annonce-${post.annonce?.idAnnonce ?? index}`
                        : `pub-${post.publication?.idPublication ?? index}`;
                    return (
                        <PostCard
                            key={key}
                            post={post}
                            currentUser={currentUser}
                            onPostUpdated={fetchPosts}
                        />
                    );
                  })
              )}
            </div>

            {/* RIGHT SIDEBAR */}
            <div className="hidden lg:block lg:col-span-3">
              <SidebarRight currentUser={currentUser} />
            </div>

          </div>
        </div>

        <style>{`
          @keyframes popIn {
            from { opacity: 0; transform: scale(.75) translateY(6px); }
            to   { opacity: 1; transform: scale(1)  translateY(0);    }
          }
        `}</style>
      </div>
  );
};

export default Feed;
