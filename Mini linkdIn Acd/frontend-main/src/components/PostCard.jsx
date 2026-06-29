import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  MessageCircle, Bookmark, MoreHorizontal, Globe,
  ThumbsUp, Send, ChevronDown, Megaphone, FileText, ExternalLink, Link2, X, Flag
} from 'lucide-react';
import api from '../api';
import SignalerModal from './SignalerModal';

/* ─────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────── */
const REACTIONS = [
  { type: 'LIKE', emoji: '👍', label: "J'aime", color: '#0a66c2' },
  { type: 'LOVE', emoji: '❤️', label: 'Love', color: '#df704d' },
  { type: 'CLAP', emoji: '👏', label: 'Clap', color: '#f5a623' },
  { type: 'CELEBRATE', emoji: '🎉', label: 'Félicitations', color: '#7c3aed' },
  { type: 'BRAVO', emoji: '🏆', label: 'Bravo', color: '#16a34a' },
  { type: 'INSIGHTFUL', emoji: '💡', label: 'Instructif', color: '#ea580c' },
];

const ANNONCE_TYPE_META = {
  EXAMEN: { label: 'Examen', bg: '#fef2f2', color: '#dc2626' },
  STAGE: { label: 'Stage', bg: '#eff6ff', color: '#2563eb' },
  EVENEMENT: { label: 'Événement', bg: '#f5f3ff', color: '#7c3aed' },
  PFE: { label: 'PFE', bg: '#f0fdf4', color: '#16a34a' },
  GENERAL: { label: 'Général', bg: '#f8fafc', color: '#475569' },
};

const POST_TYPE_META = {
  PROJET: { label: 'Projet', bg: '#f0fdf4', color: '#16a34a' },
  STAGE: { label: 'Stage', bg: '#fefce8', color: '#ca8a04' },
  CERTIFICATION: { label: 'Certification', bg: '#f5f3ff', color: '#7c3aed' },
  POST: { label: 'Publication', bg: '#eff6ff', color: '#2563eb' },
};

/* ─────────────────────────────────────────
   HELPERS
───────────────────────────────────────── */
const fmtDate = (d) => {
  if (!d) return '';
  return new Date(d).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
};

const resolveUrl = (path, baseUrl = '') => {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('blob:')) return path;
  const normalized = String(path).replace(/\\/g, '/');
  if (normalized.startsWith('/images/') || normalized.startsWith('images/') || normalized.startsWith('/assets/') || normalized.startsWith('assets/')) {
    return normalized.startsWith('/') ? normalized : `/${normalized}`;
  }
  const origin = baseUrl.replace(/\/api\/?$/, '');
  if (normalized.startsWith('/')) return `${origin}${normalized}`;
  return `${origin}/${normalized}`;
};

const getInitials = (prenom, nom) =>
  `${(prenom || '?').charAt(0)}${(nom || '').charAt(0)}`.toUpperCase();

/* ─────────────────────────────────────────
   AVATAR
───────────────────────────────────────── */
function Avatar({ user, baseUrl, size = 'md' }) {
  const sz = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-11 h-11 text-sm';
  const photo = resolveUrl(user?.photoProfil || user?.profil?.photo || '', baseUrl);
  if (photo) return <img src={photo} alt="" className={`${sz} rounded-full object-cover ring-2 ring-slate-100 flex-shrink-0`} />;
  return (
    <div className={`${sz} rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white flex items-center justify-center font-bold flex-shrink-0`}>
      {getInitials(user?.prenom, user?.nom)}
    </div>
  );
}

