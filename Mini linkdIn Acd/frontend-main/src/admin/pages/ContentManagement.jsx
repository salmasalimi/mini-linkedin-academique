import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import { Trash2, FileText, MessageSquare, Network, Search, AlertCircle, Eye, Heart, Smile } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import Pagination from '../components/Pagination';
import SkeletonRow from '../components/SkeletonRow';
import Badge from '../components/Badge';

// Modal component for viewing details
const ViewModal = ({ isOpen, title, content, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:bg-gray-200 rounded-full transition-colors">
            &times;
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {content}
        </div>
        <div className="p-4 border-t border-gray-100 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-semibold transition-colors">
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

const ContentManagement = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('POSTS');
  const [posts, setPosts] = useState([]);
  const [commentaires, setCommentaires] = useState([]);
  const [projets, setProjets] = useState([]);
  const [reactions, setReactions] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [reactionsCount, setReactionsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Hooks
  const { toasts, addToast, removeToast } = useToast();
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', desc: '', action: null, color: '' });
  
  // View Modal state
  const [viewModal, setViewModal] = useState({ isOpen: false, title: '', content: null });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resPosts, resComments, resProjets, resReactions, resReactionsCount, resGroupes] = await Promise.all([
        api.get('/admin/posts').catch(() => ({ data: [] })),
        api.get('/admin/commentaires').catch(() => ({ data: [] })),
        api.get('/admin/projets').catch(() => ({ data: [] })),
        api.get('/admin/reactions').catch(() => ({ data: [] })),
        api.get('/admin/reactions/count').catch(() => ({ data: 0 })),
        api.get('/admin/groupes').catch(() => ({ data: [] }))
      ]);
      setPosts(resPosts.data || []);
      setCommentaires(resComments.data || []);
      setProjets(resProjets.data || []);
      setReactions(resReactions.data || []);
      setGroupes(resGroupes.data || []);
      setReactionsCount(typeof resReactionsCount.data === 'number' ? resReactionsCount.data : (resReactionsCount.data || 0));
    } catch (err) {
      addToast('Erreur lors du chargement des contenus.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // DELETE Handlers
  const openDeleteConfirm = (id, type) => {
    let actionFn = null;
    let url = '';
    let itemName = '';
    
    if (type === 'post') { url = `/admin/posts/${id}`; itemName = 'la publication'; }
    else if (type === 'commentaire') { url = `/admin/commentaires/${id}`; itemName = 'le commentaire'; }
    else if (type === 'projet') { url = `/admin/projets/${id}`; itemName = 'le projet'; }
    else if (type === 'reaction') { url = `/admin/reactions/${id}`; itemName = 'la réaction'; }
    else if (type === 'groupe') { url = `/admin/groupes/${id}`; itemName = 'le groupe'; }

    setConfirmModal({
      isOpen: true,
      title: `Supprimer ${itemName}`,
      desc: `Voulez-vous vraiment supprimer ${itemName} #${id} ? Cette action est irréversible.`,
      color: 'bg-red-600 hover:bg-red-700',
      action: async () => {
        try {
          await api.delete(url);
          addToast(`${itemName} supprimé(e) avec succès.`, 'success');
          fetchData();
        } catch (err) {
          addToast(`Erreur lors de la suppression.`, 'error');
        }
        setConfirmModal({ ...confirmModal, isOpen: false });
      }
    });
  };

  // Utilities
  const cleanContent = (text) => {
    if (!text) return '';
    return text.replace(/\[LINK\]:/g, '')
               .replace(/\[FILE\]:/g, '')
               .replace(/\[PROJECT\]:/g, '')
               .trim();
  };

  const truncateText = (text, maxLength) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const getAuthor = (obj) => {
    if (obj.utilisateur) return `${obj.utilisateur.prenom} ${obj.utilisateur.nom}`;
    if (obj.etudiant) return `${obj.etudiant.prenom} ${obj.etudiant.nom}`;
    if (obj.enseignant) return `${obj.enseignant.prenom} ${obj.enseignant.nom}`;
    if (obj.administrateur) return `${obj.administrateur.prenom} ${obj.administrateur.nom}`;
    return 'Utilisateur Inconnu';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const getPostTypeBadge = (type) => {
    switch (type) {
      case 'POST': return <Badge type="primary" label="Post" />;
      case 'PROJET': return <Badge type="purple" label="Projet" />;
      case 'CERTIFICATION': return <Badge type="success" label="Certification" />;
      case 'STAGE': return <Badge type="warning" label="Stage" />;
      case 'EVENEMENT': return <Badge type="warning" label="Événement" />;
      case 'COURS': return <Badge type="info" label="Cours" />;
      default: return <Badge type="primary" label={type || 'POST'} />;
    }
  };

  const getReactionEmoji = (type) => {
    switch (type) {
      case 'LIKE': return '👍';
      case 'LOVE': return '❤️';
      case 'CELEBRATE': return '🎉';
      case 'SUPPORT': return '🤝';
      case 'INSIGHTFUL': return '💡';
      case 'FUNNY': return '😂';
      default: return '👍';
    }
  };

  // Filter Data
  const getFilteredData = () => {
    const searchLower = searchTerm.toLowerCase();
    switch (activeTab) {
      case 'POSTS':
        return posts.filter(p => cleanContent(p.contenu).toLowerCase().includes(searchLower) || getAuthor(p).toLowerCase().includes(searchLower));
      case 'COMMENTAIRES':
        return commentaires.filter(c => (c.contenu && c.contenu.toLowerCase().includes(searchLower)));
      case 'PROJETS':
        return projets.filter(pr => 
          (pr.titre && pr.titre.toLowerCase().includes(searchLower)) || 
          (pr.description && pr.description.toLowerCase().includes(searchLower)) ||
          (pr.technologies && pr.technologies.toLowerCase().includes(searchLower))
        );
      case 'REACTIONS':
        return reactions.filter(r => 
          (r.nomUtilisateur && r.nomUtilisateur.toLowerCase().includes(searchLower)) ||
          (r.typeReaction && r.typeReaction.toLowerCase().includes(searchLower))
        );
      case 'GROUPES':
        return groupes.filter(g =>
          (g.nom && g.nom.toLowerCase().includes(searchLower)) ||
          (g.description && g.description.toLowerCase().includes(searchLower))
        );
      default: return [];
    }
  };

  const getReactionBadge = (type) => {
    switch (type) {
      case 'LIKE': return <Badge type="info" label="👍 LIKE" />;
      case 'LOVE': return <Badge type="danger" label="❤️ LOVE" />;
      case 'CLAP': return <Badge type="warning" label="👏 CLAP" />;
      case 'CELEBRATE': return <Badge type="purple" label="🎉 CELEBRATE" />;
      case 'BRAVO': return <Badge type="success" label="🏆 BRAVO" />;
      case 'INSIGHTFUL': return <Badge type="orange" label="💡 INSIGHTFUL" />;
      default: return <Badge type="gray" label={type} />;
    }
  };

  const reactionStats = useMemo(() => {
    const stats = { LIKE: 0, LOVE: 0, CLAP: 0, CELEBRATE: 0, BRAVO: 0 };
    reactions.forEach(r => {
      const type = r.typeReaction;
      if (stats[type] !== undefined) {
        stats[type]++;
      }
    });
    return stats;
  }, [reactions]);

  const filteredData = getFilteredData();
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const currentData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // View Modals Content
  const openPostModal = (post) => {
    setViewModal({
      isOpen: true,
      title: `Publication #${post.idPublication}`,
      content: (
        <div className="space-y-4">
          <div className="flex justify-between border-b pb-2">
            <span className="font-semibold text-gray-500">Auteur</span>
            <span className="text-gray-900">{getAuthor(post)}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="font-semibold text-gray-500">Date</span>
            <span className="text-gray-900">{formatDate(post.datePublication)}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="font-semibold text-gray-500">Type</span>
            <span>{getPostTypeBadge(post.type)}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="font-semibold text-gray-500">Likes / Commentaires</span>
            <span className="text-gray-900">{post.nbLikes || 0} ❤️ / {post.commentaires ? post.commentaires.length : 0} 💬</span>
          </div>
          <div>
            <span className="font-semibold text-gray-500 block mb-2">Contenu :</span>
            <div className="p-4 bg-gray-50 rounded-lg text-gray-800 whitespace-pre-wrap">
              {cleanContent(post.contenu) || <em className="text-gray-400">Aucun texte</em>}
            </div>
          </div>
        </div>
      )
    });
  };

  const openProjetModal = (projet) => {
    setViewModal({
      isOpen: true,
      title: `Projet #${projet.idProjet} : ${projet.titre}`,
      content: (
        <div className="space-y-4">
          <div className="flex justify-between border-b pb-2">
            <span className="font-semibold text-gray-500">Catégorie</span>
            <span><Badge type="info" label={projet.categorie || 'Non spécifié'} /></span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="font-semibold text-gray-500">Statut</span>
            <span><Badge type={projet.statut === 'TERMINE' ? 'success' : projet.statut === 'EN_PAUSE' ? 'warning' : 'primary'} label={projet.statut || 'EN COURS'} /></span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="font-semibold text-gray-500">Technologies</span>
            <span className="text-gray-900">{projet.technologies || 'N/A'}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="font-semibold text-gray-500">Membres</span>
            <span className="text-gray-900">{projet.membres || 1}</span>
          </div>
          <div>
            <span className="font-semibold text-gray-500 block mb-2">Description :</span>
            <div className="p-4 bg-gray-50 rounded-lg text-gray-800 whitespace-pre-wrap">
              {projet.description || <em className="text-gray-400">Aucune description</em>}
            </div>
          </div>
        </div>
      )
    });
  };

  return (
    <div className="animate-fadeInUp">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contenus</h1>
          <p className="text-sm text-gray-500 mt-1">Gérez les publications, commentaires, projets, réactions et groupes.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Tabs Headers */}
        <div className="flex border-b border-gray-200 overflow-x-auto">
          <button 
            className={`flex-1 min-w-[150px] py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${activeTab === 'POSTS' ? 'text-linkedin-blue border-b-2 border-linkedin-blue bg-blue-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            onClick={() => { setActiveTab('POSTS'); setCurrentPage(1); setSearchTerm(''); }}
          >
            <FileText size={18} /> Publications ({posts.length})
          </button>
          <button 
            className={`flex-1 min-w-[150px] py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${activeTab === 'COMMENTAIRES' ? 'text-green-600 border-b-2 border-green-600 bg-green-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            onClick={() => { setActiveTab('COMMENTAIRES'); setCurrentPage(1); setSearchTerm(''); }}
          >
            <MessageSquare size={18} /> Commentaires ({commentaires.length})
          </button>
          <button 
            className={`flex-1 min-w-[150px] py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${activeTab === 'PROJETS' ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            onClick={() => { setActiveTab('PROJETS'); setCurrentPage(1); setSearchTerm(''); }}
          >
            <Network size={18} /> Projets ({projets.length})
          </button>
          <button 
            className={`flex-1 min-w-[150px] py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${activeTab === 'REACTIONS' ? 'text-orange-500 border-b-2 border-orange-500 bg-orange-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            onClick={() => { setActiveTab('REACTIONS'); setCurrentPage(1); setSearchTerm(''); }}
          >
            <Smile size={18} /> Réactions ({reactionsCount})
          </button>
          <button 
            className={`flex-1 min-w-[150px] py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${activeTab === 'GROUPES' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            onClick={() => { setActiveTab('GROUPES'); setCurrentPage(1); setSearchTerm(''); }}
          >
            <Network size={18} /> Groupes ({groupes.length})
          </button>
        </div>

        {/* Toolbar (Search) */}
        <div className="p-4 border-b border-gray-100 bg-gray-50/30">
          <div className="relative max-w-md">
            <Search size={18} className="absolute top-1/2 left-3 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder={`Rechercher dans les ${activeTab.toLowerCase()}...`}
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-linkedin-blue focus:ring-1 focus:ring-linkedin-blue transition-all"
            />
          </div>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'POSTS' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    <th className="p-4 w-16">ID</th>
                    <th className="p-4 w-1/3">Contenu</th>
                    <th className="p-4">Auteur</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Date</th>
                    <th className="p-4 text-center">Likes</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {loading ? <><SkeletonRow columns={7}/><SkeletonRow columns={7}/></> : currentData.length > 0 ? currentData.map((p) => (
                    <tr key={p.idPublication} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 font-medium text-gray-500">#{p.idPublication}</td>
                      <td className="p-4 text-gray-900">
                        <div className="line-clamp-2" title={cleanContent(p.contenu)}>{truncateText(cleanContent(p.contenu), 80) || <span className="text-gray-400 italic">Sans texte</span>}</div>
                      </td>
                      <td className="p-4 text-gray-600 font-medium">{getAuthor(p)}</td>
                      <td className="p-4">{getPostTypeBadge(p.type)}</td>
                      <td className="p-4 text-gray-500">{formatDate(p.datePublication)}</td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1 text-gray-500">
                          <Heart size={14} className="text-red-400" /> {p.nbLikes || 0}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openPostModal(p)} className="p-2 text-gray-500 hover:text-linkedin-blue hover:bg-blue-50 rounded-lg transition-all" title="Voir l'aperçu"><Eye size={18} /></button>
                          <button onClick={() => openDeleteConfirm(p.idPublication, 'post')} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Supprimer"><Trash2 size={18} /></button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="7" className="p-12 text-center text-gray-500"><AlertCircle className="mx-auto mb-2 opacity-50" size={32}/>Aucune publication trouvée.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'COMMENTAIRES' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    <th className="p-4 w-16">ID</th>
                    <th className="p-4 w-1/3">Commentaire</th>
                    <th className="p-4">Lié à</th>
                    <th className="p-4">Auteur</th>
                    <th className="p-4">Date</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {loading ? <><SkeletonRow columns={6}/><SkeletonRow columns={6}/></> : currentData.length > 0 ? currentData.map((c) => (
                    <tr key={c.idCommentaire} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 font-medium text-gray-500">#{c.idCommentaire}</td>
                      <td className="p-4 text-gray-900">
                        <div className="line-clamp-2" title={c.contenu}>{truncateText(c.contenu, 100) || <span className="text-gray-400 italic">Vide</span>}</div>
                      </td>
                      <td className="p-4 text-linkedin-blue hover:underline cursor-pointer font-medium" onClick={() => c.publication && openPostModal(c.publication)}>
                        {c.publication ? `Post #${c.publication.idPublication}` : (c.id_publication ? `Post #${c.id_publication}` : 'N/A')}
                      </td>
                      <td className="p-4 text-gray-600 font-medium">{getAuthor(c)}</td>
                      <td className="p-4 text-gray-500">{formatDate(c.dateCreation || c.dateCommentaire)}</td>
                      <td className="p-4 text-right">
                        <button onClick={() => openDeleteConfirm(c.idCommentaire, 'commentaire')} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Supprimer le commentaire"><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="6" className="p-12 text-center text-gray-500"><AlertCircle className="mx-auto mb-2 opacity-50" size={32}/>Aucun commentaire trouvé.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'PROJETS' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    <th className="p-4 w-16">ID</th>
                    <th className="p-4 w-1/4">Titre</th>
                    <th className="p-4">Technologies</th>
                    <th className="p-4 text-center">Catégorie</th>
                    <th className="p-4 text-center">Statut</th>
                    <th className="p-4 text-center">Membres</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {loading ? <><SkeletonRow columns={7}/><SkeletonRow columns={7}/></> : currentData.length > 0 ? currentData.map((pr) => (
                    <tr key={pr.idProjet} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 font-medium text-gray-500">#{pr.idProjet}</td>
                      <td className="p-4 text-gray-900 font-semibold">{pr.titre || <span className="text-gray-400 italic text-sm font-normal">Sans titre</span>}</td>
                      <td className="p-4 text-gray-600">
                        <div className="truncate w-32" title={pr.technologies}>{pr.technologies || <span className="text-gray-400 italic">N/A</span>}</div>
                      </td>
                      <td className="p-4 text-center">
                        <Badge type={pr.categorie === 'WEB' ? 'info' : pr.categorie === 'MOBILE' ? 'purple' : pr.categorie === 'IA' ? 'primary' : 'secondary'} label={pr.categorie || 'N/A'} />
                      </td>
                      <td className="p-4 text-center">
                        <Badge type={pr.statut === 'TERMINE' ? 'success' : pr.statut === 'EN_PAUSE' ? 'warning' : 'primary'} label={pr.statut || 'EN COURS'} />
                      </td>
                      <td className="p-4 text-center font-medium text-gray-700">{pr.membres || 1}</td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openProjetModal(pr)} className="p-2 text-gray-500 hover:text-linkedin-blue hover:bg-blue-50 rounded-lg transition-all" title="Voir l'aperçu"><Eye size={18} /></button>
                          <button onClick={() => openDeleteConfirm(pr.idProjet, 'projet')} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Supprimer le projet"><Trash2 size={18} /></button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="7" className="p-12 text-center text-gray-500"><AlertCircle className="mx-auto mb-2 opacity-50" size={32}/>Aucun projet trouvé.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'REACTIONS' && (
            <div className="p-4 space-y-4">
              {/* Stats Bar */}
              <div className="grid grid-cols-5 gap-4 p-4 bg-gray-50 border border-gray-200 rounded-xl text-center text-sm font-semibold text-gray-700">
                <div>👍 LIKE : <span className="text-blue-600 font-bold">{reactionStats.LIKE}</span></div>
                <div>❤️ LOVE : <span className="text-red-600 font-bold">{reactionStats.LOVE}</span></div>
                <div>👏 CLAP : <span className="text-yellow-600 font-bold">{reactionStats.CLAP}</span></div>
                <div>🎉 CELEBRATE : <span className="text-purple-600 font-bold">{reactionStats.CELEBRATE}</span></div>
                <div>🏆 BRAVO : <span className="text-green-600 font-bold">{reactionStats.BRAVO}</span></div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto border border-gray-100 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                      <th className="p-4 w-16">ID</th>
                      <th className="p-4">Type</th>
                      <th className="p-4">Utilisateur</th>
                      <th className="p-4">Publication Liée</th>
                      <th className="p-4">Date</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {loading ? <><SkeletonRow columns={6}/><SkeletonRow columns={6}/></> : reactions.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="p-12 text-center text-gray-500">
                          <Smile className="mx-auto mb-2 opacity-50" size={32} />
                          <p className="font-medium text-gray-900 mb-1">Aucune réaction pour le moment</p>
                          <p className="text-sm">Les réactions apparaîtront ici prochainement.</p>
                        </td>
                      </tr>
                    ) : currentData.length > 0 ? currentData.map((r) => (
                      <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-4 font-medium text-gray-500">#{r.id}</td>
                        <td className="p-4">
                          {getReactionBadge(r.typeReaction)}
                        </td>
                        <td className="p-4 text-gray-600 font-medium">{r.nomUtilisateur}</td>
                        <td className="p-4 text-linkedin-blue hover:underline cursor-pointer font-medium" onClick={() => navigate('/feed')}>
                          Post #{r.idPublication}
                        </td>
                        <td className="p-4 text-gray-500">{r.dateReaction || '—'}</td>
                        <td className="p-4 text-right">
                          <button onClick={() => openDeleteConfirm(r.id, 'reaction')} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Supprimer la réaction">
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan="6" className="p-12 text-center text-gray-500">Aucun résultat.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'GROUPES' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    <th className="p-4 w-16">ID</th>
                    <th className="p-4 w-1/4">Nom du Groupe</th>
                    <th className="p-4 w-1/3">Description</th>
                    <th className="p-4">Créateur</th>
                    <th className="p-4 text-center">Membres</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {loading ? <><SkeletonRow columns={6}/><SkeletonRow columns={6}/></> : currentData.length > 0 ? currentData.map((g) => (
                    <tr key={g.idGroupe} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 font-medium text-gray-500">#{g.idGroupe}</td>
                      <td className="p-4 text-gray-900 font-semibold">{g.nom || 'Sans nom'}</td>
                      <td className="p-4 text-gray-600">
                        <div className="line-clamp-2" title={g.description}>{g.description || <span className="text-gray-400 italic">Aucune description</span>}</div>
                      </td>
                      <td className="p-4 text-gray-600 font-medium">{getAuthor(g)}</td>
                      <td className="p-4 text-center">
                        <Badge type="info" label={`${g.membres?.length || 0} membres`} />
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => openDeleteConfirm(g.idGroupe, 'groupe')} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Supprimer le groupe"><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="6" className="p-12 text-center text-gray-500"><AlertCircle className="mx-auto mb-2 opacity-50" size={32}/>Aucun groupe trouvé.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

        </div>
        {/* Pagination Info & Controls */}
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 sm:px-6 flex items-center justify-between">
          <div className="hidden sm:block">
            <p className="text-sm text-gray-700">
              Affichage <span className="font-medium">{filteredData.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</span> à <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredData.length)}</span> sur <span className="font-medium">{filteredData.length}</span> éléments
            </p>
          </div>
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      </div>

      <ConfirmModal 
        isOpen={confirmModal.isOpen} 
        title={confirmModal.title} 
        description={confirmModal.desc} 
        confirmColor={confirmModal.color} 
        onConfirm={confirmModal.action} 
        onCancel={() => setConfirmModal({ ...confirmModal, isOpen: false })} 
      />
      <ViewModal
        isOpen={viewModal.isOpen}
        title={viewModal.title}
        content={viewModal.content}
        onClose={() => setViewModal({ ...viewModal, isOpen: false })}
      />
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default ContentManagement;
