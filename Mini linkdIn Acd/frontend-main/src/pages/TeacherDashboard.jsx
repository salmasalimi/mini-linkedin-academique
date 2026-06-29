import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { 
  BookOpen, Megaphone, Users, Calendar, 
  ArrowRight, Plus, Clock, FileText, 
  LayoutDashboard, Bell, Search, Menu, 
  ChevronRight, Download, Filter
} from 'lucide-react';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    courses: 0,
    announcements: 0,
    connections: 0,
    events: 0
  });
  const [recentCourses, setRecentCourses] = useState([]);
  const [recentAnnouncements, setRecentAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      navigate('/login');
      return;
    }
    const userData = JSON.parse(userStr);
    setUser(userData);
    const userId = userData.id || userData.idUtilisateur;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [coursesRes, annRes, connRes, eventsRes, notifsRes] = await Promise.allSettled([
          api.get(`/cours?enseignantId=${userId}`),
          api.get('/annonces'),
          api.get(`/enseignants/${userId}/reseau/connexions`),
          api.get('/evenements'),
          api.get(`/notifications/${userId}`)
        ]);

        // Stats & Courses
        if (coursesRes.status === 'fulfilled') {
          const courses = coursesRes.value.data || [];
          setStats(prev => ({ ...prev, courses: courses.length }));
          setRecentCourses(courses.slice(0, 5));
        }

        // Announcements
        if (annRes.status === 'fulfilled') {
          const allAnn = annRes.value.data || [];
          const myAnn = allAnn.filter(a => a.enseignant?.idUtilisateur === userId);
          setStats(prev => ({ ...prev, announcements: myAnn.length }));
          setRecentAnnouncements(myAnn.slice(0, 3));
        }

        // Connections
        if (connRes.status === 'fulfilled') {
          setStats(prev => ({ ...prev, connections: (connRes.value.data || []).length }));
        }

        // Events
        if (eventsRes.status === 'fulfilled') {
          const myEvents = (eventsRes.value.data || []).filter(e => e.createur?.idUtilisateur === userId);
          setStats(prev => ({ ...prev, events: myEvents.length }));
        }

        // Notifications
        if (notifsRes.status === 'fulfilled') {
          setNotifications((notifsRes.value.data || []).slice(0, 5));
        }

      } catch (err) {
        console.error("Erreur chargement dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-linkedin-blue"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Bonjour, {user?.prenom} 👋</h1>
            <p className="text-gray-500 mt-1 capitalize font-medium">{today}</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => navigate('/enseignant/cours')}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-all shadow-sm font-semibold"
            >
              <Plus size={18} /> Nouveau Cours
            </button>
            <button 
              onClick={() => navigate('/enseignant/annonces')}
              className="flex items-center gap-2 px-4 py-2 bg-linkedin-blue text-white rounded-lg hover:bg-blue-700 transition-all shadow-md font-semibold"
            >
              <Plus size={18} /> Créer Annonce
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <KpiCard icon={BookOpen} label="Mes Cours" value={stats.courses} color="blue" />
          <KpiCard icon={Megaphone} label="Mes Annonces" value={stats.announcements} color="purple" />
          <KpiCard icon={Users} label="Mes Connexions" value={stats.connections} color="green" />
          <KpiCard icon={Calendar} label="Mes Événements" value={stats.events} color="orange" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Recent Courses */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="text-blue-600" /> Mes cours récents
                </h2>
                <button onClick={() => navigate('/enseignant/cours')} className="text-linkedin-blue font-bold text-sm hover:underline flex items-center gap-1">
                  Voir tout <ChevronRight size={16} />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/30 text-xs text-gray-500 uppercase font-bold">
                    <tr>
                      <th className="px-6 py-4">Titre / Module</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4 text-right">Fichier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {recentCourses.length > 0 ? recentCourses.map(course => (
                      <tr key={course.idCours} className="hover:bg-blue-50/30 transition-colors group">
                        <td className="px-6 py-4">
                          <p className="font-bold text-gray-900 group-hover:text-linkedin-blue transition-colors">{course.titre}</p>
                          <p className="text-xs text-gray-500">{course.module}</p>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {new Date(course.datePublication).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <a 
                            href={`http://localhost:8083${course.fichierUrl}`} 
                            target="_blank" 
                            rel="noreferrer"
                            className="inline-flex p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-linkedin-blue hover:text-white transition-all"
                          >
                            <Download size={16} />
                          </a>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan="3" className="px-6 py-12 text-center text-gray-400 italic font-medium">Aucun cours publié pour le moment.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Recent Announcements */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Megaphone className="text-purple-600" /> Mes annonces
                </h2>
                <button onClick={() => navigate('/enseignant/annonces')} className="text-linkedin-blue font-bold text-sm hover:underline flex items-center gap-1">
                  Gérer <ChevronRight size={16} />
                </button>
              </div>
              <div className="p-6 grid grid-cols-1 gap-4">
                {recentAnnouncements.length > 0 ? recentAnnouncements.map(ann => (
                  <div key={ann.idAnnonce} className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-all group">
                    <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center shrink-0">
                      <Calendar size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 truncate">{ann.titre}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                        <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full font-bold uppercase tracking-wider text-[9px]">{ann.type}</span>
                        • {new Date(ann.datePublication).toLocaleDateString()}
                      </p>
                    </div>
                    <ArrowRight size={18} className="text-gray-300 group-hover:text-linkedin-blue group-hover:translate-x-1 transition-all" />
                  </div>
                )) : (
                  <div className="text-center py-8 text-gray-400 italic">Aucune annonce récente.</div>
                )}
              </div>
            </section>
          </div>

          {/* Sidebar Column */}
          <div className="space-y-8">
            
            {/* Activity / Notifications */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-5 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Bell className="text-orange-500" size={20} /> Activité récente
                </h2>
              </div>
              <div className="p-2">
                {notifications.length > 0 ? notifications.map(notif => (
                  <div key={notif.idNotification} className="p-4 rounded-xl hover:bg-gray-50 transition-all flex gap-3 border-b border-gray-50 last:border-0">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0"></div>
                    <div className="min-w-0">
                      <p className="text-sm text-gray-700 leading-snug">{notif.contenu}</p>
                      <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1 font-medium">
                        <Clock size={10} /> {new Date(notif.dateNotification).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-12 text-gray-400 text-sm">Aucune nouvelle notification.</div>
                )}
              </div>
              {notifications.length > 0 && (
                <button 
                  onClick={() => navigate('/notifications')}
                  className="w-full py-3 text-sm font-bold text-gray-500 hover:bg-gray-50 hover:text-linkedin-blue transition-all border-t border-gray-50"
                >
                  Voir toutes les notifications
                </button>
              )}
            </section>

            {/* Quick Tips or Stats Box */}
            <section className="bg-gradient-to-br from-linkedin-blue to-blue-800 rounded-2xl p-6 text-white shadow-lg">
              <h3 className="font-bold text-lg mb-2">Conseil du jour</h3>
              <p className="text-blue-100 text-sm leading-relaxed mb-4 opacity-90">
                Maintenez votre profil à jour pour attirer plus de connexions avec d'autres enseignants et étudiants.
              </p>
              <button 
                onClick={() => navigate('/profil')}
                className="w-full py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-bold transition-all"
              >
                Gérer mon profil
              </button>
            </section>

          </div>

        </div>
      </div>
    </div>
  );
};

const KpiCard = ({ icon: Icon, label, value, color }) => {
  const colors = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    green: "bg-green-50 text-green-600 border-green-100",
    orange: "bg-orange-50 text-orange-600 border-orange-100",
  };
  
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-all group border-b-4" style={{ borderColor: color === 'blue' ? '#0a66c2' : color === 'purple' ? '#7c3aed' : color === 'green' ? '#16a34a' : '#f97316' }}>
      <div className="flex justify-between items-center">
        <div className={`p-3 rounded-xl ${colors[color]} border shrink-0 group-hover:scale-110 transition-transform`}>
          <Icon size={24} />
        </div>
        <div className="text-right">
          <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{label}</p>
          <p className="text-3xl font-black text-gray-900 tracking-tight">{value}</p>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;