/* ─────────────────────────────────────────
   REACTION BUBBLE
───────────────────────────────────────── */
function ReactionBubble({ onReact, myReaction }) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef(null);

  const enter = () => { clearTimeout(timerRef.current); setOpen(true); };
  const leave = () => { timerRef.current = setTimeout(() => setOpen(false), 350); };
  const pick = (type) => { onReact(type); setOpen(false); };

  const current = REACTIONS.find(r => r.type === myReaction);

  return (
    <div className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <button
        onClick={() => onReact(myReaction || 'LIKE')}
        className="flex items-center gap-1.5 px-2 sm:px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors font-semibold text-xs sm:text-sm cursor-pointer"
        style={{ color: current ? current.color : '#64748b' }}
      >
        <span className="text-base">{current ? current.emoji : '👍'}</span>
        <span>{current ? current.label : "J'aime"}</span>
      </button>

      {open && (
        <div
          className="absolute bottom-12 left-0 bg-white shadow-2xl border border-slate-100 rounded-full px-3 py-2 flex items-center gap-1 z-50"
          style={{ animation: 'popIn .15s cubic-bezier(.34,1.56,.64,1)' }}
          onMouseEnter={enter}
          onMouseLeave={leave}
        >
          {REACTIONS.map(r => (
            <button
              key={r.type}
              title={r.label}
              onClick={() => pick(r.type)}
              className="text-2xl hover:scale-150 transition-transform duration-150 px-1 leading-none"
            >
              {r.emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   REACTION SUMMARY
───────────────────────────────────────── */
function ReactionSummary({ reactions = [] }) {
  if (!reactions.length) return null;
  const counts = {};
  reactions.forEach(r => {
    const type = r.typeReaction || r.type || 'LIKE';
    counts[type] = (counts[type] || 0) + 1;
  });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const emojis = top.map(([type]) => REACTIONS.find(r => r.type === type)?.emoji).filter(Boolean);
  return (
    <span className="flex items-center gap-1">
      <span>{emojis.join('')}</span>
      <span>{reactions.length}</span>
    </span>
  );
}

/* ─────────────────────────────────────────
   COMMENT ROW
───────────────────────────────────────── */
function CommentRow({ c, baseUrl }) {
  const author = c.enseignant || c.etudiant || c.administrateur;
  return (
    <div className="flex gap-2.5 mb-3">
      <Avatar user={author} baseUrl={baseUrl} size="sm" />
      <div className="bg-white rounded-2xl px-4 py-2.5 shadow-sm border border-slate-100 flex-1 min-w-0">
        <p className="text-xs font-semibold text-slate-800">
          {author ? `${author.prenom || ''} ${author.nom || ''}`.trim() : 'Utilisateur'}
          {author?.typeUtilisateur && (
            <span className="ml-1.5 text-[10px] font-normal text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-full">
              {author.typeUtilisateur === 'ENSEIGNANT' ? 'Enseignant' : 'Étudiant'}
            </span>
          )}
        </p>
        <p className="text-sm text-slate-600 mt-0.5 break-words">{c.contenu}</p>
        {c.dateCommentaire && (
          <p className="text-[10px] text-slate-400 mt-1">{fmtDate(c.dateCommentaire)}</p>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────── */
const PostCard = ({ post, currentUser, onPostUpdated }) => {
  const baseUrl = (api.defaults?.baseURL || 'http://localhost:8083/api').replace(/\/api\/?$/, '');

  // If the post is a raw Publication/Annonce entity, normalize it into a FeedItem structure
  const normalizedPost = useMemo(() => {
    if (!post) return null;
    // If it has either annonce or publication fields, it is already a FeedItem
    if (post.annonce || post.publication) return post;

    // If it is a raw Annonce entity
    if (post.type === 'ANNONCE' || post.idAnnonce) {
      return {
        id: `annonce-${post.idAnnonce}`,
        type: 'ANNONCE',
        annonce: post,
        publication: null
      };
    }

    // Otherwise, it is a raw Publication entity
    return {
      id: `publication-${post.idPublication}`,
      type: post.type || 'POST',
      annonce: null,
      publication: post
    };
  }, [post]);

  if (!normalizedPost) return null;

  /* ── Extract data from FeedItem structure ── */
  const isAnnonce = normalizedPost.type === 'ANNONCE';

  // The actual entity object
  const annonce = normalizedPost.annonce;        // Annonce entity
  const publication = normalizedPost.publication; // Publication entity

  // Author resolution — try every possible path
  const author = isAnnonce
    ? (annonce?.enseignant || annonce?.administrateur)
    : (publication?.etudiant || publication?.enseignant || publication?.administrateur
      || normalizedPost.etudiant || normalizedPost.enseignant || normalizedPost.administrateur);

  const authorName = author
    ? `${author.prenom || ''} ${author.nom || ''}`.trim() || 'Utilisateur'
    : 'Utilisateur';

  const authorRole = author?.typeUtilisateur === 'ENSEIGNANT'
    ? (author.specialite || author.departement || 'Enseignant')
    : author?.typeUtilisateur === 'ETUDIANT'
      ? (author.filiere || author.niveauEtude || 'Étudiant')
      : 'Membre';

  const contenu = isAnnonce ? annonce?.contenu : publication?.contenu;
  const titre = isAnnonce ? annonce?.titre : null;
  const imageUrl = isAnnonce ? annonce?.imageUrl : publication?.imageUrl;
  const date = isAnnonce ? annonce?.datePublication : publication?.datePublication;

  // Clean content (strip [IMAGE]:, [FILE]:, [LINK]: markers)
  const [isExpanded, setIsExpanded] = useState(false);
  const [showSignalerModal, setShowSignalerModal] = useState(false);
  const [signalSucces, setSignalSucces] = useState('');

  const displayContent = useMemo(() => {
    return (contenu || '')
      .replace(/\[IMAGE\]:\S+/gi, '')
      .replace(/\[FILE\]:\S+\|[A-Z]+\|[^\n\r]*/gi, '')
      .replace(/\[LINK\]:\S+/gi, '')
      .replace(/\[PROJECT\]:\d+\|[^\n\r]+/gi, '')
      .trim();
  }, [contenu]);

  const shouldTruncate = displayContent.length > 250;
  const displayText = isExpanded ? displayContent : (shouldTruncate ? `${displayContent.substring(0, 250)}...` : displayContent);

  // Extract embedded image from content
  const embeddedImageUrl = useMemo(() => {
    const matchImage = (contenu || '').match(/\[IMAGE\]:(\S+)/i);
    if (matchImage) return resolveUrl(matchImage[1], baseUrl);

    const matchFileImage = (contenu || '').match(/\[FILE\]:(\S+)\|IMAGE\|[^\n\r]*/i);
    if (matchFileImage) return resolveUrl(matchFileImage[1], baseUrl);

    return null;
  }, [contenu, baseUrl]);

  const resolvedImage = imageUrl
    ? resolveUrl(imageUrl, baseUrl)
    : embeddedImageUrl;

  // Extract embedded file from content (url|type|name)
  const embeddedFile = useMemo(() => {
    const match = (contenu || '').match(/\[FILE\]:(\S+)\|([A-Z0-9]+)\|([^\n\r]*)/i);
    if (!match) return null;
    const [_, fileUrl, fileType, fileName] = match;
    if (fileType === 'IMAGE') return null; // Handled by embeddedImageUrl
    return {
      url: resolveUrl(fileUrl, baseUrl),
      type: fileType,
      name: fileName || 'Document joint'
    };
  }, [contenu, baseUrl]);

  // Extract embedded link from content
  const embeddedLink = useMemo(() => {
    const match = (contenu || '').match(/\[LINK\]:(\S+)/i);
    return match ? match[1] : null;
  }, [contenu]);

  // Type badge
  const typeMeta = isAnnonce
    ? (ANNONCE_TYPE_META[annonce?.type] || ANNONCE_TYPE_META.GENERAL)
    : (POST_TYPE_META[publication?.type] || POST_TYPE_META.POST);

  /* ── Reactions ── */
  const [reactions, setReactions] = useState(isAnnonce ? (annonce?.reactions || []) : []);
  const [localLikes, setLocalLikes] = useState(publication?.nbLikes || 0);
  const [myReaction, setMyReaction] = useState(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const userId = currentUser?.id || currentUser?.idUtilisateur;

  useEffect(() => {
    if (isAnnonce) {
      const reaction = reactions.find(
        r => r.utilisateur?.idUtilisateur === userId || r.utilisateur?.id === userId
      )?.type || null;
      setMyReaction(reaction);
      const fetchPubReactions = async () => {
        try {
          const res = await api.get(`/publications/${publication.idPublication}/reactions`);
          const allReactions = res.data || [];
          setReactions(allReactions);
          setLocalLikes(allReactions.length);
          const mine = allReactions.find(r => r.utilisateur?.idUtilisateur === userId || r.utilisateur?.id === userId);
          setMyReaction(mine ? (mine.typeReaction || mine.type) : null);
        } catch (err) {
          console.error("Error fetching pub reactions", err);
        }
      };
      fetchPubReactions();
    }
  }, [publication?.idPublication, isAnnonce, userId]);

  const reactionCounts = useMemo(() => {
    const counts = {};
    reactions.forEach(r => {
      const type = r.typeReaction || r.type || 'LIKE';
      counts[type] = (counts[type] || 0) + 1;
    });
    return counts;
  }, [reactions]);

  const tooltipText = useMemo(() => {
    if (!reactions || reactions.length === 0) return '';
    return Object.entries(reactionCounts)
      .map(([type, count]) => {
        const found = REACTIONS.find(react => react.type === type);
        return `${found ? found.emoji : '👍'} ${count}`;
      })
      .join('  ');
  }, [reactionCounts, reactions]);

  const handleReact = async (type) => {
    try {
      if (isAnnonce) {
        await api.post('/reactions', {
          annonceId: annonce.idAnnonce,
          userId,
          type,
        });
        // Optimistic update for Annonce
        const exists = reactions.find(r =>
          (r.utilisateur?.idUtilisateur === userId || r.utilisateur?.id === userId)
        );
        if (exists) {
          if (exists.type === type) {
            setReactions(prev => prev.filter(r =>
              r.utilisateur?.idUtilisateur !== userId && r.utilisateur?.id !== userId
            ));
            setMyReaction(null);
          } else {
            setReactions(prev => prev.map(r =>
              (r.utilisateur?.idUtilisateur === userId || r.utilisateur?.id === userId)
                ? { ...r, type }
                : r
            ));
            setMyReaction(type);
          }
        } else {
          const newReaction = {
            id: Date.now(),
            type,
            utilisateur: { idUtilisateur: userId, prenom: currentUser?.prenom, nom: currentUser?.nom }
          };
          setReactions(prev => [...prev, newReaction]);
          setMyReaction(type);
        }
      } else {
        // Publication: use the NEW toggle endpoint
        const res = await api.post(`/publications/${publication.idPublication}/like?userId=${userId}&type=${type}`);

        // The endpoint returns the list of reactions after toggle
        const updatedReactions = res.data || [];
        setReactions(updatedReactions);
        setLocalLikes(updatedReactions.length);

        const mine = updatedReactions.find(r => r.utilisateur?.idUtilisateur === userId || r.utilisateur?.id === userId);
        setMyReaction(mine ? (mine.typeReaction || mine.type) : null);
      }
    } catch (err) {
      console.error('Reaction error:', err);
    }
  };

  /* ── Comments ── */
  const initComments = isAnnonce
    ? (annonce?.commentaires || [])
    : (publication?.commentaires || []);

  const [comments, setComments] = useState(initComments);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleToggleComments = async () => {
    const next = !showComments;
    setShowComments(next);
    // If opening and we had none loaded, re-fetch from API
    if (next && comments.length === 0 && !isAnnonce && publication?.idPublication) {
      try {
        const res = await api.get('/commentaires');
        const filtered = (res.data || []).filter(
          c => c.publication?.idPublication === publication.idPublication
        );
        setComments(filtered);
      } catch (err) { console.error(err); }
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim() || submitting) return;
    setSubmitting(true);

    try {
      const userType = currentUser?.typeUtilisateur || currentUser?.role || '';
      const isEtudiant = userType === 'ETUDIANT' || userType === 'ROLE_ETUDIANT';
      const isEnseignant = userType === 'ENSEIGNANT' || userType === 'ROLE_ENSEIGNANT';

      if (isAnnonce) {
        // POST /api/commentaires with annonce reference
        const payload = {
          contenu: commentText,
          dateCommentaire: new Date().toISOString(),
          annonce: { idAnnonce: annonce.idAnnonce },
          ...(isEtudiant ? { etudiant: { idUtilisateur: userId } } : {}),
          ...(isEnseignant ? { enseignant: { idUtilisateur: userId } } : {}),
        };
        const res = await api.post('/commentaires', payload);
        setComments(prev => [...prev, {
          ...res.data,
          // enrich optimistically if backend doesn't return full user
          enseignant: isEnseignant ? { idUtilisateur: userId, prenom: currentUser?.prenom, nom: currentUser?.nom, typeUtilisateur: 'ENSEIGNANT', photoProfil: currentUser?.photoProfil, profil: currentUser?.profil } : res.data?.enseignant,
          etudiant: isEtudiant ? { idUtilisateur: userId, prenom: currentUser?.prenom, nom: currentUser?.nom, typeUtilisateur: 'ETUDIANT', photoProfil: currentUser?.photoProfil, profil: currentUser?.profil } : res.data?.etudiant,
        }]);
      } else {
        // POST via etudiant endpoint
        if (isEtudiant) {
          const res = await api.post(
            `/etudiants/${userId}/publications/${publication.idPublication}/commentaires`,
            commentText,
            { headers: { 'Content-Type': 'text/plain' } }
          );
          setComments(prev => [...prev, {
            ...res.data,
            etudiant: { idUtilisateur: userId, prenom: currentUser?.prenom, nom: currentUser?.nom, typeUtilisateur: 'ETUDIANT', photoProfil: currentUser?.photoProfil, profil: currentUser?.profil },
          }]);
        } else {
          // Enseignant commenting on a publication
          const payload = {
            contenu: commentText,
            dateCommentaire: new Date().toISOString(),
            publication: { idPublication: publication.idPublication },
            enseignant: { idUtilisateur: userId },
          };
          const res = await api.post('/commentaires', payload);
          setComments(prev => [...prev, {
            ...res.data,
            enseignant: { idUtilisateur: userId, prenom: currentUser?.prenom, nom: currentUser?.nom, typeUtilisateur: 'ENSEIGNANT', photoProfil: currentUser?.photoProfil, profil: currentUser?.profil },
          }]);
        }
      }
      setCommentText('');
    } catch (err) {
      console.error('Comment error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Save ── */
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!userId) return;
    const checkSaved = async () => {
      try {
        const res = await api.get(`/saved/${userId}`);
        const list = res.data || [];
        const isThisSaved = list.some(s => {
          if (!s) return false;
          const sType = String(s.type).toUpperCase();
          const sIdItem = String(s.idItem);
          if (isAnnonce) {
            const targetId = String(annonce?.idAnnonce || annonce?.id || '');
            return sType === 'OFFRE' && sIdItem === targetId;
          } else {
            const targetId = String(publication?.idPublication || publication?.id || '');
            return sType === 'POST' && sIdItem === targetId;
          }
        });
        setSaved(isThisSaved);
      } catch (err) {
        console.error("Error checking saved state", err);
      }
    };
    checkSaved();
  }, [userId, isAnnonce, annonce?.idAnnonce, annonce?.id, publication?.idPublication, publication?.id]);

  const handleToggleSave = async () => {
    if (!userId) return;
    try {
      const type = isAnnonce ? 'OFFRE' : 'POST';
      const idItem = isAnnonce ? (annonce?.idAnnonce || annonce?.id) : (publication?.idPublication || publication?.id);
      await api.post('/saved/toggle', {
        type,
        idItem,
        idUtilisateur: userId
      });
      setSaved(prev => !prev);
      if (onPostUpdated) onPostUpdated();
    } catch (err) {
      console.error("Error toggling save state", err);
    }
  };

  /* ── Owner & Admin ── */
  const isOwner = author && String(author.idUtilisateur) === String(userId);
  const userType = (currentUser?.typeUtilisateur || currentUser?.role || '').toUpperCase();
  const isAdmin = userType.includes('ADMIN');
  const isOwnerOrAdmin = isOwner || isAdmin;

  /* ── Menu & Edit States ── */
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(contenu || '');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    setEditContent(contenu || '');
  }, [contenu]);

  const handleDelete = async () => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette publication ?')) return;
    try {
      if (isAnnonce) {
        await api.delete(`/annonces/${annonce?.idAnnonce || annonce?.id}`);
      } else {
        await api.delete(`/publications/${publication?.idPublication || publication?.id}`);
      }
      if (onPostUpdated) onPostUpdated();
    } catch (err) {
      console.error('Erreur suppression:', err);
      alert('Impossible de supprimer la publication.');
    }
  };

  const handleUpdate = async () => {
    if (!editContent.trim() || updating) return;
    setUpdating(true);
    try {
      if (isAnnonce) {
        await api.put(`/annonces/${annonce?.idAnnonce || annonce?.id}`, {
          ...annonce,
          contenu: editContent
        });
      } else {
        await api.put(`/publications/${publication?.idPublication || publication?.id}`, {
          ...publication,
          contenu: editContent
        });
      }
      setIsEditing(false);
      if (onPostUpdated) onPostUpdated();
    } catch (err) {
      console.error('Erreur modification:', err);
      alert('Impossible de modifier la publication.');
    } finally {
      setUpdating(false);
    }
  };

  /* ─────────── RENDER ─────────── */
  return (
    <article className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-4 shadow-sm hover:shadow-md transition-shadow duration-200">

      {/* ── Header ── */}
      <div className="flex items-start justify-between px-5 pt-5 pb-3">
        <div className="flex gap-3">
          <Avatar user={author} baseUrl={baseUrl} />
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-slate-900 leading-tight text-sm">
                {authorName}
              </p>
              {isAnnonce && (
                <span className="flex items-center gap-1 text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                  <Megaphone size={9} /> Annonce
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{authorRole}</p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Globe size={10} /> {fmtDate(date)}
              </span>
              <span
                className="text-[11px] px-2 py-0.5 rounded-full font-medium"
                style={{ background: typeMeta.bg, color: typeMeta.color }}
              >
                {typeMeta.label}
              </span>
            </div>
          </div>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowMenu(v => !v)}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <MoreHorizontal size={17} />
          </button>

          {showMenu && (
            <>
              {/* Backdrop to close menu */}
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 mt-1 w-44 bg-white border border-slate-150 rounded-xl shadow-lg py-1.5 z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                {isOwnerOrAdmin ? (
                  <>
                    <button
                      onClick={() => {
                        setIsEditing(true);
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2 transition-colors duration-150 cursor-pointer"
                    >
                      ✏️ Modifier
                    </button>
                    <button
                      onClick={() => {
                        handleDelete();
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors duration-150 cursor-pointer"
                    >
                      🗑️ Supprimer
                    </button>
                  </>
                ) : (
                  <div className="px-4 py-2 text-xs text-slate-400 italic">
                    Aucune action admin/owner
                  </div>
                )}
                {!isOwnerOrAdmin && !isAnnonce && (
                    <button
                      onClick={() => { setShowSignalerModal(true); setShowMenu(false); }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors duration-150 cursor-pointer"
                    >
                      <Flag size={14} />
                      Signaler
                    </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Body ── */}
      <div className="px-5 pb-4">
        {titre && (
          <h2 className="text-base font-bold text-slate-900 mb-2">{titre}</h2>
        )}
        {displayContent && (
          <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">
            {displayText}
            {shouldTruncate && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-blue-600 font-bold hover:underline ml-1.5 focus:outline-none inline-block cursor-pointer bg-transparent border-none p-0 align-baseline"
              >
                {isExpanded ? 'Voir moins' : 'Voir plus'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Image ── */}
      {resolvedImage && (
        <div className="mx-4 mb-4 rounded-xl overflow-hidden border border-slate-100">
          <img
            src={resolvedImage}
            alt=""
            className="w-full max-h-[420px] object-cover"
            onError={e => { e.target.style.display = 'none'; }}
          />
        </div>
      )}

      {/* ── Link Attachment (embeddedLink) ── */}
      {embeddedLink && (
        <div className="mx-4 mb-4">
          <a
            href={embeddedLink.startsWith('http') ? embeddedLink : `https://${embeddedLink}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-100 bg-gradient-to-r from-blue-50/50 to-indigo-50/30 hover:from-blue-50/80 hover:to-indigo-50/60 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Link2 size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 tracking-wider uppercase">Lien partagé</p>
                <p className="text-sm font-bold text-slate-800 truncate mt-0.5 group-hover:text-blue-600 transition-colors duration-300">{embeddedLink}</p>
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-white text-slate-400 group-hover:text-blue-600 group-hover:bg-blue-50 flex items-center justify-center shadow-sm flex-shrink-0 transition-all duration-300">
              <ExternalLink size={16} />
            </div>
          </a>
        </div>
      )}

      {/* ── File Attachment (embeddedFile) ── */}
      {embeddedFile && (
        <div className="mx-4 mb-4">
          <a
            href={embeddedFile.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-100 bg-gradient-to-r from-purple-50/40 to-slate-50/50 hover:from-purple-50/70 hover:to-slate-50/80 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-600 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <FileText size={20} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full tracking-wider uppercase">{embeddedFile.type}</span>
                  <p className="text-xs font-semibold text-slate-400">Document joint</p>
                </div>
                <p className="text-sm font-bold text-slate-800 truncate mt-1 group-hover:text-purple-600 transition-colors duration-300">{embeddedFile.name}</p>
              </div>
            </div>
            <div className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-100 text-xs font-extrabold text-slate-700 group-hover:text-purple-600 group-hover:bg-purple-50 shadow-sm flex-shrink-0 transition-all duration-300">
              Ouvrir
            </div>
          </a>
        </div>
      )}

      {/* ── Stats bar ── */}
      {(reactions.length > 0 || comments.length > 0) && (
        <div className="px-5 py-2 flex justify-between items-center text-xs text-slate-400 border-t border-slate-100">
          <div
            className="relative flex items-center gap-1 cursor-pointer"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          >
            {showTooltip && tooltipText && (
              <div className="absolute bottom-full mb-1 left-0 bg-gray-800 text-white rounded-lg px-3 py-2 text-sm whitespace-nowrap z-50 shadow-md">
                {tooltipText}
              </div>
            )}
            <ReactionSummary reactions={reactions} />
          </div>
          {comments.length > 0 && (
            <button
              onClick={handleToggleComments}
              className="hover:underline hover:text-slate-600 transition-colors"
            >
              {comments.length} commentaire{comments.length > 1 ? 's' : ''}
            </button>
          )}
        </div>
      )}

      {/* ── Action bar ── */}
      <div className="border-t border-slate-100 px-2 sm:px-3 py-1.5 flex items-center justify-around flex-wrap gap-1">
        <ReactionBubble onReact={handleReact} myReaction={myReaction} />

        <button
          onClick={handleToggleComments}
          className="flex items-center gap-1.5 px-2 sm:px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-600 font-semibold text-xs sm:text-sm cursor-pointer"
        >
          <MessageCircle size={16} />
          <span>Commenter</span>
        </button>

        <button
          onClick={handleToggleSave}
          className={`flex items-center gap-1.5 px-2 sm:px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors font-semibold text-xs sm:text-sm cursor-pointer ${saved ? 'text-blue-600' : 'text-slate-600'}`}
        >
          <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
          <span>Enregistrer</span>
        </button>
      </div>

      {/* ── Comments section ── */}
      {showComments && (
        <div className="bg-slate-50 border-t border-slate-100 px-5 py-4">

          {comments.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-2 mb-3">
              Aucun commentaire — soyez le premier !
            </p>
          )}

          {comments.map((c, i) => (
            <CommentRow key={c.idCommentaire || i} c={c} baseUrl={baseUrl} />
          ))}

          {/* Input */}
          <div className="flex gap-2.5 mt-2">
            <Avatar user={currentUser} baseUrl={baseUrl} size="sm" />
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                placeholder="Ajouter un commentaire…"
                className="flex-1 bg-white border border-slate-200 rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition min-w-0"
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmitComment()}
              />
              <button
                onClick={handleSubmitComment}
                disabled={submitting || !commentText.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-4 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 flex-shrink-0"
              >
                <Send size={13} />
                {submitting ? '...' : 'Publier'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {isEditing && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden transform scale-100 transition-all duration-300">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>✏️</span> Modifier la publication
              </h3>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              <textarea
                rows={6}
                className="w-full p-4 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition text-sm leading-relaxed text-slate-700 resize-none"
                placeholder="De quoi voulez-vous parler ?"
                value={editContent}
                onChange={e => setEditContent(e.target.value)}
              />
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={handleUpdate}
                disabled={updating || !editContent.trim()}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-xl text-xs font-extrabold shadow-sm transition-all duration-150 cursor-pointer"
              >
                {updating ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {signalSucces && (
        <div className="fixed bottom-4 right-4 z-50 bg-green-600 text-white px-4 py-3 rounded-xl shadow-lg text-sm animate-fadeInUp">
          {signalSucces}
        </div>
      )}

      {showSignalerModal && (
        <SignalerModal
          publication={publication}
          onClose={() => setShowSignalerModal(false)}
          onSuccess={(msg) => {
            setSignalSucces(msg);
            setShowSignalerModal(false);
            setTimeout(() => setSignalSucces(''), 4000);
          }}
        />
      )}
    </article>
  );
};

class PostCardErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("PostCard Crash:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-4 text-sm">
          <strong>Erreur d'affichage de la publication :</strong> {this.state.error?.message}
        </div>
      );
    }
    return this.props.children;
  }
}

const PostCardWrapper = (props) => (
  <PostCardErrorBoundary>
    <PostCard {...props} />
  </PostCardErrorBoundary>
);

export default PostCardWrapper;
