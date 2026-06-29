import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api';
import { Bell, Check, Trash2, User, MessageSquare, ThumbsUp, MessageCircle } from 'lucide-react';

const Notifications = () => {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('Toutes');

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (!userStr) {
            navigate('/login');
            return;
        }
        const user = JSON.parse(userStr);
        setCurrentUser(user);
        fetchNotifications(user.id || user.idUtilisateur);
    }, [navigate]);

    const fetchNotifications = async (userId) => {
        try {
            const res = await api.get(`/notifications/user/${userId}`);
            // Sort newest first
            const sorted = (res.data || []).sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation));
            setNotifications(sorted);
        } catch (err) {
            console.error('Erreur chargement notifications:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (idNotification) => {
        try {
            await api.put(`/notifications/${idNotification}/lu`);
            setNotifications(notifications.map(n => n.idNotification === idNotification ? { ...n, estLue: true } : n));
        } catch (err) {
            console.error('Erreur mark as read', err);
        }
    };

    const handleDelete = async (idNotification) => {
        try {
            await api.delete(`/notifications/${idNotification}`);
            setNotifications(notifications.filter(n => n.idNotification !== idNotification));
        } catch (err) {
            console.error('Erreur delete', err);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            const currentId = currentUser.id || currentUser.idUtilisateur;
            await api.put(`/notifications/user/${currentId}/lu-toutes`);
            setNotifications(notifications.map(n => ({ ...n, estLue: true })));
        } catch (err) {
            console.error("Failed to mark all as read:", err);
        }
    };

    const getFilteredNotifications = () => {
        switch (activeTab) {
            case 'Non lues':
                return notifications.filter(n => !n.estLue);
            case 'Connexions':
                return notifications.filter(n => n.type === 'CONNEXION');
            case 'Interactions':
                return notifications.filter(n => n.type === 'LIKE' || n.type === 'COMMENTAIRE' || n.type === 'MESSAGE');
            case 'Toutes':
            default:
                return notifications;
        }
    };

    // Grouper temporellement
    const groupNotifications = (notifs) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const lastWeek = new Date(today);
        lastWeek.setDate(lastWeek.getDate() - 7);

        const grouped = {
            "Aujourd'hui": [],
            "Hier": [],
            "Cette semaine": [],
            "Plus tôt": []
        };

        notifs.forEach(n => {
            const nDate = new Date(n.dateCreation);
            if (nDate >= today) {
                grouped["Aujourd'hui"].push(n);
            } else if (nDate >= yesterday) {
                grouped["Hier"].push(n);
            } else if (nDate >= lastWeek) {
                grouped["Cette semaine"].push(n);
            } else {
                grouped["Plus tôt"].push(n);
            }
        });

        return grouped;
    };

    const filteredNotifs = getFilteredNotifications();
    const groupedNotifs = groupNotifications(filteredNotifs);

    const getIconForType = (type) => {
        switch (type) {
            case 'MESSAGE': return <MessageCircle className="w-5 h-5" />;
            case 'CONNEXION': return <User className="w-5 h-5" />;
            case 'LIKE': return <ThumbsUp className="w-5 h-5" />;
            case 'COMMENTAIRE': return <MessageSquare className="w-5 h-5" />;
            default: return <Bell className="w-5 h-5" />;
        }
    };

    if (loading) return <div className="text-center py-20 text-gray-500">Chargement...</div>;

    return (
        <div className="bg-[#EDF3F8] min-h-screen pb-10 font-sans text-gray-900">
            <Navbar />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">

                {/* Header Block */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-4 sm:mb-0">Notifications</h1>
                </div>

                {/* Global Toolbar matching Mockup */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8 p-1 flex flex-col sm:flex-row justify-between items-center overflow-hidden">
                    <div className="flex flex-wrap gap-1 w-full sm:w-auto p-1">
                        {['Toutes', 'Non lues', 'Connexions', 'Interactions'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === tab ? 'bg-blue-50 text-blue-700 shadow-sm' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
                            >
                                {tab} {tab === 'Non lues' && notifications.filter(n => !n.estLue).length > 0 && <span className="ml-1 px-1.5 py-0.5 bg-red-500 text-white text-[10px] rounded-full">{notifications.filter(n => !n.estLue).length}</span>}
                            </button>
                        ))}
                    </div>

                    <div className="p-2 sm:p-0 sm:pr-3 w-full sm:w-auto text-center">
                        <button onClick={handleMarkAllRead} className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg text-sm font-bold hover:bg-blue-50 transition w-full sm:w-auto flex items-center justify-center gap-2">
                            <Check className="w-4 h-4" /> Tout marquer comme lu
                        </button>
                    </div>
                </div>

                <div className="space-y-8">
                    {Object.entries(groupedNotifs).map(([groupName, groupItems]) => {
                        if (groupItems.length === 0) return null;
                        return (
                            <div key={groupName} className="space-y-3">
                                <h2 className="text-lg font-bold text-gray-800 ml-1">{groupName}</h2>

                                <div className="space-y-3">
                                    {groupItems.map(n => (
                                        <div key={n.idNotification} className={`bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:shadow-md ${!n.estLue ? 'border-l-4 border-l-blue-600 bg-blue-50/20' : ''}`}>

                                            <div className="flex items-start gap-4 flex-1">
                                                <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-blue-100 flex items-center justify-center text-blue-600 shadow-inner mt-1">
                                                    {n.acteur?.photoProfil ? (
                                                        <img src={(api.defaults.baseURL || '').replace('/api', '') + n.acteur.photoProfil} className="w-full h-full object-cover" />
                                                    ) : (
                                                        getIconForType(n.type)
                                                    )}
                                                </div>
                                                <div className="flex-1 mt-0.5 min-w-0">
                                                    <p className={`text-[15px] leading-snug text-gray-800 break-words ${!n.estLue ? 'font-bold' : 'font-medium'}`}>{n.contenu}</p>
                                                    <span className="text-xs text-gray-400 font-semibold mt-1.5 block">
                                                        {new Date(n.dateCreation).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex gap-2 sm:flex-shrink-0 mt-3 sm:mt-0 justify-end">
                                                {!n.estLue && (
                                                    <button onClick={() => handleMarkAsRead(n.idNotification)} className="flex items-center gap-1.5 px-3 py-1.5 border border-blue-600 text-blue-600 rounded-lg text-sm font-semibold hover:bg-blue-50 transition">
                                                        <Check className="w-4 h-4" /> Marquer lu
                                                    </button>
                                                )}
                                                <button onClick={() => handleDelete(n.idNotification)} className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-100 hover:text-red-600 transition">
                                                    <Trash2 className="w-4 h-4" /> Supprimer
                                                </button>
                                            </div>

                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}

                    {filteredNotifs.length === 0 && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center flex flex-col items-center">
                            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                                <Bell className="w-8 h-8 text-blue-300" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Vous êtes à jour !</h3>
                            <p className="text-gray-500">Aucune notification ne correspond à ce filtre pour le moment.</p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default Notifications;
