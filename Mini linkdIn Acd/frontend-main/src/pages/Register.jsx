import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import {
  User, Mail, Lock, Eye, EyeOff, GraduationCap, BookOpen,
  FlaskConical, Building2, Award, Loader2, CheckCircle2,
  ChevronRight, UserCheck, AlertCircle, Shield
} from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';

/* ─── Floating Input with icon ─────────────────────────────────────────── */
const FloatingInput = ({ icon: Icon, label, type = 'text', value, onChange, required, minLength, hint, rightEl }) => {
  const [focused, setFocused] = useState(false);
  const filled = value && value.length > 0;
  return (
    <div className="relative group">
      <div className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors duration-200 ${focused || filled ? 'text-linkedin-blue' : 'text-gray-400'}`}>
        <Icon className="h-4.5 w-4.5" size={18} />
      </div>
      <input
        type={type}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        required={required}
        minLength={minLength}
        placeholder=" "
        className={`peer w-full pl-10 pr-${rightEl ? '10' : '4'} pt-5 pb-2 border rounded-xl text-sm text-gray-900 bg-gray-50/70 outline-none transition-all duration-200
          ${focused ? 'border-linkedin-blue ring-2 ring-linkedin-blue/15 bg-white shadow-sm' : 'border-gray-200 hover:border-gray-300'}
          placeholder-transparent`}
      />
      <label className={`absolute left-10 transition-all duration-200 pointer-events-none select-none
        ${(focused || filled) ? 'top-1.5 text-[10px] font-semibold text-linkedin-blue' : 'top-3.5 text-sm text-gray-400'}`}>
        {label}
      </label>
      {hint && <p className="mt-1 text-xs text-gray-400 ml-1">{hint}</p>}
      {rightEl && <div className="absolute inset-y-0 right-0 pr-3 flex items-center">{rightEl}</div>}
    </div>
  );
};

/* ─── Floating Select ───────────────────────────────────────────────────── */
const FloatingSelect = ({ icon: Icon, label, value, onChange, options, required }) => {
  const [focused, setFocused] = useState(false);
  const filled = value && value.length > 0;
  return (
    <div className="relative group">
      <div className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors duration-200 ${focused || filled ? 'text-linkedin-blue' : 'text-gray-400'}`}>
        <Icon className="h-4.5 w-4.5" size={18} />
      </div>
      <select
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        required={required}
        className={`peer w-full pl-10 pr-4 pt-5 pb-2 border rounded-xl text-sm text-gray-900 bg-gray-50/70 outline-none appearance-none transition-all duration-200 cursor-pointer
          ${focused ? 'border-linkedin-blue ring-2 ring-linkedin-blue/15 bg-white shadow-sm' : 'border-gray-200 hover:border-gray-300'}`}
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <label className="absolute left-10 top-1.5 text-[10px] font-semibold text-linkedin-blue pointer-events-none select-none">{label}</label>
    </div>
  );
};

/* ─── Role Card ─────────────────────────────────────────────────────────── */
const RoleCard = ({ icon: Icon, title, subtitle, active, onClick, color }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex-1 flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all duration-200 cursor-pointer text-center group
      ${active
        ? `border-linkedin-blue bg-blue-50/70 shadow-lg shadow-blue-100/60 scale-[1.02]`
        : 'border-gray-200 bg-white hover:border-blue-200 hover:bg-blue-50/30 hover:scale-[1.01]'}`}
  >
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-200 ${active ? 'bg-linkedin-blue shadow-md' : 'bg-gray-100 group-hover:bg-blue-100'}`}>
      <Icon size={26} className={active ? 'text-white' : 'text-gray-500 group-hover:text-linkedin-blue'} />
    </div>
    <div>
      <p className={`font-bold text-sm ${active ? 'text-linkedin-blue' : 'text-gray-700'}`}>{title}</p>
      <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{subtitle}</p>
    </div>
    {active && (
      <div className="absolute top-3 right-3">
        <CheckCircle2 size={16} className="text-linkedin-blue" />
      </div>
    )}
  </button>
);

