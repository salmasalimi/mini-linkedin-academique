import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import api, { resolveMediaUrl } from '../api';

const SidebarEnseignant = ({ currentUser }) => {
    const navigate = useNavigate();
    const [fullUser, setFullUser] = useState(currentUser);

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    const userId = currentUser?.id || currentUser?.idUtilisateur;

    useEffect(() => {
        if (!userId) return;
        const fetchFullProfile = async () => {
            try {
                const res = await api.get(`/enseignants/${userId}/profil-complet`);
                if (res.data) {
                    setFullUser(prev => ({ ...prev, ...res.data }));
                }
            } catch (err) {
                console.error("SidebarEnseignant: error fetching full profile", err);
            }
        };
        fetchFullProfile();
    }, [userId, currentUser]);

    const displayName =
        `${fullUser?.prenom || 'Prof'} ${fullUser?.nom || ''}`.trim();

    const subtitle = fullUser?.specialite || 'Enseignant';

    return (
        <div className="glass-card p-0 overflow-hidden sticky top-20">

            {/* COVER */}
            <div className="h-16 w-full bg-gray-200">
                <img
                    src="https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=500&q=80"
                    alt="cover"
                    className="w-full h-full object-cover"
                />
            </div>

            {/* PROFILE */}
            <div className="px-4 pb-4 relative text-center">

                <Link
                    to={`/profil-complet/${userId}`}
                    className="block relative group"
                >

                    <div className="relative w-20 h-20 mx-auto -mt-10">
                        {(fullUser?.photoProfil || fullUser?.profil?.photo) ? (
                            <img 
                                src={resolveMediaUrl(fullUser.photoProfil || fullUser.profil.photo)} 
                                alt="Photo profil" 
                                className="w-full h-full rounded-full object-cover border-2 border-white shadow-sm overflow-hidden group-hover:scale-105 transition"
                            />
                        ) : (
                            <div className="w-full h-full rounded-full bg-blue-100 text-blue-700 border-2 border-white shadow-sm flex items-center justify-center text-2xl font-bold overflow-hidden group-hover:scale-105 transition">
                                {displayName
                                    .split(' ')
                                    .map(n => n.charAt(0))
                                    .join('')
                                    .slice(0, 2)
                                    .toUpperCase()}
                            </div>
                        )}
                        <div className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                    </div>

                    <h3 className="mt-3 text-[17px] font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {displayName}
                    </h3>

                </Link>

                <p className="text-sm text-blue-600 font-medium mt-1">
                    {subtitle}
                </p>

            </div>

            {/* STATS */}
            <div className="border-t border-gray-200 py-3">
                <div className="px-4 py-1 flex justify-between items-center hover:bg-gray-100 cursor-pointer transition-colors">
                    <span className="text-xs font-semibold text-gray-500">Connexions</span>
                    <span className="text-xs font-semibold text-linkedin-blue">{fullUser?.nbConnexions || 15}</span>
                </div>
                <div className="px-4 py-1 flex justify-between items-center hover:bg-gray-100 cursor-pointer transition-colors mt-1">
                    <span className="text-xs font-semibold text-gray-500">Abonnés</span>
                    <span className="text-xs font-semibold text-linkedin-blue">{fullUser?.nbAbonnes || 32}</span>
                </div>
                <div className="px-4 py-1 flex justify-between items-center hover:bg-gray-100 cursor-pointer transition-colors mt-1">
                    <span className="text-xs font-semibold text-gray-500">Vues de profil</span>
                    <span className="text-xs font-semibold text-linkedin-blue">{fullUser?.nbVuesProfil || 10}</span>
                </div>
            </div>

            {/* QUICK ACCESS */}
            <div className="border-t border-gray-200 p-4">

                <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Accès rapide
                </h4>

                <div className="space-y-2 text-xs text-gray-600 font-medium">

                    <Link to="/enseignant/cours" className="block hover:bg-gray-100 rounded-md px-2 py-1">
                        📚 Mes cours
                    </Link>

                    <Link to="/enseignant/offres" className="block hover:bg-gray-100 rounded-md px-2 py-1">
                        🎓 Offres de stages
                    </Link>

                    {/* ✅ PAGE ANNONCES */}
                    <Link to="/enseignant/annonces" className="block hover:bg-gray-100 rounded-md px-2 py-1">
                        📢 Mes annonces
                    </Link>



                    <Link to="/groupes" className="block hover:bg-gray-100 rounded-md px-2 py-1">
                        👥 Groupes
                    </Link>

                    {/* FIXED EVENT */}
                    <Link to="/evenements" className="block hover:bg-gray-100 rounded-md px-2 py-1">
                        📅 Événements
                    </Link>

                </div>
            </div>

            {/* LOGOUT */}
            <div className="border-t border-gray-200 p-4">

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 text-red-500 hover:bg-red-50 rounded-md px-2 py-2 text-sm font-medium"
                >
                    <LogOut size={16} />
                    Déconnexion
                </button>

            </div>

        </div>
    );
};

export default SidebarEnseignant;