import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { Mail, Lock, Eye, EyeOff, Loader2, GraduationCap, FolderGit2, MessageSquare, AlertCircle } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, motDePasse: password });
      console.log('Login success:', res.data);

      const user = res.data;

      // Store user info & configure global header
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', user.token);
      api.defaults.headers.common['Authorization'] = `Bearer ${user.token}`;

      // Routing par rôle
      if (user.role === 'ROLE_ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/feed');
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else if (err.response && typeof err.response.data === 'string') {
        setError(err.response.data);
      } else {
        setError('Identifiants incorrects ou utilisateur inexistant.');
      }
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Public Navbar */}
      <PublicNavbar solid={true} />

      <div className="flex flex-1 pt-[68px]">
      {/* LEFT COLUMN - 55% Hidden on Mobile */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-[#0A66C2] to-[#1e3a8a] items-center justify-center">
        {/* Animated Background SVG */}
        <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
          <svg className="w-[800px] h-[800px] animate-[spin_60s_linear_infinite]" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <path fill="#ffffff" d="M42.7,-73.4C55.9,-67.6,67.6,-56.3,74.9,-42.6C82.2,-28.9,85.2,-12.8,84.1,3.1C83,19.1,77.9,34.8,69.5,48.2C61,61.6,49.2,72.7,35.4,78.5C21.5,84.4,5.5,85,-9.7,82.5C-24.9,80.1,-39.3,74.5,-51.7,65C-64.1,55.4,-74.6,41.9,-81.1,26.4C-87.6,10.9,-90,-6.6,-85.4,-22.1C-80.8,-37.6,-69.3,-51.2,-55,-57.4C-40.8,-63.6,-20.4,-62.4,-3.2,-57.9C14,-53.4,29.5,-79.1,42.7,-73.4Z" transform="translate(100 100)" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col items-center text-white px-12">
          <Link to="/" className="mb-8 flex items-center gap-3 hover:opacity-90 transition-opacity">
            <div className="bg-white text-linkedin-blue p-2 rounded-lg text-4xl font-black leading-none">in</div>
            <h1 className="text-4xl font-bold tracking-tight">Mini LinkedIn</h1>
          </Link>
          <p className="text-2xl font-light text-blue-100 mb-12 text-center max-w-md">
            Connectez. Apprenez. Progressez.
          </p>

          {/* Floating Cards */}
          <div className="relative w-full max-w-sm h-64">
            <div className="absolute top-0 right-0 bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-xl shadow-xl flex items-center gap-4 animate-[bounce_4s_ease-in-out_infinite]">
              <div className="bg-blue-500/30 p-2 rounded-lg"><GraduationCap className="w-6 h-6 text-white" /></div>
              <div><p className="font-bold text-white text-lg">500+</p><p className="text-blue-100 text-sm">Étudiants</p></div>
            </div>
            
            <div className="absolute top-24 left-0 bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-xl shadow-xl flex items-center gap-4 animate-[bounce_5s_ease-in-out_infinite_0.5s]">
              <div className="bg-indigo-500/30 p-2 rounded-lg"><FolderGit2 className="w-6 h-6 text-white" /></div>
              <div><p className="font-bold text-white text-lg">1200+</p><p className="text-blue-100 text-sm">Projets</p></div>
            </div>

            <div className="absolute bottom-0 right-10 bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-xl shadow-xl flex items-center gap-4 animate-[bounce_6s_ease-in-out_infinite_1s]">
              <div className="bg-cyan-500/30 p-2 rounded-lg"><MessageSquare className="w-6 h-6 text-white" /></div>
              <div><p className="font-bold text-white text-lg">Temps réel</p><p className="text-blue-100 text-sm">Messagerie</p></div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN - 45% */}
      <div className="w-full lg:w-[45%] flex flex-col justify-center px-8 sm:px-16 xl:px-24 bg-white relative animate-fadeInUp">
        {/* Mobile Header Logo */}
        <Link to="/" className="lg:hidden absolute top-8 left-8 flex items-center gap-2 hover:opacity-90 transition-opacity">
          <div className="bg-linkedin-blue text-white p-1 rounded text-xl font-bold leading-none">in</div>
          <span className="font-bold tracking-tight text-linkedin-blue">Mini LinkedIn</span>
        </Link>

        <div className="w-full max-w-md mx-auto mt-16 lg:mt-0">
          <Link to="/" className="hidden lg:flex items-center gap-2 mb-8 hover:opacity-90 transition-opacity">
            <div className="bg-linkedin-blue text-white p-1 rounded text-xl font-bold leading-none">in</div>
            <span className="font-bold tracking-tight text-linkedin-blue">Mini LinkedIn Académique</span>
          </Link>
          
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Bon retour 👋</h2>
          <p className="text-gray-500 mb-8">Connectez-vous à votre espace académique</p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-start gap-3 animate-shake">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-linkedin-blue transition-colors">
                  <Mail className="h-5 w-5" />
                </div>
                <input 
                  type="email" 
                  placeholder="Email universitaire" 
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-linkedin-blue focus:ring-2 focus:ring-linkedin-blue/20 transition-all bg-gray-50 focus:bg-white"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-linkedin-blue transition-colors">
                  <Lock className="h-5 w-5" />
                </div>
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="Mot de passe" 
                  required
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg outline-none focus:border-linkedin-blue focus:ring-2 focus:ring-linkedin-blue/20 transition-all bg-gray-50 focus:bg-white"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <a href="#" className="text-sm font-semibold text-linkedin-blue hover:underline">
                Mot de passe oublié ?
              </a>
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-linkedin-blue to-blue-700 text-white font-medium py-3 px-4 rounded-lg hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-500/30 active:scale-[0.98] transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Connexion en cours...
                </>
              ) : (
                "Se connecter"
              )}
            </button>
          </form>

          <div className="mt-8 flex items-center justify-center">
            <div className="w-full h-px bg-gray-200"></div>
            <span className="px-4 text-sm text-gray-500 bg-white">ou</span>
            <div className="w-full h-px bg-gray-200"></div>
          </div>

          <div className="mt-8">
            <Link 
              to="/register" 
              className="w-full block text-center border-2 border-gray-200 text-gray-700 font-medium py-3 px-4 rounded-lg hover:bg-gray-50 hover:border-gray-300 focus:outline-none focus:ring-4 focus:ring-gray-100 active:scale-[0.98] transition-all"
            >
              Créer un compte
            </Link>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Login;