/* ─── Main Register Component ───────────────────────────────────────────── */
const Register = () => {
  const [formData, setFormData] = useState({
    nom: '', prenom: '', email: '', motDePasse: '', role: 'ETUDIANT', genre: 'M',
    filiere: '', departement: '', specialite: '', dipolme: '',
    laboratoire: '', codeValidation: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const set = (field) => (e) => setFormData(prev => ({ ...prev, [field]: e.target.value }));

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/register', formData);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      if (err.response?.data?.message) setError(err.response.data.message);
      else if (err.response && typeof err.response.data === 'string') setError(err.response.data);
      else setError("Erreur d'inscription. Vérifiez que le backend est bien démarré.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const isEtudiant = formData.role === 'ETUDIANT';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/40 font-sans">
      {/* Navbar */}
      <PublicNavbar solid={true} />

      {/* Decorative background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-blue-100/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-indigo-100/20 rounded-full blur-3xl" />
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-28 pb-16">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-linkedin-blue shadow-lg shadow-blue-200 mb-4">
            <GraduationCap size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Créez votre compte</h1>
          <p className="text-gray-500 mt-2 text-base">
            Rejoignez la communauté académique de Mini LinkedIn
          </p>
        </div>

        {/* Success Banner */}
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
            <CheckCircle2 className="text-green-500 shrink-0" size={20} />
            <div>
              <p className="font-semibold text-green-800 text-sm">Inscription réussie !</p>
              <p className="text-green-600 text-xs">Redirection vers la connexion...</p>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Main Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/80 p-8">

          {/* ── Step 1: Role Selector ── */}
          <div className="mb-8">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Vous êtes</p>
            <div className="flex gap-4 relative">
              <RoleCard
                icon={GraduationCap}
                title="Étudiant(e)"
                subtitle="Parcours académique, projets & stages"
                active={formData.role === 'ETUDIANT'}
                onClick={() => setFormData(prev => ({ ...prev, role: 'ETUDIANT' }))}
              />
              <RoleCard
                icon={UserCheck}
                title="Enseignant(e)"
                subtitle="Cours, laboratoire & publications"
                active={formData.role === 'ENSEIGNANT'}
                onClick={() => setFormData(prev => ({ ...prev, role: 'ENSEIGNANT' }))}
              />
            </div>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">

            {/* ── Section: Identité ── */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Identité</p>
              <div className="grid grid-cols-2 gap-4">
                <FloatingInput icon={User} label="Prénom" value={formData.prenom} onChange={set('prenom')} required />
                <FloatingInput icon={User} label="Nom" value={formData.nom} onChange={set('nom')} required />
              </div>
            </div>

            {/* ── Section: Connexion ── */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Connexion</p>
              <div className="space-y-3">
                <FloatingInput
                  icon={Mail}
                  label="Email universitaire"
                  type="email"
                  value={formData.email}
                  onChange={set('email')}
                  required
                />
                <FloatingInput
                  icon={Lock}
                  label="Mot de passe (6 caractères min.)"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.motDePasse}
                  onChange={set('motDePasse')}
                  required
                  minLength={6}
                  rightEl={
                    <button type="button" onClick={() => setShowPassword(p => !p)} className="text-gray-400 hover:text-gray-600 focus:outline-none">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  }
                />
              </div>
            </div>

            {/* Genre */}
            <FloatingSelect
              icon={User}
              label="Genre"
              value={formData.genre}
              onChange={set('genre')}
              required
              options={[
                { value: 'M', label: 'Homme' },
                { value: 'F', label: 'Femme' },
                { value: 'AUTRE', label: 'Autre' },
              ]}
            />

            {/* ── Section: Informations académiques ── */}
            <div className="pt-2">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-px flex-1 bg-gray-100" />
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">
                  {isEtudiant ? 'Parcours Académique' : 'Profil Enseignant'}
                </p>
                <div className="h-px flex-1 bg-gray-100" />
              </div>

              {isEtudiant ? (
                <div className="grid grid-cols-2 gap-4">
                  <FloatingInput icon={BookOpen} label="Filière (ex: Informatique)" value={formData.filiere} onChange={set('filiere')} required />
                  <FloatingInput icon={Building2} label="Département" value={formData.departement} onChange={set('departement')} />
                  <FloatingInput icon={FlaskConical} label="Spécialité" value={formData.specialite} onChange={set('specialite')} />
                  <FloatingInput icon={Award} label="Diplôme visé (ex: Licence, Master)" value={formData.dipolme} onChange={set('dipolme')} required />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <FloatingInput icon={Building2} label="Département principal" value={formData.departement} onChange={set('departement')} required />
                  <FloatingInput icon={FlaskConical} label="Spécialité" value={formData.specialite} onChange={set('specialite')} />
                  <FloatingInput icon={FlaskConical} label="Laboratoire" value={formData.laboratoire} onChange={set('laboratoire')} />
                  <FloatingInput
                    icon={Shield}
                    label="Code de validation (optionnel)"
                    value={formData.codeValidation}
                    onChange={set('codeValidation')}
                    hint="Entrez PROF-2024 pour un accès immédiat"
                  />
                </div>
              )}
            </div>

            {/* Terms */}
            <p className="text-xs text-gray-400 text-center leading-relaxed pt-1">
              En cliquant sur <strong>S'inscrire</strong>, vous acceptez nos{' '}
              <a href="#" className="text-linkedin-blue hover:underline">Conditions d'utilisation</a> et notre{' '}
              <a href="#" className="text-linkedin-blue hover:underline">Politique de confidentialité</a>.
            </p>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading || success}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-linkedin-blue to-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-200 hover:shadow-xl hover:from-blue-700 hover:to-blue-800 active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-500/25 disabled:opacity-60 disabled:cursor-not-allowed text-sm"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Inscription en cours...
                </>
              ) : success ? (
                <>
                  <CheckCircle2 size={18} />
                  Inscription réussie !
                </>
              ) : (
                <>
                  S'inscrire gratuitement
                  <ChevronRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer Link */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Déjà un compte ?{' '}
          <Link to="/login" className="font-bold text-linkedin-blue hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
