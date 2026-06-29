import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Users, FileText, Component, Network, ArrowUpRight, ArrowRight } from 'lucide-react';
import Badge from '../components/Badge';
import SkeletonCard from '../components/SkeletonCard';

const AnimatedValue = ({ end, duration = 1500 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeProgress * end));

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };
    requestAnimationFrame(animate);
  }, [end, duration]);

  return <span>{count}</span>;
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentSignals, setRecentSignals] = useState([]);
  const [rolesCount, setRolesCount] = useState({ ETUDIANT: 0, ENSEIGNANT: 0, ADMIN: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, signalsRes, postsRes, groupesRes, projetsRes] = await Promise.allSettled([
          api.get('/admin/users'),
          api.get('/admin/signaux'),
          api.get('/admin/posts'),
          api.get('/admin/groupes'),
          api.get('/admin/projets')
        ]);

        let calculatedStats = {
          totalUtilisateurs: 0,
          totalPosts: 0,
          totalGroupes: 0,
          totalProjets: 0,
          comptesActifs: 0,
          comptesInactifs: 0
        };

        let users = [];
        if (usersRes.status === 'fulfilled') {
          users = Array.isArray(usersRes.value.data) ? usersRes.value.data : [];
          calculatedStats.totalUtilisateurs = users.length;
          calculatedStats.comptesActifs = users.filter(u => u.actif).length;
          calculatedStats.comptesInactifs = users.filter(u => !u.actif).length;
        }

        if (postsRes.status === 'fulfilled') {
          calculatedStats.totalPosts = Array.isArray(postsRes.value.data) ? postsRes.value.data.length : 0;
        }

        if (groupesRes.status === 'fulfilled') {
          calculatedStats.totalGroupes = Array.isArray(groupesRes.value.data) ? groupesRes.value.data.length : 0;
        }

        if (projetsRes.status === 'fulfilled') {
          calculatedStats.totalProjets = Array.isArray(projetsRes.value.data) ? projetsRes.value.data.length : 0;
        }

        try {
          const statsRes = await api.get('/admin/stats');
          if (statsRes.data && statsRes.data.totalUtilisateurs !== undefined) {
            setStats(statsRes.data);
          } else {
            setStats(calculatedStats);
          }
        } catch (statsErr) {
          console.warn("L'endpoint /admin/stats a échoué. Utilisation du fallback calculé.");
          setStats(calculatedStats);
        }

        // Process users
        const sortedUsers = [...users].sort((a, b) => b.idUtilisateur - a.idUtilisateur).slice(0, 5);
        setRecentUsers(sortedUsers);

        // Count roles
        const roles = { ETUDIANT: 0, ENSEIGNANT: 0, ADMIN: 0 };
        users.forEach(u => {
          if (u.role === 'ETUDIANT') roles.ETUDIANT++;
          else if (u.role === 'ENSEIGNANT') roles.ENSEIGNANT++;
          else if (u.role === 'ROLE_ADMIN' || u.role === 'ADMIN') roles.ADMIN++;
        });
        setRolesCount(roles);

        // Process signals
        if (signalsRes.status === 'fulfilled') {
          const signals = Array.isArray(signalsRes.value.data) ? signalsRes.value.data : [];
          setRecentSignals(signals.slice(0, 5));
        }

      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-gray-200 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  const totalUsers = stats?.totalUtilisateurs || 0;
  const actives = stats?.comptesActifs || 0;
  const inactives = stats?.comptesInactifs || 0;

  // SVG Donut Calculations
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const totalRoles = rolesCount.ETUDIANT + rolesCount.ENSEIGNANT + rolesCount.ADMIN;
  const etudiantPct = totalRoles === 0 ? 0 : rolesCount.ETUDIANT / totalRoles;
  const enseignantPct = totalRoles === 0 ? 0 : rolesCount.ENSEIGNANT / totalRoles;
  const adminPct = totalRoles === 0 ? 0 : rolesCount.ADMIN / totalRoles;

  const etudiantDash = etudiantPct * circumference;
  const enseignantDash = enseignantPct * circumference;
  const adminDash = adminPct * circumference;
  const enseignantOffset = circumference - etudiantDash;
  const adminOffset = enseignantOffset - enseignantDash;

  return (
    <div className="pb-8">
      {/* SECTION 1 : Bonjour */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Bonjour, Admin 👋</h1>
        <p className="text-gray-500 capitalize">{today}</p>
      </div>

      {/* SECTION 2 : 4 Cartes KPI */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KpiCard
          title="Total Utilisateurs"
          value={stats?.totalUtilisateurs || 0}
          icon={Users}
          color="text-blue-600"
          bg="bg-blue-100"
          trend="+12%"
          delay="0s"
        />
        <KpiCard
          title="Total Posts"
          value={stats?.totalPosts || 0}
          icon={FileText}
          color="text-green-600"
          bg="bg-green-100"
          trend="+8%"
          delay="0.1s"
        />
        <KpiCard
          title="Total Groupes"
          value={stats?.totalGroupes || 0}
          icon={Component}
          color="text-yellow-600"
          bg="bg-yellow-100"
          trend="+5%"
          delay="0.2s"
        />
        <KpiCard
          title="Total Projets"
          value={stats?.totalProjets || 0}
          icon={Network}
          color="text-purple-600"
          bg="bg-purple-100"
          trend="+18%"
          delay="0.3s"
        />
      </div>

      {/* SECTION 3 : Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Graphique 1: Actifs vs Inactifs (Barres SVG) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
          <h2 className="text-lg font-bold text-gray-900 mb-6">Actifs vs Inactifs</h2>
          <div className="flex justify-around items-end h-48 pb-6 border-b border-gray-100 relative">
            <div className="flex flex-col items-center gap-2 group">
              <span className="font-bold text-gray-700 text-sm group-hover:-translate-y-1 transition-transform"><AnimatedValue end={actives} /></span>
              <div className="w-16 bg-green-500 rounded-t-md transition-all duration-1000 ease-out" style={{ height: totalUsers === 0 ? 0 : `${(actives / totalUsers) * 120}px` }}></div>
              <span className="text-sm font-medium text-gray-500 absolute -bottom-6">Actifs</span>
            </div>
            <div className="flex flex-col items-center gap-2 group">
              <span className="font-bold text-gray-700 text-sm group-hover:-translate-y-1 transition-transform"><AnimatedValue end={inactives} /></span>
              <div className="w-16 bg-red-400 rounded-t-md transition-all duration-1000 ease-out" style={{ height: totalUsers === 0 ? 0 : `${(inactives / totalUsers) * 120}px` }}></div>
              <span className="text-sm font-medium text-gray-500 absolute -bottom-6">Inactifs</span>
            </div>
          </div>
        </div>

        {/* Graphique 2: Donut Répartition Rôle */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-fadeInUp" style={{ animationDelay: '0.5s' }}>
          <h2 className="text-lg font-bold text-gray-900 mb-6">Répartition par rôle</h2>
          <div className="flex items-center justify-center gap-8">
            <div className="relative w-40 h-40">
              <svg viewBox="0 0 120 120" className="transform -rotate-90 w-full h-full">
                {totalRoles > 0 ? (
                  <>
                    {/* Admin (Purple) */}
                    <circle cx="60" cy="60" r={radius} fill="transparent" stroke="#a855f7" strokeWidth="20"
                      strokeDasharray={`${adminDash} ${circumference}`} strokeDashoffset={adminOffset}
                      className="transition-all duration-1000" />
                    {/* Enseignant (Green) */}
                    <circle cx="60" cy="60" r={radius} fill="transparent" stroke="#22c55e" strokeWidth="20"
                      strokeDasharray={`${enseignantDash} ${circumference}`} strokeDashoffset={enseignantOffset}
                      className="transition-all duration-1000" />
                    {/* Etudiant (Blue) */}
                    <circle cx="60" cy="60" r={radius} fill="transparent" stroke="#3b82f6" strokeWidth="20"
                      strokeDasharray={`${etudiantDash} ${circumference}`}
                      className="transition-all duration-1000" />
                  </>
                ) : (
                  <circle cx="60" cy="60" r={radius} fill="transparent" stroke="#f3f4f6" strokeWidth="20" />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-800"><AnimatedValue end={totalRoles} /></span>
                <span className="text-xs text-gray-500 uppercase">Total</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                <div><p className="text-sm font-bold text-gray-800">Étudiants</p><p className="text-xs text-gray-500">{rolesCount.ETUDIANT}</p></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-green-500"></div>
                <div><p className="text-sm font-bold text-gray-800">Enseignants</p><p className="text-xs text-gray-500">{rolesCount.ENSEIGNANT}</p></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-purple-500"></div>
                <div><p className="text-sm font-bold text-gray-800">Admins</p><p className="text-xs text-gray-500">{rolesCount.ADMIN}</p></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4 : Tableaux */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 5 Derniers Inscrits */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fadeInUp" style={{ animationDelay: '0.6s' }}>
          <div className="p-5 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
            <h2 className="text-lg font-bold text-gray-900">5 Derniers inscrits</h2>
            <Link to="/admin/users" className="text-sm text-linkedin-blue font-semibold hover:underline">Voir tout</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3">Utilisateur</th>
                  <th className="px-4 py-3">Rôle</th>
                  <th className="px-4 py-3">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentUsers.map(user => (
                  <tr key={user.idUtilisateur} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-700 font-bold text-xs">
                          {user.prenom?.charAt(0)}{user.nom?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{user.prenom} {user.nom}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge type={user.role === 'ROLE_ADMIN' ? 'purple' : user.role === 'ENSEIGNANT' ? 'success' : 'info'} label={user.role.replace('ROLE_', '')} />
                    </td>
                    <td className="px-4 py-3">
                      <Badge type={user.actif ? 'success' : 'danger'} label={user.actif ? 'Actif' : 'Inactif'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Signaux Récents */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fadeInUp" style={{ animationDelay: '0.7s' }}>
          <div className="p-5 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
            <h2 className="text-lg font-bold text-gray-900">Signaux récents</h2>
            <Link to="/admin/moderation" className="text-sm text-linkedin-blue font-semibold hover:underline">Voir tout</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3">Raison</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentSignals.map(signal => (
                  <tr key={signal.idSignal} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 truncate max-w-[150px]">{signal.raison}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        type={signal.statut === 'EN_ATTENTE' ? 'warning' : signal.statut === 'TRAITE' ? 'success' : 'danger'}
                        label={signal.statut.replace('_', ' ')}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link to="/admin/moderation" className="inline-flex items-center text-sm font-medium text-linkedin-blue hover:text-blue-800">
                        Traiter <ArrowRight size={14} className="ml-1" />
                      </Link>
                    </td>
                  </tr>
                ))}
                {recentSignals.length === 0 && (
                  <tr><td colSpan="3" className="px-4 py-8 text-center text-gray-500">Aucun signal récent</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const KpiCard = ({ title, value, icon: Icon, color, bg, trend, delay }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 relative overflow-hidden animate-fadeInUp" style={{ animationDelay: delay }}>
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-lg ${bg} ${color}`}>
        <Icon size={24} />
      </div>
      <span className="flex items-center text-sm font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
        {trend} <ArrowUpRight size={14} className="ml-1" />
      </span>
    </div>
    <h3 className="text-gray-500 text-sm font-medium mb-1">{title}</h3>
    <p className="text-3xl font-bold text-gray-900">
      <AnimatedValue end={value} />
    </p>
  </div>
);

export default Dashboard;
