import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import SidebarLeft from '../components/SidebarLeft';
import api from '../api';
import { Calendar as CalendarIcon, MapPin, Users, Plus, Check, Search, ChevronLeft, ChevronRight, Bookmark } from 'lucide-react';

const backendOrigin = (api.defaults.baseURL || '').replace(/\/api\/?$/, '');

const resolveMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    const normalized = String(url).replace(/\\/g, '/');
    if (normalized.startsWith('/uploads/')) return `${backendOrigin}${normalized}`;
    if (normalized.startsWith('uploads/')) return `${backendOrigin}/${normalized}`;
    if (normalized.startsWith('/')) return `${backendOrigin}${normalized}`;
    return `${backendOrigin}/${normalized}`;
};

// Images statiques pour la démo car l'entité Evenement n'a pas de champ image
const eventImages = [
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
    'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80',
];

const EventCard = ({ event, currentUser, onToggleParticipation, index }) => {
    const isParticipant = event.participants?.some(p => (p.idUtilisateur || p.id) === (currentUser?.id || currentUser?.idUtilisateur));
    const coverImage = eventImages[index % eventImages.length];

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const d = new Date(dateString);
        return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const formatTime = (dateString) => {
        if (!dateString) return '';
        const d = new Date(dateString);
        return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    };

    const getRandomAvatars = () => {
        return (event.participants || []).slice(0, 3).map((m, i) => (
            m.photoProfil ?
                <img key={i} src={resolveMediaUrl(m.photoProfil)} className="w-[26px] h-[26px] rounded-full border-2 border-white object-cover bg-gray-100 z-10" /> :
                <div key={i} className="w-[26px] h-[26px] rounded-full border-2 border-white bg-blue-100 text-blue-600 text-[9px] flex items-center justify-center font-bold z-10">{(m.prenom || '').charAt(0)}{(m.nom || '').charAt(0)}</div>
        ));
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow mb-4">
            <div className="h-40 bg-gray-200 relative">
                <img src={coverImage} className="w-full h-full object-cover" alt="Event Cover" />

                {/* Date Badge */}
                <div className="absolute top-4 right-4 bg-white px-3 py-2 rounded-lg shadow font-bold text-center leading-tight">
                    <div className="text-blue-600 text-[10px] uppercase">
                        {new Date(event.dateEvenement || Date.now()).toLocaleDateString('fr-FR', { month: 'short' })}
                    </div>
                    <div className="text-gray-900 text-lg">
                        {new Date(event.dateEvenement || Date.now()).getDate()}
                    </div>
                </div>
            </div>

            <div className="p-5 flex flex-col sm:flex-row justify-between gap-4">
                <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-xl mb-3">{event.titre || 'Événement sans titre'}</h3>

                    <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                            <CalendarIcon className="w-4 h-4 mr-2" />
                            <span>{formatDate(event.dateEvenement)} • {formatTime(event.dateEvenement)}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                            <MapPin className="w-4 h-4 mr-2" />
                            <span>{event.lieu || 'En ligne'}</span>
                        </div>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-2">{event.description}</p>
                </div>

                <div className="flex flex-col items-end justify-between sm:w-48">
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-4 sm:mb-0">
                        <div className="flex -space-x-2">
                            {getRandomAvatars()}
                        </div>
                        <span className="font-medium whitespace-nowrap hidden sm:block">
                            {event.participants?.length || 0} participants
                        </span>
                    </div>

                    <button
                        onClick={() => onToggleParticipation(event.idEvenement)}
                        className={`w-full py-2 px-4 rounded-full font-bold text-sm flex items-center justify-center gap-2 transition ${isParticipant
                            ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                    >
                        {isParticipant ? <><Check className="w-4 h-4" /> Inscrit</> : "S'inscrire"}
                    </button>
                </div>
            </div>
        </div>
    );
};

const SimpleCalendar = ({ selectedDate, onSelectDate, allEvents = [] }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
    const prevMonthDays = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0).getDate();

    const days = [];
    const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

    for (let i = startOffset - 1; i >= 0; i--) {
        days.push({ day: prevMonthDays - i, isCurrentMonth: false });
    }
    for (let i = 1; i <= daysInMonth; i++) {
        days.push({ day: i, isCurrentMonth: true });
    }
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
        days.push({ day: i, isCurrentMonth: false });
    }

    const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

    const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

    const isSameDay = (d1, d2) => {
        if (!d1 || !d2) return false;
        return d1.getDate() === d2.day && d1.getMonth() === currentDate.getMonth() && d1.getFullYear() === currentDate.getFullYear();
    };

    const hasEventOnDay = (day) => {
        return allEvents.some(e => {
            const ed = new Date(e.dateEvenement);
            return ed.getDate() === day && ed.getMonth() === currentDate.getMonth() && ed.getFullYear() === currentDate.getFullYear();
        });
    };

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm text-gray-900">
            <div className="flex justify-between items-center mb-4">
                <button onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded-full transition">
                    <ChevronLeft className="w-5 h-5 text-gray-400" />
                </button>
                <h4 className="font-bold text-[15px]">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h4>
                <button onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded-full transition">
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
                    <div key={i} className="text-[11px] font-bold text-gray-400 py-1">{d}</div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1 text-center font-medium">
                {days.map((d, i) => {
                    const isSelected = d.isCurrentMonth && selectedDate && isSameDay(selectedDate, d);
                    const hasEvent = d.isCurrentMonth && hasEventOnDay(d.day);
                    const isToday = d.isCurrentMonth && isSameDay(new Date(), d);

                    return (
                        <div
                            key={i}
                            onClick={() => d.isCurrentMonth && onSelectDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), d.day))}
                            className={`relative w-8 h-8 flex items-center justify-center rounded-full text-sm mx-auto cursor-pointer transition
                                ${d.isCurrentMonth ? 'hover:bg-gray-100' : 'text-gray-300'}
                                ${isSelected ? 'bg-blue-600 text-white font-bold' : ''}
                                ${isToday && !isSelected ? 'text-blue-600 font-bold border border-blue-200' : ''}
                            `}
                        >
                            {d.day}
                            {hasEvent && !isSelected && (
                                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-600 rounded-full"></div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const Events = () => {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(null);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(null);

    const fetchEvents = async () => {
        try {
            const res = await api.get('/evenements');
            setEvents(res.data || []);
        } catch (err) {
            console.error('Erreur fetch events', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const init = async () => {
            const userStr = localStorage.getItem('user');
            if (!userStr) {
                navigate('/login');
                return;
            }
            setCurrentUser(JSON.parse(userStr));
            fetchEvents();
        };
        init();
    }, [navigate]);

    const handleToggleParticipation = async (eventId) => {
        try {
            const uid = currentUser.id || currentUser.idUtilisateur;
            await api.post(`/evenements/${eventId}/participer?userId=${uid}`);
            fetchEvents();
        } catch (err) {
            alert("Erreur lors de l'inscription à l'événement.");
        }
    };

    const handleSelectDate = (date) => {
        if (selectedDate && selectedDate.getTime() === date.getTime()) {
            setSelectedDate(null);
        } else {
            setSelectedDate(date);
        }
    };

    const userEnrolledEvents = useMemo(() => {
        const uid = currentUser?.id || currentUser?.idUtilisateur;
        return events.filter(e => e.participants?.some(p => (p.idUtilisateur || p.id) === uid));
    }, [events, currentUser]);

    const filteredEvents = useMemo(() => {
        let filtered = [...userEnrolledEvents];
        if (selectedDate) {
            filtered = filtered.filter(e => {
                const eventDate = new Date(e.dateEvenement);
                return eventDate.getDate() === selectedDate.getDate() &&
                    eventDate.getMonth() === selectedDate.getMonth() &&
                    eventDate.getFullYear() === selectedDate.getFullYear();
            });
        }
        return filtered;
    }, [userEnrolledEvents, selectedDate]);


    if (loading) return <div className="text-center py-20 font-bold">Chargement des événements...</div>;

    return (
        <div className="bg-[#F3F2EF] min-h-screen pb-10 font-sans">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* MAIN CONTENT (Column 1 & 2) */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-4">
                            <div className="flex items-center justify-between mb-6 border-b border-gray-100 pb-4">
                                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Mes événements</h1>
                                {selectedDate && (
                                    <button
                                        onClick={() => setSelectedDate(null)}
                                        className="text-sm text-blue-600 font-bold hover:underline"
                                    >
                                        Voir tout
                                    </button>
                                )}
                            </div>

                            <div className="space-y-4">
                                {filteredEvents.map((event, idx) => (
                                    <EventCard
                                        key={event.idEvenement}
                                        event={event}
                                        currentUser={currentUser}
                                        onToggleParticipation={handleToggleParticipation}
                                        index={idx}
                                    />
                                ))}

                                {filteredEvents.length === 0 && (
                                    <div className="text-center py-12 px-4 border border-dashed border-gray-300 rounded-xl bg-gray-50">
                                        <CalendarIcon className="w-10 h-10 mx-auto text-gray-400 mb-3" />
                                        <h3 className="font-bold text-gray-800 text-lg mb-1">Aucun événement trouvé</h3>
                                        <p className="text-gray-500 text-sm">
                                            {selectedDate
                                                ? `Vous n'avez pas d'événements prévus pour le ${selectedDate.toLocaleDateString('fr-FR')}.`
                                                : "Vous ne participez à aucun événement pour le moment."}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-1 space-y-6">
                        <SimpleCalendar
                            selectedDate={selectedDate}
                            onSelectDate={handleSelectDate}
                            allEvents={userEnrolledEvents}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Events;
