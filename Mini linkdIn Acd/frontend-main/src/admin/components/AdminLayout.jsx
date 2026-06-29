import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, ShieldAlert, FileText, Shield, Settings, LogOut, Bell, Search, Menu, X, Briefcase, GraduationCap } from 'lucide-react';
import api from '../../api';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [adminUser, setAdminUser] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [pendingSignalsCount, setPendingSignalsCount] = useState(0);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  useEffect(() => {
    const loadUser = () => {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        setAdminUser(JSON.parse(userStr));
      }
    };

    loadUser();

    // Listen for custom event from Settings.jsx
    window.addEventListener('user-profile-updated', loadUser);

    const fetchSignals = async () => {
      try {
        const res = await api.get('/admin/signaux');
        const pending = res.data.filter(s => s.statut === 'EN_ATTENTE').length;
        setPendingSignalsCount(pending);
      } catch (err) {
        console.error("Erreur fetch signaux:", err);
      }
    };
    fetchSignals();

    return () => {
      window.removeEventListener('user-profile-updated', loadUser);
    };
  }, []);

  const handleLogout = (target) => {
    localStorage.removeItem('user');
    setIsLogoutModalOpen(false);
    if (target === 'login') {
      navigate('/login');
    } else {
      navigate('/');
    }
  };

  const navItems = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Tableau de bord' },
    { path: '/admin/users', icon: Users, label: 'Utilisateurs' },
    { path: '/admin/enseignants', icon: GraduationCap, label: 'Enseignants' },
    { path: '/admin/moderation', icon: ShieldAlert, label: 'Modération' },
    { path: '/admin/contenus', icon: FileText, label: 'Contenus' },
    { path: '/admin/offres', icon: Briefcase, label: 'Offres de stages' },
    { path: '/admin/roles', icon: Shield, label: 'Rôles' },
    { path: '/admin/settings', icon: Settings, label: 'Paramètres' },
  ];

  const getBreadcrumb = () => {
    const path = location.pathname;
    if (path.includes('/dashboard')) return 'Tableau de bord';
    if (path.includes('/users')) return 'Gestion des Utilisateurs';
    if (path.includes('/enseignants')) return 'Gestion des Enseignants';
    if (path.includes('/moderation')) return 'Modération des Signaux';
    if (path.includes('/contenus')) return 'Gestion des Contenus';
    if (path.includes('/roles')) return 'Gestion des Rôles';
    if (path.includes('/settings')) return 'Paramètres';
    if (path.includes('/offres')) return 'Offres de Stages';
    return 'Administration';
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-gray-200 w-[260px]">
      {/* Header */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <div className="bg-linkedin-blue text-white p-1.5 rounded text-lg font-bold leading-none mr-3">in</div>
        <span className="text-xl font-bold text-gray-900 tracking-tight">Admin Panel</span>
      </div>

      {/* User Info */}
      <div className="p-6 border-b border-gray-100 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-blue-100 text-linkedin-blue flex items-center justify-center font-bold text-lg border-2 border-white shadow-sm overflow-hidden">
          {adminUser?.photo_profil ? (
            <img src={adminUser.photo_profil.startsWith('data:') || adminUser.photo_profil.startsWith('http') ? adminUser.photo_profil : `http://localhost:8083${adminUser.photo_profil}`} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            adminUser ? adminUser.prenom?.charAt(0) + adminUser.nom?.charAt(0) : 'AD'
          )}
        </div>
        <div>
          <div className="font-bold text-gray-900">{adminUser ? `${adminUser.prenom} ${adminUser.nom}` : 'Super Admin'}</div>
          <span className="inline-block mt-1 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">
            {adminUser ? adminUser.role : 'ROLE_ADMIN'}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
        {navItems.map((item, idx) => (
          item.disabled ? (
            <div key={idx} className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-400 cursor-not-allowed font-medium opacity-60">
              <item.icon size={20} />
              {item.label}
            </div>
          ) : (
            <NavLink
              key={idx}
              to={item.path}
              className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-150 font-medium relative ${isActive
                  ? 'text-linkedin-blue bg-blue-50'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
            >
              {({ isActive }) => (
                <>
                  {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-linkedin-blue rounded-r-full"></div>}
                  <item.icon size={20} className={isActive ? 'text-linkedin-blue' : 'text-gray-500'} />
                  {item.label}
                </>
              )}
            </NavLink>
          )
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => setIsLogoutModalOpen(true)}
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors active:scale-95"
        >
          <LogOut size={18} />
          Déconnexion
        </button>
      </div>

      {/* Logout Choice Modal */}
      {isLogoutModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all animate-scaleIn">
            <div className="p-8 text-center">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <LogOut size={40} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Déconnexion</h3>
              <p className="text-gray-500 mb-8 px-4">Où souhaitez-vous aller après vous être déconnecté ?</p>

              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={() => handleLogout('login')}
                  className="flex items-center justify-center gap-3 w-full py-4 bg-linkedin-blue text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
                >
                  Passer à la page Login
                </button>
                <button
                  onClick={() => handleLogout('feed')}
                  className="flex items-center justify-center gap-3 w-full py-4 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all active:scale-[0.98]"
                >
                  Retourner à l'Accueil (Feed)
                </button>
                <button
                  onClick={() => setIsLogoutModalOpen(false)}
                  className="mt-2 text-sm font-semibold text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans text-gray-900">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-gray-900/50 z-40 lg:hidden" onClick={() => setIsMobileMenuOpen(false)}></div>
      )}

      {/* Sidebar Desktop & Mobile */}
      <div className={`fixed inset-y-0 left-0 z-50 transform lg:transform-none lg:relative transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <SidebarContent />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 relative z-10 shadow-sm">
          <div className="flex items-center flex-1">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md mr-2"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-xl font-semibold text-gray-800 hidden sm:block">{getBreadcrumb()}</h1>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 flex-1 justify-end">
            <div className="hidden sm:flex items-center relative w-full max-w-xs">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <Search size={18} />
              </div>
              <input
                type="text"
                placeholder="Rechercher..."
                className="w-full pl-10 pr-4 py-2 bg-gray-100 border-transparent rounded-full text-sm focus:border-linkedin-blue focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all"
              />
            </div>

            <div className="flex items-center gap-3">
              <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <Bell size={20} />
                {pendingSignalsCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
                    {pendingSignalsCount}
                  </span>
                )}
              </button>

              <div className="h-8 w-8 rounded-full bg-blue-100 text-linkedin-blue flex items-center justify-center font-bold text-sm border border-blue-200 cursor-pointer overflow-hidden">
                {adminUser?.photo_profil ? (
                  <img src={adminUser.photo_profil.startsWith('data:') || adminUser.photo_profil.startsWith('http') ? adminUser.photo_profil : `http://localhost:8083${adminUser.photo_profil}`} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  adminUser ? adminUser.prenom?.charAt(0) + adminUser.nom?.charAt(0) : 'AD'
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-gray-50 relative">
          <div className="mx-auto w-full max-w-7xl animate-fadeInUp">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
