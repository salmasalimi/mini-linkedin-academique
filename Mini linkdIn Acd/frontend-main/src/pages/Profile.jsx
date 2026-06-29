import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { AtSign, BookOpen, Landmark, Code2, Download, Edit2, FolderOpen, Globe, GraduationCap, Mail, MapPin, Plus, Trash2, Monitor, User, MessageSquare, Award, ExternalLink, Briefcase } from 'lucide-react';
import { jsPDF } from 'jspdf';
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
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [profileUser, setProfileUser] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'A_PROPOS');
  const [myApplications, setMyApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(false);
  const [profileRole, setProfileRole] = useState('ETUDIANT'); // 'ETUDIANT' | 'ENSEIGNANT'

  const [isProfileModalOpen, setProfileModalOpen] = useState(false);
  const [profileInput, setProfileInput] = useState({
    photoProfil: '',
    biographie: '',
    filiere: '',
    universite: '',
    niveauEtude: '',
    ville: '',
    departement: '',
    specialite: '',
    diplome: ''
  });
  const [isSkillModalOpen, setSkillModalOpen] = useState(false);
  const [skillInput, setSkillInput] = useState({ nom: '', niveau: 'INTERMEDIAIRE' });
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [isEduModalOpen, setEduModalOpen] = useState(false);
  const [eduInput, setEduInput] = useState({ titre: '', etablissement: '', annee: new Date().getFullYear() });
  const [editingFormationId, setEditingFormationId] = useState(null);
  const [isCertModalOpen, setCertModalOpen] = useState(false);
  const [certInput, setCertInput] = useState({ titre: '', organisme: '', anneeObtention: new Date().getFullYear(), lienCredential: '' });
  const [editingCertId, setEditingCertId] = useState(null);

  const targetId = id || currentUserId;
  const isOwnProfile = String(currentUserId) === String(targetId);

  const fetchProfile = async (userId, targetUserRole) => {
    let endpoint = `/etudiants/${userId}/profil-complet`;
    
    const loggedUser = JSON.parse(localStorage.getItem('user'));
    const isSelf = String(loggedUser?.id || loggedUser?.idUtilisateur) === String(userId);
    const role = isSelf ? (loggedUser.role || loggedUser.typeUtilisateur) : targetUserRole;

    if (role === 'ENSEIGNANT' || role === 'ROLE_ENSEIGNANT') {
      endpoint = `/enseignants/${userId}/profil-complet`;
    }

    try {
      const response = await api.get(endpoint);
      setProfileUser(response.data);
      // Detect role from which endpoint succeeded
      if (endpoint.includes('enseignants')) {
        setProfileRole('ENSEIGNANT');
      } else {
        setProfileRole('ETUDIANT');
      }
    } catch (err) {
      // Fallback: try enseignant if étudiant failed
      if (endpoint.includes('etudiants')) {
        try {
          const res2 = await api.get(`/enseignants/${userId}/profil-complet`);
          setProfileUser(res2.data);
          setProfileRole('ENSEIGNANT');
        } catch (err2) {
          throw err2;
        }
      } else {
        throw err;
      }
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const userStr = localStorage.getItem('user');
        if (!userStr) return navigate('/login');
        const loggedUser = JSON.parse(userStr);
        const loggedUserId = loggedUser.id || loggedUser.idUtilisateur;
        setCurrentUserId(loggedUserId);
        
        // Si on vient de la recherche, le rôle est passé dans location.state
        const stateRole = location.state?.role;
        await fetchProfile(id || loggedUserId, stateRole);
      } catch (error) {
        console.error('Erreur chargement profil:', error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id, navigate]);

  const fetchMyApplications = async (userId) => {
    setLoadingApps(true);
    try {
      const res = await api.get(`/candidatures/etudiant/${userId}`);
      setMyApplications(res.data);
    } catch (err) {
      console.error("Erreur chargement candidatures:", err);
    } finally {
      setLoadingApps(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'CAND' && targetId) {
      fetchMyApplications(targetId);
    }
  }, [activeTab, targetId]);

  const openProfileModal = () => {
    setProfileInput({
      photoProfil: profileUser?.photoProfil || '',
      biographie: profileUser?.profil?.biographie || '',
      filiere: profileUser?.filiere || '',
      universite: profileUser?.universite || '',
      niveauEtude: profileUser?.niveauEtude || '',
      ville: profileUser?.ville || '',
      departement: profileUser?.departement || '',
      specialite: profileUser?.specialite || '',
      diplome: profileUser?.diplome || ''
    });
    setProfileModalOpen(true);
  };

  const handleUpdateProfile = async () => {
    try {
      await api.put(`/etudiants/${targetId}/profil-complet`, profileInput);
      await fetchProfile(targetId);
      setProfileModalOpen(false);
    } catch {
      alert('Erreur de mise a jour du profil');
    }
  };

  const handleUploadProfilePhoto = async (file) => {
    if (!file || !file.type?.startsWith('image/')) return;
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProfileInput((prev) => ({ ...prev, photoProfil: res.data?.url || prev.photoProfil }));
    } catch {
      alert('Erreur upload photo profil');
    }
  };

  const handleAddSkill = async () => {
    if (!skillInput.nom.trim()) return;
    try {
      if (editingSkillId) {
        await api.put(`/etudiants/${targetId}/competences/${editingSkillId}?nom=${encodeURIComponent(skillInput.nom)}&niveau=${encodeURIComponent(skillInput.niveau)}`);
      } else {
        await api.post(`/etudiants/${targetId}/competences?nom=${encodeURIComponent(skillInput.nom)}&niveau=${encodeURIComponent(skillInput.niveau)}`);
      }
      await fetchProfile(targetId);
      setSkillInput({ nom: '', niveau: 'INTERMEDIAIRE' });
      setEditingSkillId(null);
      setSkillModalOpen(false);
    } catch {
      alert('Erreur enregistrement competence');
    }
  };

  const handleDeleteSkill = async (idCompetence) => {
    try {
      await api.delete(`/etudiants/${targetId}/competences/${idCompetence}`);
      await fetchProfile(targetId);
    } catch {
      alert('Erreur suppression competence');
    }
  };

  const handleAddFormation = async () => {
    if (!eduInput.titre.trim() || !eduInput.etablissement.trim()) return;
    try {
      if (editingFormationId) {
        await api.put(`/etudiants/${targetId}/formations/${editingFormationId}?titre=${encodeURIComponent(eduInput.titre)}&etablissement=${encodeURIComponent(eduInput.etablissement)}&annee=${eduInput.annee}`);
      } else {
        await api.post(`/etudiants/${targetId}/formations?titre=${encodeURIComponent(eduInput.titre)}&etablissement=${encodeURIComponent(eduInput.etablissement)}&annee=${eduInput.annee}`);
      }
      await fetchProfile(targetId);
      setEduInput({ titre: '', etablissement: '', annee: new Date().getFullYear() });
      setEditingFormationId(null);
      setEduModalOpen(false);
    } catch {
      alert('Erreur enregistrement formation');
    }
  };

  const handleDeleteFormation = async (idFormation) => {
    try {
      await api.delete(`/etudiants/${targetId}/formations/${idFormation}`);
      await fetchProfile(targetId);
    } catch {
      alert('Erreur suppression formation');
    }
  };

  const handleAddCertification = async () => {
    if (!certInput.titre.trim() || !certInput.organisme.trim()) return;
    try {
      if (editingCertId) {
        await api.put(`/etudiants/${targetId}/certifications/${editingCertId}`, {
          titre: certInput.titre,
          organisme: certInput.organisme,
          anneeObtention: certInput.anneeObtention,
          lienCredential: certInput.lienCredential
        });
      } else {
        await api.post(`/etudiants/${targetId}/certifications`, {
          titre: certInput.titre,
          organisme: certInput.organisme,
          anneeObtention: certInput.anneeObtention,
          lienCredential: certInput.lienCredential
        });
      }
      await fetchProfile(targetId);
      setCertInput({ titre: '', organisme: '', anneeObtention: new Date().getFullYear(), lienCredential: '' });
      setEditingCertId(null);
      setCertModalOpen(false);
    } catch {
      alert('Erreur enregistrement certification');
    }
  };

  const handleDeleteCertification = async (idCert) => {
    try {
      await api.delete(`/etudiants/${targetId}/certifications/${idCert}`);
      await fetchProfile(targetId);
    } catch {
      alert('Erreur suppression certification');
    }
  };

  const handleExportCV = () => {
    if (!profileUser) return;

    const fullName = `${profileUser.prenom || ''} ${profileUser.nom || ''}`.trim() || 'Étudiant';
    const titleText = `Étudiant en ${profileUser.niveauEtude || ''} ${profileUser.filiere || ''}`.trim();
    const bioText =
      profileUser?.profil?.biographie?.trim() ||
      "Profil dynamique et rigoureux avec un fort sens des responsabilités. Capacité prouvée d'adaptation, d'autonomie et de travail en équipe.";
    const photoUrl = resolveMediaUrl(profileUser.photoProfil || '');

    const generatePdf = (photoDataUrl) => {
      const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
      const W = 210; // page width mm
      const margin = 15;
      const contentW = W - margin * 2;
      let y = 15;

      // ─── Colors ──────────────────────────────────────────────
      const navy = [31, 78, 121];
      const dark = [51, 51, 51];
      const grey = [120, 120, 120];

      const setColor = (rgb) => doc.setTextColor(rgb[0], rgb[1], rgb[2]);
      const setFill = (rgb) => doc.setFillColor(rgb[0], rgb[1], rgb[2]);
      const setDraw = (rgb) => doc.setDrawColor(rgb[0], rgb[1], rgb[2]);

      // ─── Helper: wrap text ────────────────────────────────────
      const addWrappedText = (text, x, maxW, lineH) => {
        const lines = doc.splitTextToSize(String(text || ''), maxW);
        lines.forEach(line => { doc.text(line, x, y); y += lineH; });
        return lines.length;
      };

      // ─── Helper: section header ───────────────────────────────
      const sectionHeader = (label) => {
        y += 4;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        setColor(navy);
        doc.text(label.toUpperCase(), margin, y);
        y += 2;
        setFill(navy); setDraw(navy);
        doc.rect(margin, y, contentW, 0.6, 'F');
        y += 5;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        setColor(dark);
      };

      // ─── PHOTO ────────────────────────────────────────────────
      const photoW = 28;
      const photoH = 32;
      if (photoDataUrl) {
        try {
          doc.addImage(photoDataUrl, 'JPEG', margin, y, photoW, photoH);
        } catch (e) { /* ignore */ }
      }

      // ─── NAME & TITLE ─────────────────────────────────────────
      const textX = photoDataUrl ? margin + photoW + 6 : margin;
      const textMaxW = photoDataUrl ? contentW - photoW - 6 : contentW;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      setColor(navy);
      doc.text(fullName.toUpperCase(), textX, y + 8);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(10);
      setColor(navy);
      doc.text(titleText, textX, y + 15);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      setColor(grey);
      doc.text(`Email: ${profileUser.email || '-'}   Ville: ${profileUser.ville || '-'}`, textX, y + 21);
      doc.text(`Université: ${profileUser.universite || '-'}   Dépt: ${profileUser.departement || '-'}`, textX, y + 26);

      y += Math.max(photoH, 30) + 6;

      // ─── Divider ──────────────────────────────────────────────
      setFill(navy); setDraw(navy);
      doc.rect(margin, y, contentW, 0.8, 'F');
      y += 6;

      // ─── PROFIL PERSONNEL ─────────────────────────────────────
      sectionHeader('Profil Personnel');
      doc.setFontSize(9.5);
      setColor(dark);
      addWrappedText(bioText, margin, contentW, 5);

      // ─── EXPÉRIENCE / PROJETS ─────────────────────────────────
      const projets = profileUser.projets || [];
      if (projets.length > 0) {
        sectionHeader('Expérience Professionnelle / Projets');
        projets.slice(0, 5).forEach(p => {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9.5);
          setColor(dark);
          doc.text(String(p.titre || ''), margin, y);
          y += 4.5;
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8.5);
          setColor(grey);
          doc.text(`Projet Académique  |  ${profileUser.universite || 'Secteur IT'}`, margin, y);
          y += 4;
          doc.setFont('helvetica', 'normal');
          setColor(dark);
          doc.setFontSize(9);
          addWrappedText(`• ${p.description || ''}`, margin + 2, contentW - 2, 4.5);
          y += 2;
        });
      }

      // ─── FORMATIONS ───────────────────────────────────────────
      const formations = [...(profileUser.formations || [])].sort((a, b) => (b.annee || 0) - (a.annee || 0));
      if (formations.length > 0) {
        sectionHeader('Éducation & Qualifications');
        formations.forEach(f => {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9.5);
          setColor(dark);
          doc.text(String(f.intitule || ''), margin, y);
          y += 4.5;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          setColor(grey);
          doc.text(`${f.etablissement || ''}  |  ${f.annee || ''}`, margin, y);
          y += 5;
        });
      }

      // ─── COMPÉTENCES ──────────────────────────────────────────
      const competences = profileUser.competences || [];
      if (competences.length > 0) {
        sectionHeader('Compétences Techniques & Transversales');
        const halfW = contentW / 2 - 5;
        let col = 0;
        const startY = y;
        let leftY = y;
        let rightY = y;
        competences.forEach((c, i) => {
          const isLeft = i % 2 === 0;
          const cx = isLeft ? margin : margin + halfW + 10;
          const cy = isLeft ? leftY : rightY;
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9);
          setColor(dark);
          doc.text(String(c.intitule || ''), cx, cy);
          doc.setFont('helvetica', 'normal');
          setColor(grey);
          doc.text(` (${(c.niveau || '').toLowerCase()})`, cx + doc.getTextWidth(String(c.intitule || '')), cy);
          if (isLeft) leftY += 5; else rightY += 5;
        });
        y = Math.max(leftY, rightY) + 2;
      }

      // ─── CERTIFICATIONS ───────────────────────────────────────
      const certifications = [...(profileUser.certifications || [])].sort((a, b) => (b.anneeObtention || 0) - (a.anneeObtention || 0));
      if (certifications.length > 0) {
        sectionHeader('Certifications');
        certifications.forEach(cert => {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9.5);
          setColor(dark);
          doc.text(String(cert.titre || ''), margin, y);
          y += 4.5;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          setColor(grey);
          doc.text(`${cert.organisme || ''}  |  ${cert.anneeObtention || ''}`, margin, y);
          y += 5;
        });
      }

      doc.save(`cv_${profileUser.nom || 'etudiant'}_${profileUser.prenom || ''}.pdf`);
    };

    // Convertir la photo en base64 via canvas pour éviter tout problème CORS
    if (photoUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          canvas.getContext('2d').drawImage(img, 0, 0);
          generatePdf(canvas.toDataURL('image/jpeg', 0.9));
        } catch (e) {
          generatePdf(null);
        }
      };
      img.onerror = () => generatePdf(null);
      img.src = photoUrl + (photoUrl.includes('?') ? '&' : '?') + '_t=' + Date.now();
    } else {
      generatePdf(null);
    }
  };

  const skillBars = useMemo(() => {
    const toPct = (niveau) => (niveau || '').toUpperCase() === 'EXPERT' ? 100 : (niveau || '').toUpperCase() === 'AVANCE' ? 80 : (niveau || '').toUpperCase() === 'INTERMEDIAIRE' ? 55 : 30;
    return (profileUser?.competences || []).map((c) => ({ ...c, pct: toPct(c.niveau) }));
  }, [profileUser]);


  if (loading) return <div className="text-center py-20">Chargement...</div>;
  if (!profileUser) return <div className="text-center py-20">Profil introuvable</div>;

  return (
    <div className="bg-[#EDF3F8] min-h-screen pb-10 font-sans text-gray-900">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8">
        <div id="cv-content" className="flex flex-col lg:flex-row gap-6">

          {/* Left Sidebar */}
          <div className="w-full lg:w-[320px] xl:w-[350px] flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="pt-8 pb-4 flex flex-col items-center">
                <div className="relative">
                  {profileUser.photoProfil ? (
                    <img src={resolveMediaUrl(profileUser.photoProfil)} alt="Photo profil" className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-sm" />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-4xl font-bold border-4 border-white shadow-sm">
                      {(profileUser.prenom || '').charAt(0)}{(profileUser.nom || '').charAt(0)}
                    </div>
                  )}
                  <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 border-4 border-white rounded-full"></div>
                </div>
                <h1 className="mt-4 text-[22px] font-bold text-gray-900 tracking-tight">{profileUser.prenom} {profileUser.nom}</h1>
                {profileRole === 'ENSEIGNANT' ? (
                  <p className="text-[15px] font-semibold text-blue-600 mt-1">
                    Enseignant {profileUser.specialite ? `en ${profileUser.specialite}` : profileUser.departement ? `– ${profileUser.departement}` : ''}
                  </p>
                ) : (
                  <p className="text-[15px] font-semibold text-blue-600 mt-1">Étudiant en {profileUser.niveauEtude || ''} {profileUser.filiere || ''}</p>
                )}
                <p className="text-sm text-gray-500 mt-4 px-6 text-center leading-relaxed">
                  {profileUser?.profil?.biographie?.length > 150 ? profileUser.profil.biographie.substring(0, 150) + '...' : (profileUser?.profil?.biographie || 'Passionné par le développement logiciel, curieux de nouvelles technos.')}
                </p>
              </div>

              <div className="bg-white">
                <div className="border-t border-gray-100 mx-6 py-5 space-y-4">
                  {profileRole === 'ENSEIGNANT' ? (
                    <>
                      <div className="flex items-start gap-3">
                        <Monitor className="w-[18px] h-[18px] text-gray-400 mt-0.5" />
                        <div><p className="text-gray-500 text-[11px] font-medium leading-none mb-1">Département</p><p className="text-[#0a66c2] text-sm font-semibold">{profileUser.departement || '-'}</p></div>
                      </div>
                      <div className="flex items-start gap-3">
                        <BookOpen className="w-[18px] h-[18px] text-gray-400 mt-0.5" />
                        <div><p className="text-gray-500 text-[11px] font-medium leading-none mb-1">Spécialité</p><p className="text-[#0a66c2] text-sm font-semibold">{profileUser.specialite || '-'}</p></div>
                      </div>
                      <div className="flex items-start gap-3">
                        <GraduationCap className="w-[18px] h-[18px] text-gray-400 mt-0.5" />
                        <div><p className="text-gray-500 text-[11px] font-medium leading-none mb-1">Diplôme</p><p className="text-[#0a66c2] text-sm font-semibold">{profileUser.diplome || '-'}</p></div>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="w-[18px] h-[18px] text-gray-400 mt-0.5" />
                        <div><p className="text-gray-500 text-[11px] font-medium leading-none mb-1">Ville</p><p className="text-[#0a66c2] text-sm font-semibold">{profileUser.ville || '-'}</p></div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Mail className="w-[18px] h-[18px] text-gray-400 mt-0.5" />
                        <div><p className="text-gray-500 text-[11px] font-medium leading-none mb-1">Email</p><p className="text-[#0a66c2] text-sm font-semibold break-all">{profileUser.email || '-'}</p></div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-start gap-3">
                        <Monitor className="w-[18px] h-[18px] text-gray-400 mt-0.5" />
                        <div><p className="text-gray-500 text-[11px] font-medium leading-none mb-1">Filière</p><p className="text-[#0a66c2] text-sm font-semibold">{profileUser.filiere || '-'}</p></div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Landmark className="w-[18px] h-[18px] text-gray-400 mt-0.5" />
                        <div><p className="text-gray-500 text-[11px] font-medium leading-none mb-1">Université</p><p className="text-[#0a66c2] text-sm font-semibold">{profileUser.universite || '-'}</p></div>
                      </div>
                      <div className="flex items-start gap-3">
                        <GraduationCap className="w-[18px] h-[18px] text-gray-400 mt-0.5" />
                        <div><p className="text-gray-500 text-[11px] font-medium leading-none mb-1">Niveau d'étude</p><p className="text-[#0a66c2] text-sm font-semibold">{profileUser.niveauEtude || '-'}</p></div>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="w-[18px] h-[18px] text-gray-400 mt-0.5" />
                        <div><p className="text-gray-500 text-[11px] font-medium leading-none mb-1">Ville</p><p className="text-[#0a66c2] text-sm font-semibold">{profileUser.ville || '-'}</p></div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Mail className="w-[18px] h-[18px] text-gray-400 mt-0.5" />
                        <div><p className="text-gray-500 text-[11px] font-medium leading-none mb-1">Email</p><p className="text-[#0a66c2] text-sm font-semibold break-all">{profileUser.email || '-'}</p></div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-100 mx-6 py-5 flex items-center justify-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[#1e293b] text-white flex items-center justify-center cursor-pointer hover:bg-gray-700 transition"><AtSign className="w-[18px] h-[18px]" /></div>
                <div className="w-10 h-10 rounded-full bg-[#1e293b] text-white flex items-center justify-center cursor-pointer hover:bg-gray-700 transition"><Globe className="w-[18px] h-[18px]" /></div>
                <div className="w-10 h-10 rounded-full bg-[#1e293b] text-white flex items-center justify-center cursor-pointer hover:bg-gray-700 transition"><Mail className="w-[18px] h-[18px]" /></div>
              </div>
            </div>
          </div>

          {/* Right Main Content */}
          <div className="flex-1 flex flex-col gap-5 min-w-0">

            {/* Action Buttons Row */}
            <div className="flex flex-wrap items-center lg:justify-end gap-3 no-print w-full justify-center">
              {!isOwnProfile && (
                <button onClick={() => navigate('/messagerie', { state: { openChatWith: profileUser } })} className="px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-bold flex items-center gap-2 transition shadow-sm">
                  <MessageSquare className="w-4 h-4" /> Message
                </button>
              )}
              {isOwnProfile && <button onClick={openProfileModal} className="px-5 py-2.5 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50 text-sm font-bold flex items-center gap-2 transition shadow-sm bg-white"><Edit2 className="w-4 h-4" /> Modifier profil</button>}
              {isOwnProfile && <button onClick={() => { setEditingSkillId(null); setSkillInput({ nom: '', niveau: 'INTERMEDIAIRE' }); setSkillModalOpen(true); }} className="px-5 py-2.5 rounded-lg border border-gray-300 text-blue-600 hover:bg-gray-50 text-sm font-bold flex items-center gap-2 transition shadow-sm bg-white"><Plus className="w-4 h-4 text-blue-500" /> Ajouter compétences</button>}
              {isOwnProfile && <button onClick={() => { setEditingFormationId(null); setEduInput({ titre: '', etablissement: '', annee: new Date().getFullYear() }); setEduModalOpen(true); }} className="px-5 py-2.5 rounded-lg border border-gray-300 text-blue-600 hover:bg-gray-50 text-sm font-bold flex items-center gap-2 transition shadow-sm bg-white"><GraduationCap className="w-4 h-4 text-blue-500" /> Ajouter formations</button>}
              {isOwnProfile && <button onClick={() => { setEditingCertId(null); setCertInput({ titre: '', organisme: '', anneeObtention: new Date().getFullYear(), lienCredential: '' }); setCertModalOpen(true); }} className="px-5 py-2.5 rounded-lg border border-gray-300 text-blue-600 hover:bg-gray-50 text-sm font-bold flex items-center gap-2 transition shadow-sm bg-white"><Award className="w-4 h-4 text-blue-500" /> Ajouter certification</button>}
              <button onClick={handleExportCV} className="px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-bold flex items-center gap-2 transition shadow-sm"><Download className="w-4 h-4" /> Exporter CV PDF</button>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden no-print flex">
              {[
                { key: 'A_PROPOS', label: 'À propos', icon: User },
                { key: 'COMP', label: 'Compétences', icon: Code2 },
                { key: 'FORM', label: 'Formations', icon: GraduationCap },
                { key: 'CERT', label: 'Certifications', icon: Award },
                { key: 'PROJ', label: 'Projets', icon: FolderOpen },
                ...(isOwnProfile ? [{ key: 'CAND', label: 'Candidatures', icon: Briefcase }] : [])
              ].map(t => (
                <button key={t.key} onClick={() => setActiveTab(t.key)} className={`flex-1 py-4 text-sm font-bold flex flex-col md:flex-row items-center justify-center gap-2 border-b-[3px] transition-colors ${activeTab === t.key ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}>
                  <t.icon className={`w-5 h-5 ${activeTab === t.key ? 'text-blue-600' : 'text-gray-400'}`} />
                  {t.label}
                </button>
              ))}
            </div>

            {/* Grid Content */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">

              {/* ABOUT ME CARD */}
              <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex-col gap-4 ${activeTab === 'A_PROPOS' ? 'flex' : 'hidden'}`}>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center"><User className="w-4 h-4" /></div>
                  <h2 className="text-lg font-bold text-[#0a66c2]">À propos de moi</h2>
                </div>
                <p className="text-[15px] text-gray-700 leading-relaxed whitespace-pre-wrap">{profileUser?.profil?.biographie || 'Aucune biographie disponible. Présentez-vous !'}</p>
                {isOwnProfile && <button onClick={openProfileModal} className="mt-2 w-max px-4 py-2 border border-gray-300 text-blue-600 rounded-lg text-sm font-bold hover:bg-gray-50 transition flex items-center gap-2"><Edit2 className="w-3.5 h-3.5" /> Modifier ma présentation</button>}
              </div>

              {/* COMPETENCES CARD */}
              <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4 ${activeTab === 'A_PROPOS' || activeTab === 'COMP' ? 'flex' : 'hidden'} ${activeTab === 'COMP' ? 'xl:col-span-2' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center"><Code2 className="w-4 h-4" /></div>
                    <h2 className="text-lg font-bold text-[#0a66c2]">Compétences</h2>
                  </div>
                  {activeTab !== 'COMP' && <button onClick={() => setActiveTab('COMP')} className="text-[13px] font-bold text-gray-500 hover:text-blue-600 transition">Voir tout</button>}
                </div>
                <div className="flex flex-col gap-4 mt-2">
                  {skillBars.length > 0 ? (
                    (activeTab === 'A_PROPOS' ? skillBars.slice(0, 5) : skillBars).map(comp => (
                      <div key={comp.idCompetence} className="flex items-center gap-4 group">
                        <div className="w-32 text-[14px] font-semibold text-gray-800 truncate">{comp.intitule}</div>
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-600 rounded-full" style={{ width: `${comp.pct}%` }} />
                        </div>
                        <div className="w-20 text-right text-[11px] font-semibold text-gray-400 capitalize tracking-wide">{comp.niveau ? comp.niveau.toLowerCase() : '-'}</div>
                        {isOwnProfile && activeTab === 'COMP' && (
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                            <button onClick={() => { setEditingSkillId(comp.idCompetence); setSkillInput({ nom: comp.intitule, niveau: comp.niveau }); setSkillModalOpen(true); }} className="text-blue-600 hover:text-blue-800"><Edit2 className="w-4 h-4" /></button>
                            <button onClick={() => handleDeleteSkill(comp.idCompetence)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500 py-2">Aucune compétence ajoutée.</p>
                  )}
                </div>
              </div>

              {/* FORMATIONS CARD */}
              <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4 ${activeTab === 'A_PROPOS' || activeTab === 'FORM' ? 'flex' : 'hidden'} ${activeTab === 'FORM' ? 'xl:col-span-2' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center"><GraduationCap className="w-4 h-4" /></div>
                    <h2 className="text-lg font-bold text-[#0a66c2]">Formations</h2>
                  </div>
                  {activeTab !== 'FORM' && <button onClick={() => setActiveTab('FORM')} className="text-[13px] font-bold text-gray-500 hover:text-blue-600 transition">Voir tout</button>}
                </div>

                <div className="mt-2 relative before:absolute before:inset-0 before:ml-[11px] before:-translate-x-px before:block before:h-full before:w-px before:bg-gray-200 space-y-6">
                  {[...(profileUser.formations || [])]
                    .sort((a, b) => (b.annee || 0) - (a.annee || 0))
                    .slice(0, activeTab === 'A_PROPOS' ? 3 : undefined)
                    .map((form) => (
                      <div key={form.idFormation} className="relative flex items-start gap-4">
                        <div className="absolute top-1.5 left-0 w-[22px] h-[22px] rounded-full bg-white border-2 border-gray-200 flex items-center justify-center shadow-sm">
                          <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
                        </div>
                        <div className="ml-8 flex flex-col sm:flex-row gap-4 w-full">
                          {(() => {
                            const text = form.etablissement || 'École';
                            const parts = text.trim().split(/[\s-]+/);
                            const isUniversity = parts[0].toLowerCase().includes('univ');
                            let topText = isUniversity ? 'université' : (parts[0] ? parts[0].substring(0, 12).toLowerCase() : '');
                            let bottomText = '';
                            if (isUniversity && parts.length > 1) {
                              bottomText = parts.slice(1).join(' ').substring(0, 12).toUpperCase();
                            } else if (parts.length > 1) {
                              bottomText = parts.slice(1).join(' ').substring(0, 10).toUpperCase();
                            } else {
                              bottomText = parts[0].substring(0, 6).toUpperCase();
                              if (!isUniversity) topText = parts[0].substring(0, 4).toLowerCase() + '.';
                            }

                            let hash = 0;
                            for (let i = 0; i < text.length; i++) hash = text.charCodeAt(i) + ((hash << 5) - hash);
                            const bgColors = ['bg-[#4b143a]', 'bg-[#1e3a8a]', 'bg-[#064e3b]', 'bg-[#7c2d12]', 'bg-[#4c1d95]', 'bg-[#831843]', 'bg-[#0f766e]', 'bg-[#b45309]', 'bg-[#1d4ed8]'];
                            const bg = bgColors[Math.abs(hash) % bgColors.length];

                            return (
                              <div className={`w-16 h-16 rounded-xl ${bg} text-white flex-shrink-0 flex flex-col items-center justify-center shadow-inner overflow-hidden text-center font-serif p-1 leading-[1.1]`}>
                                <span className="text-[10px] font-medium opacity-90">{topText}</span>
                                <span className="text-[11px] font-bold tracking-tight">{bottomText}</span>
                              </div>
                            );
                          })()}
                          <div className="flex-1">
                            <p className="font-bold text-[15px] text-gray-900 leading-tight">{form.intitule}</p>
                            <p className="text-[13px] text-gray-500 mt-0.5">{form.etablissement}</p>
                            <p className="text-[12px] text-gray-400 mt-1">{form.annee}</p>
                          </div>

                          {isOwnProfile && activeTab === 'FORM' && (
                            <div className="flex items-start gap-2">
                              <button onClick={() => { setEditingFormationId(form.idFormation); setEduInput({ titre: form.intitule, etablissement: form.etablissement, annee: form.annee }); setEduModalOpen(true); }} className="text-blue-600 hover:text-blue-800"><Edit2 className="w-4 h-4" /></button>
                              <button onClick={() => handleDeleteFormation(form.idFormation)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  {(profileUser.formations || []).length === 0 && <p className="text-sm text-gray-500 ml-8">Aucune formation ajoutée.</p>}
                </div>
              </div>

              {/* CERTIFICATIONS CARD */}
              <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4 ${activeTab === 'A_PROPOS' || activeTab === 'CERT' ? 'flex' : 'hidden'} ${activeTab === 'CERT' ? 'xl:col-span-2' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center"><Award className="w-4 h-4" /></div>
                    <h2 className="text-lg font-bold text-[#0a66c2]">Certifications</h2>
                  </div>
                  {activeTab !== 'CERT' && <button onClick={() => setActiveTab('CERT')} className="text-[13px] font-bold text-gray-500 hover:text-blue-600 transition">Voir tout</button>}
                </div>
                <div className="flex flex-col gap-4 mt-2">
                  {[...(profileUser.certifications || [])]
                    .sort((a, b) => (b.anneeObtention || 0) - (a.anneeObtention || 0))
                    .slice(0, activeTab === 'A_PROPOS' ? 3 : undefined)
                    .map(cert => (
                      <div key={cert.idCertification} className="flex items-start gap-4 group">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-sm flex-shrink-0">
                          <Award className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-[15px] text-gray-900 leading-tight">{cert.titre}</p>
                          <p className="text-[13px] text-gray-500 mt-0.5">{cert.organisme}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <p className="text-[12px] text-gray-400">{cert.anneeObtention}</p>
                            {cert.lienCredential && (
                              <a href={cert.lienCredential} target="_blank" rel="noopener noreferrer" className="text-[12px] text-blue-600 font-semibold flex items-center gap-1 hover:underline">
                                <ExternalLink className="w-3 h-3" /> Voir le credential
                              </a>
                            )}
                          </div>
                        </div>
                        {isOwnProfile && (
                          <div className="flex items-start gap-2 flex-shrink-0">
                            <button
                              onClick={() => { setEditingCertId(cert.idCertification); setCertInput({ titre: cert.titre, organisme: cert.organisme, anneeObtention: cert.anneeObtention, lienCredential: cert.lienCredential || '' }); setCertModalOpen(true); }}
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                              title="Modifier"
                            ><Edit2 className="w-4 h-4" /></button>
                            <button
                              onClick={() => handleDeleteCertification(cert.idCertification)}
                              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition"
                              title="Supprimer"
                            ><Trash2 className="w-4 h-4" /></button>
                          </div>
                        )}
                      </div>
                    ))}
                  {(profileUser.certifications || []).length === 0 && <p className="text-sm text-gray-500 py-2">Aucune certification ajoutée.</p>}
                </div>
              </div>

              {/* PROJETS CARD */}
              <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4 ${activeTab === 'A_PROPOS' || activeTab === 'PROJ' ? 'flex' : 'hidden'} ${activeTab === 'PROJ' ? 'xl:col-span-2' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center"><FolderOpen className="w-4 h-4" /></div>
                    <h2 className="text-lg font-bold text-[#0a66c2]">Projets</h2>
                  </div>
                  {activeTab !== 'PROJ' && <button onClick={() => setActiveTab('PROJ')} className="text-[13px] font-bold text-gray-500 hover:text-blue-600 transition">Voir tout</button>}
                </div>
                <div className="flex flex-col gap-5 mt-2">
                  {(profileUser.projets || [])
                    .slice(0, activeTab === 'A_PROPOS' ? 3 : undefined)
                    .map(p => {
                      const Ico = p.titre.length % 3 === 0 ? Code2 : (p.titre.length % 2 === 0 ? BookOpen : Monitor);
                      return (
                        <div key={p.idProjet} className="flex gap-4 group">
                          <div className="w-14 h-14 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-600 flex-shrink-0 shadow-sm"><Ico className="w-6 h-6" /></div>
                          <div>
                            <p className="font-bold text-[14px] text-gray-900 leading-tight">{p.titre}</p>
                            <p className="text-[13px] text-gray-600 mt-1 leading-relaxed">{p.description}</p>
                            <p className="text-[11px] font-semibold text-blue-600 mt-2">Détails de projet • Stack tech</p>
                          </div>
                        </div>
                      );
                    })
                  }
                  {(profileUser.projets || []).length === 0 && <p className="text-sm text-gray-500 py-2">Aucun projet ajouté.</p>}
                </div>
              </div>

              {/* CANDIDATURES CARD */}
              {isOwnProfile && (
                 <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex-col gap-4 ${activeTab === 'CAND' ? 'flex xl:col-span-2' : 'hidden'}`}>
                   <div className="flex items-center justify-between mb-2">
                     <div className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center"><Briefcase className="w-4 h-4" /></div>
                       <h2 className="text-lg font-bold text-[#0a66c2]">Mes Candidatures</h2>
                     </div>
                   </div>
                   
                   {loadingApps ? (
                     <div className="flex justify-center p-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
                   ) : myApplications.length === 0 ? (
                     <div className="text-center py-10">
                       <p className="text-gray-500">Vous n'avez postulé à aucune offre pour le moment.</p>
                       <button onClick={() => navigate('/offres-stage')} className="mt-4 text-blue-600 font-bold hover:underline">Découvrir les offres →</button>
                     </div>
                   ) : (
                     <div className="space-y-4">
                       {myApplications.map((app) => (
                         <div key={app.idCandidature} className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors gap-4">
                           <div className="flex items-center gap-4">
                             <div className="w-12 h-12 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xl shadow-sm">
                               {app.offre?.nomEntreprise?.charAt(0)}
                             </div>
                             <div>
                               <h3 className="font-bold text-gray-900 leading-tight">{app.offre?.titre}</h3>
                               <p className="text-sm text-gray-600">{app.offre?.nomEntreprise} • {app.offre?.ville}</p>
                               <p className="text-xs text-gray-400 mt-1">Postulé le {new Date(app.dateCandidature).toLocaleDateString('fr-FR')}</p>
                             </div>
                           </div>
                           <div className="flex items-center gap-3">
                             <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                               app.statut === 'ACCEPTEE' ? 'bg-green-100 text-green-700' : 
                               app.statut === 'REFUSEE' ? 'bg-red-100 text-red-700' : 
                               'bg-amber-100 text-amber-700'
                             }`}>
                               {app.statut === 'EN_ATTENTE' ? '⏳ En attente' : app.statut === 'ACCEPTEE' ? '✅ Acceptée' : '❌ Refusée'}
                             </div>
                             <button onClick={() => navigate('/offres-stage')} className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                               <ExternalLink className="w-5 h-5" />
                             </button>
                           </div>
                         </div>
                       ))}
                     </div>
                   )}
                 </div>
               )}

            </div>
          </div>
        </div>
      </div>

      {isProfileModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-2xl p-6">
            <h3 className="text-xl font-bold mb-4">Modifier profil</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input className="input-linkedin" placeholder="Photo URL" value={profileInput.photoProfil} onChange={(e) => setProfileInput({ ...profileInput, photoProfil: e.target.value })} />
              <input className="input-linkedin" placeholder="Filiere" value={profileInput.filiere} onChange={(e) => setProfileInput({ ...profileInput, filiere: e.target.value })} />
              <input className="input-linkedin" placeholder="Universite" value={profileInput.universite} onChange={(e) => setProfileInput({ ...profileInput, universite: e.target.value })} />
              <input className="input-linkedin" placeholder="Niveau d'etude" value={profileInput.niveauEtude} onChange={(e) => setProfileInput({ ...profileInput, niveauEtude: e.target.value })} />
              <input className="input-linkedin" placeholder="Ville" value={profileInput.ville} onChange={(e) => setProfileInput({ ...profileInput, ville: e.target.value })} />
              <input className="input-linkedin" placeholder="Departement" value={profileInput.departement} onChange={(e) => setProfileInput({ ...profileInput, departement: e.target.value })} />
              <input className="input-linkedin" placeholder="Specialite" value={profileInput.specialite} onChange={(e) => setProfileInput({ ...profileInput, specialite: e.target.value })} />
              <input className="input-linkedin" placeholder="Diplome" value={profileInput.diplome} onChange={(e) => setProfileInput({ ...profileInput, diplome: e.target.value })} />
            </div>
            <div className="mt-3">
              <label className="text-xs font-semibold text-gray-500">Ou uploader photo profil</label>
              <input type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" className="mt-2 block w-full text-sm" onChange={(e) => handleUploadProfilePhoto(e.target.files?.[0])} />
              {profileInput.photoProfil && <img src={resolveMediaUrl(profileInput.photoProfil)} alt="Aperçu photo profil" className="mt-3 w-20 h-20 rounded-full object-cover border" />}
            </div>
            <textarea className="input-linkedin mt-3 h-28" placeholder="Bio / description" value={profileInput.biographie} onChange={(e) => setProfileInput({ ...profileInput, biographie: e.target.value })} />
            <div className="flex justify-end gap-3 mt-4">
              <button className="btn btn-outline" onClick={() => setProfileModalOpen(false)}>Annuler</button>
              <button className="btn btn-primary" onClick={handleUpdateProfile}>Enregistrer</button>
            </div>
          </div>
        </div>
      )}

      {isSkillModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-lg p-6">
            <h3 className="text-xl font-bold mb-4">{editingSkillId ? 'Modifier competence' : 'Ajouter competence'}</h3>
            <input className="input-linkedin mb-3" placeholder="Nom competence" value={skillInput.nom} onChange={(e) => setSkillInput({ ...skillInput, nom: e.target.value })} />
            <select className="input-linkedin" value={skillInput.niveau} onChange={(e) => setSkillInput({ ...skillInput, niveau: e.target.value })}>
              <option value="DEBUTANT">Debutant</option>
              <option value="INTERMEDIAIRE">Intermediaire</option>
              <option value="AVANCE">Avance</option>
              <option value="EXPERT">Expert</option>
            </select>
            <div className="flex justify-end gap-3 mt-4">
              <button className="btn btn-outline" onClick={() => { setSkillModalOpen(false); setEditingSkillId(null); setSkillInput({ nom: '', niveau: 'INTERMEDIAIRE' }); }}>Annuler</button>
              <button className="btn btn-primary" onClick={handleAddSkill}>{editingSkillId ? 'Enregistrer' : 'Ajouter'}</button>
            </div>
          </div>
        </div>
      )}

      {isEduModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-lg p-6">
            <h3 className="text-xl font-bold mb-4">{editingFormationId ? 'Modifier formation' : 'Ajouter formation'}</h3>
            <input className="input-linkedin mb-3" placeholder="Titre" value={eduInput.titre} onChange={(e) => setEduInput({ ...eduInput, titre: e.target.value })} />
            <input className="input-linkedin mb-3" placeholder="Etablissement" value={eduInput.etablissement} onChange={(e) => setEduInput({ ...eduInput, etablissement: e.target.value })} />
            <input className="input-linkedin" type="number" placeholder="Annee" value={eduInput.annee} onChange={(e) => setEduInput({ ...eduInput, annee: parseInt(e.target.value || new Date().getFullYear(), 10) })} />
            <div className="flex justify-end gap-3 mt-4">
              <button className="btn btn-outline" onClick={() => { setEduModalOpen(false); setEditingFormationId(null); setEduInput({ titre: '', etablissement: '', annee: new Date().getFullYear() }); }}>Annuler</button>
              <button className="btn btn-primary" onClick={handleAddFormation}>{editingFormationId ? 'Enregistrer' : 'Ajouter'}</button>
            </div>
          </div>
        </div>
      )}
      {isCertModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-lg p-6">
            <h3 className="text-xl font-bold mb-4">{editingCertId ? 'Modifier certification' : 'Ajouter une certification'}</h3>
            <input className="input-linkedin mb-3" placeholder="Titre de la certification *" value={certInput.titre} onChange={e => setCertInput({ ...certInput, titre: e.target.value })} />
            <input className="input-linkedin mb-3" placeholder="Organisme certificateur *" value={certInput.organisme} onChange={e => setCertInput({ ...certInput, organisme: e.target.value })} />
            <input className="input-linkedin mb-3" type="number" placeholder="Année d'obtention" value={certInput.anneeObtention} onChange={e => setCertInput({ ...certInput, anneeObtention: parseInt(e.target.value || new Date().getFullYear(), 10) })} />
            <input className="input-linkedin" placeholder="Lien du credential (optionnel)" value={certInput.lienCredential} onChange={e => setCertInput({ ...certInput, lienCredential: e.target.value })} />
            <div className="flex justify-end gap-3 mt-4">
              <button className="btn btn-outline" onClick={() => { setCertModalOpen(false); setEditingCertId(null); setCertInput({ titre: '', organisme: '', anneeObtention: new Date().getFullYear(), lienCredential: '' }); }}>Annuler</button>
              <button className="btn btn-primary" onClick={handleAddCertification}>{editingCertId ? 'Enregistrer' : 'Ajouter'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
