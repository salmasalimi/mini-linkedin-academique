import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, User, GraduationCap, FolderKanban, Users, Settings } from 'lucide-react';

const Item = ({ to, icon, active }) => (
  <Link
    to={to}
    className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
      active ? 'bg-white/20 text-white shadow-sm' : 'text-white/80 hover:bg-white/10 hover:text-white'
    }`}
  >
    {React.cloneElement(icon, { className: 'w-5 h-5' })}
  </Link>
);

const AcademicSidebar = () => {
  const location = useLocation();

  return (
    <aside className="hidden md:flex flex-col items-center py-5 px-3 w-20 bg-gradient-to-b from-[#0A66C2] to-[#084f98] rounded-2xl shadow-sm">
      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-8">
        <span className="text-linkedin-blue font-black text-xl">in</span>
      </div>

      <div className="flex flex-col gap-3">
        <Item to="/feed" icon={<Home />} active={location.pathname.startsWith('/feed')} />
        <Item to="/profil" icon={<User />} active={location.pathname.startsWith('/profil')} />
        <Item to="/projets" icon={<FolderKanban />} active={location.pathname.startsWith('/projets')} />
        <Item to="/reseau" icon={<Users />} active={location.pathname.startsWith('/reseau')} />
        <Item to="/groupes" icon={<GraduationCap />} active={location.pathname.startsWith('/groupes')} />
      </div>

      <div className="mt-auto pt-6">
        <Item to="#" icon={<Settings />} active={false} />
      </div>
    </aside>
  );
};

export default AcademicSidebar;

