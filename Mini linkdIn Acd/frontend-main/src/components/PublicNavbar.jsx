import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const PublicNavbar = ({ scrolled = false, solid = false }) => {
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  
  // Decide background and padding classes
  const isSolid = solid || scrolled;
  const navBgClass = isSolid 
    ? 'bg-white/95 backdrop-blur-sm shadow-md py-3 border-b border-gray-100' 
    : 'bg-transparent py-5';
  const textClass = 'text-gray-600 hover:text-linkedin-blue font-medium transition-colors';

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${navBgClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2.5 active:scale-95 transition-transform group">
            <div className="bg-linkedin-blue text-white p-1.5 rounded-lg text-xl font-bold leading-none shadow-sm group-hover:bg-blue-700 transition-colors">
              in
            </div>
            <span className="text-xl font-extrabold text-linkedin-blue tracking-tight">
              Mini LinkedIn <span className="text-blue-800 font-medium text-lg">Académique</span>
            </span>
          </Link>
          
          {/* Middle Links (Visible only on Home Page, or pointing to home anchors) */}
          <div className="hidden md:flex space-x-8">
            <a 
              href={isHomePage ? '#fonctionnalites' : '/#fonctionnalites'} 
              className={textClass}
            >
              Fonctionnalités
            </a>
            <a 
              href={isHomePage ? '#comment-ca-marche' : '/#comment-ca-marche'} 
              className={textClass}
            >
              Comment ça marche
            </a>
            <a 
              href={isHomePage ? '#temoignages' : '/#temoignages'} 
              className={textClass}
            >
              Témoignages
            </a>
          </div>
          
          {/* Right CTA Actions */}
          <div className="flex space-x-4">
            <Link 
              to="/login" 
              className={`px-5 py-2.5 rounded-full font-semibold text-sm transition-all active:scale-95 ${
                isSolid 
                  ? 'text-linkedin-blue border border-linkedin-blue hover:bg-blue-50' 
                  : 'text-linkedin-blue border border-linkedin-blue/30 bg-white/80 hover:bg-white backdrop-blur-sm'
              }`}
            >
              Se connecter
            </Link>
            <Link 
              to="/register" 
              className="px-5 py-2.5 rounded-full font-semibold text-sm text-white bg-linkedin-blue hover:bg-blue-700 transition-all shadow-sm hover:shadow-md active:scale-95"
            >
              S'inscrire
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default PublicNavbar;
