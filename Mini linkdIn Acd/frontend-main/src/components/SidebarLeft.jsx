import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import api from '../api';

const SidebarLeft = ({ currentUser }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };
  const backendOrigin = (api.defaults.baseURL || '').replace(/\/api\/?$/, '');

  const resolveMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) return url;
    const normalized = String(url).replace(/\\/g, '/');
    if (normalized.startsWith('/images/') || normalized.startsWith('images/') || normalized.startsWith('/assets/') || normalized.startsWith('assets/')) {
      return normalized.startsWith('/') ? normalized : `/${normalized}`;
    }
    if (normalized.startsWith('/uploads/')) return `${backendOrigin}${normalized}`;
    if (normalized.startsWith('uploads/')) return `${backendOrigin}/${normalized}`;
    if (normalized.startsWith('/')) return `${backendOrigin}${normalized}`;
    return `${backendOrigin}/${normalized}`;
  };

  const displayName = `${currentUser?.prenom || 'Lucas'} ${currentUser?.nom || 'Martin'}`.trim();
  const subtitle = currentUser?.filiere
    ? `${currentUser.filiere} • ${currentUser?.niveauEtude || 'Master 2'}`
    : 'Informatique • Master 2';

  const photoUrl = resolveMediaUrl(currentUser?.photoProfil || '/images/lucas.png');

  return (
    <div className="glass-card p-0 overflow-hidden sticky top-20">
      {/* Cover Image */}
      <div className="h-16 w-full bg-gray-200">
        <img
          src="https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=500&q=80"
          alt="cover"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Profile Info */}
      <div className="px-4 pb-4 relative text-center">
        <Link to="/profil" className="block relative group">
          <div className="relative w-20 h-20 mx-auto -mt-10">
            <div className="w-full h-full rounded-full bg-white border-2 border-white shadow-sm overflow-hidden flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={displayName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div
                className={`bg-linkedin-blue text-white w-full h-full items-center justify-center text-2xl font-bold ${photoUrl ? 'hidden' : 'flex'}`}
              >
                {displayName.split(' ').map((n) => n.charAt(0)).join('').slice(0, 2).toUpperCase()}
              </div>
            </div>
            {/* Online Status Indicator */}
            <div className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full shadow-sm"></div>
          </div>
          <h3 className="mt-3 text-[17px] font-bold text-gray-900 group-hover:text-linkedin-blue transition-colors">
            {displayName}
          </h3>
        </Link>
        <p className="text-sm text-blue-600 font-medium mt-1">
          {currentUser?.filiere ? `Étudiant en ${currentUser.niveauEtude || 'Master 2'} ${currentUser.filiere}` : 'Étudiant en Master 2 Informatique'}
        </p>
      </div>

      <div className="border-t border-gray-200 py-3">
        <div className="px-4 py-1 flex justify-between items-center hover:bg-gray-100 cursor-pointer transition-colors">
          <span className="text-xs font-semibold text-gray-500">Connexions</span>
          <span className="text-xs font-semibold text-linkedin-blue">{currentUser?.nbConnexions || 0}</span>
        </div>
        <div className="px-4 py-1 flex justify-between items-center hover:bg-gray-100 cursor-pointer transition-colors mt-1">
          <span className="text-xs font-semibold text-gray-500">Abonnés</span>
          <span className="text-xs font-semibold text-linkedin-blue">{currentUser?.nbAbonnes || 0}</span>
        </div>
        <div className="px-4 py-1 flex justify-between items-center hover:bg-gray-100 cursor-pointer transition-colors mt-1">
          <span className="text-xs font-semibold text-gray-500">Vues de profil</span>
          <span className="text-xs font-semibold text-linkedin-blue">{currentUser?.nbVuesProfil || 0}</span>
        </div>
      </div>

      <div className="border-t border-gray-200 p-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Accès rapide</h4>
        <div className="space-y-2 text-xs text-gray-600 font-medium">
          <Link to="/projets" className="block hover:bg-gray-100 rounded-md px-2 py-1 cursor-pointer">Mes projets</Link>
          <Link to="/offres-stage" className="block hover:bg-gray-100 rounded-md px-2 py-1 cursor-pointer">Offres de stage</Link>
          <button
            onClick={() => navigate('/profil', { state: { activeTab: 'CERT' } })}
            className="w-full text-left hover:bg-gray-100 rounded-md px-2 py-1 cursor-pointer transition-colors"
          >
            Mes certifications
          </button>
          <Link to="/groupes" className="block hover:bg-gray-100 rounded-md px-2 py-1 cursor-pointer">Groupes</Link>
          <Link to="/evenements" className="block hover:bg-gray-100 rounded-md px-2 py-1 cursor-pointer">Événements</Link>
          <Link to="/enregistres" className="block hover:bg-gray-100 rounded-md px-2 py-1 cursor-pointer">Enregistrés</Link>
        </div>
      </div>
    </div>
  );
};

export default SidebarLeft;
