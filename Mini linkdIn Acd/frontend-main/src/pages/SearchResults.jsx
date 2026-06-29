import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api';
import { Users, Briefcase, Star, FileText, User, Search } from 'lucide-react';

const SearchResults = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);

    const query = new URLSearchParams(location.search).get('q') || '';

    const resolveMediaUrl = (url) => {
        if (!url) return '';
        if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
        const backendOrigin = (api.defaults.baseURL || '').replace(/\/api\/?$/, '');
        return `${backendOrigin}/${url.replace(/\\/g, '/').replace(/^\/?/, '')}`;
    };

    useEffect(() => {
        const fetchResults = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/search?q=${encodeURIComponent(query)}`);
                setResults(res.data);
            } catch (err) {
                console.error("Erreur de recherche", err);
            } finally {
                setLoading(false);
            }
        };
        if (query) {
            fetchResults();
        } else {
            setLoading(false);
        }
    }, [query]);

    if (loading) return (
        <div className="bg-gray-50 min-h-screen">
            <Navbar />
            <div className="max-w-4xl mx-auto py-20 px-4 flex flex-col items-center justify-center text-gray-500">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-lg font-medium">Recherche de "{query}" en cours...</p>
            </div>
        </div>
    );

    return (
        <div className="bg-gray-50 min-h-screen pb-10">
            <Navbar />
            <div className="max-w-4xl mx-auto mt-8 px-4 sm:px-6 shadow-sm rounded-xl p-6 bg-white border border-gray-200">
                <div className="mb-8 border-b border-gray-100 pb-4">
                    <h1 className="text-2xl font-bold text-gray-900 font-sans tracking-tight">
                        Résultats de la recherche pour "{query}"
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">Explorez les personnes, les projets, les groupes et plus encore...</p>
                </div>

                {!results || (!results.utilisateurs?.length && !results.projets?.length && !results.groupes?.length && !results.competences?.length && !results.publications?.length) ? (
                    <div className="bg-gray-50 p-10 rounded-xl border border-dashed border-gray-300 text-center">
                        <div className="mx-auto w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                            <Search className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-600 font-medium text-lg">Aucun résultat trouvé pour votre recherche.</p>
                        <p className="text-gray-500 text-sm mt-2">Essayez d'utiliser des mots clés différents ou plus généraux.</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Utilisateurs */}
                        {results.utilisateurs?.length > 0 && (
                            <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden transition-all hover:shadow-md">
                                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><User className="w-5 h-5 text-blue-600" /> Personnes</h2>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {results.utilisateurs.map(u => (
                                        <div key={`u-${u.id}`} className="px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between hover:bg-gray-50 transition cursor-pointer gap-4" onClick={() => navigate(`/profil/${u.id}`)}>
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 bg-blue-100 flex justify-center items-center font-bold text-blue-600 text-lg border-2 border-white shadow-sm">
                                                    {u.photo ? <img src={resolveMediaUrl(u.photo)} className="w-full h-full object-cover" alt={`${u.prenom} ${u.nom}`} /> : <User className="w-7 h-7 text-blue-600" />}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-lg">{u.prenom} {u.nom}</p>
                                                    <p className="text-sm font-medium text-gray-500">{u.role}</p>
                                                </div>
                                            </div>
                                            <button className="px-5 py-2 border border-blue-600 text-blue-600 font-semibold text-sm rounded-full hover:bg-blue-50 transition w-full sm:w-auto">Voir le profil</button>
                                        </div>
                                    ))}
                                </div>
                                <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 text-center">
                                    <button onClick={() => navigate(`/reseau?q=${encodeURIComponent(query)}`)} className="text-gray-600 font-bold text-sm hover:text-blue-600 transition">
                                        Rechercher "{query}" dans l'annuaire Réseau &rarr;
                                    </button>
                                </div>
                            </section>
                        )}

                        {/* Projets */}
                        {results.projets?.length > 0 && (
                            <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden transition-all hover:shadow-md">
                                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Briefcase className="w-5 h-5 text-blue-600" /> Projets</h2>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {results.projets.map(p => (
                                        <div key={`p-${p.id}`} className="px-6 py-5 flex items-start justify-between hover:bg-gray-50 transition cursor-pointer" onClick={() => navigate(`/projets/${p.id}`)}>
                                            <div className="flex items-start gap-4 flex-1">
                                                <div className="w-12 h-12 rounded-lg flex-shrink-0 bg-blue-50 border border-blue-100 flex justify-center items-center text-blue-600 mt-0.5">
                                                    <Briefcase className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-lg">{p.titre}</p>
                                                    <p className="text-sm text-gray-600 mt-1 line-clamp-2 leading-relaxed">{p.description}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 text-center">
                                    <button onClick={() => navigate(`/projets?q=${encodeURIComponent(query)}`)} className="text-gray-600 font-bold text-sm hover:text-blue-600 transition">
                                        Rechercher "{query}" parmi tous les Projets &rarr;
                                    </button>
                                </div>
                            </section>
                        )}

                        {/* Groupes */}
                        {results.groupes?.length > 0 && (
                            <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden transition-all hover:shadow-md">
                                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Users className="w-5 h-5 text-purple-600" /> Groupes</h2>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {results.groupes.map(g => (
                                        <div key={`g-${g.id}`} className="px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between hover:bg-gray-50 transition cursor-pointer gap-4" onClick={() => navigate(`/groupes`)}>
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-lg flex-shrink-0 bg-purple-50 border border-purple-100 flex justify-center items-center text-purple-600">
                                                    <Users className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-lg">{g.nom}</p>
                                                    <p className="text-sm font-medium text-gray-500">{g.membres} membre(s)</p>
                                                </div>
                                            </div>
                                            <button className="px-5 py-2 border border-purple-600 text-purple-600 font-semibold text-sm rounded-full hover:bg-purple-50 transition w-full sm:w-auto">Découvrir le groupe</button>
                                        </div>
                                    ))}
                                </div>
                                <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 text-center">
                                    <button onClick={() => navigate(`/groupes?q=${encodeURIComponent(query)}`)} className="text-gray-600 font-bold text-sm hover:text-blue-600 transition">
                                        Explorer "{query}" dans tous les Groupes &rarr;
                                    </button>
                                </div>
                            </section>
                        )}

                        {/* Compétences */}
                        {results.competences?.length > 0 && (
                            <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden transition-all hover:shadow-md">
                                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Star className="w-5 h-5 text-yellow-600" /> Compétences</h2>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {results.competences.map(c => (
                                        <div key={`c-${c.id}`} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition cursor-pointer" onClick={() => navigate(`/reseau?q=${encodeURIComponent(c.nom)}`)}>
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-lg flex-shrink-0 bg-yellow-50 border border-yellow-100 flex justify-center items-center text-yellow-600">
                                                    <Star className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900">{c.nom}</p>
                                                    <p className="text-sm text-gray-500 italic">Niveau : {c.niveau}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Publications */}
                        {results.publications?.length > 0 && (
                            <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden transition-all hover:shadow-md">
                                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><FileText className="w-5 h-5 text-green-600" /> Publications</h2>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {results.publications.map(pub => (
                                        <div key={`pub-${pub.id}`} className="px-6 py-5 flex items-start gap-4 hover:bg-gray-50 transition cursor-pointer" onClick={() => navigate('/feed')}>
                                            <div className="w-10 h-10 rounded-lg flex-shrink-0 bg-green-50 border border-green-100 flex justify-center items-center text-green-600 mt-1">
                                                <FileText className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-blue-600 text-sm mb-1">{pub.auteur || 'Publication'}</p>
                                                <p className="text-sm text-gray-800 leading-relaxed line-clamp-3">{pub.contenu}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchResults;
