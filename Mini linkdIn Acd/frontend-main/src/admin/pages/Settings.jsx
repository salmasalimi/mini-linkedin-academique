import React, { useState, useEffect } from 'react';
import { User, Lock, Bell, Moon, Camera, Save, AlertCircle } from 'lucide-react';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import api from '../../api';

const Settings = () => {
  const { toasts, addToast, removeToast } = useToast();
  const [loading, setLoading] = useState(false);
  
  // Profile State
  const [profile, setProfile] = useState({
    prenom: '',
    nom: '',
    email: '',
    photo_profil: ''
  });
  const [previewImage, setPreviewImage] = useState(null);

  // Password State
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [showPassword, setShowPassword] = useState(false);

  // Preferences State
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    darkMode: false
  });

  useEffect(() => {
    // Load admin profile from localStorage
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        setProfile({
          prenom: user.prenom || '',
          nom: user.nom || '',
          email: user.email || '',
          photo_profil: user.photo_profil || ''
        });
      }
    } catch (e) {
      console.error("Error loading user from localStorage", e);
    }
  }, []);

  // --- HANDLERS ---

  const handleProfileChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Create a local preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
      // Logic for actual upload would go here (e.g. multipart/form-data)
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Mock API call to save profile
      // await api.put(`/utilisateurs/${JSON.parse(localStorage.getItem('user')).idUtilisateur}`, profile);
      
      // Update local storage
      const userStr = localStorage.getItem('user');
      if (userStr) {
        let user = JSON.parse(userStr);
        user = { ...user, prenom: profile.prenom, nom: profile.nom };
        if (previewImage) {
          user.photo_profil = previewImage; // In a real app, this would be the uploaded image URL
        }
        localStorage.setItem('user', JSON.stringify(user));
        
        // Dispatch custom event to update AdminLayout avatar instantly
        window.dispatchEvent(new Event('user-profile-updated'));
      }
      
      addToast('Profil mis à jour avec succès', 'success');
    } catch (err) {
      addToast('Erreur lors de la mise à jour du profil', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      addToast('Les nouveaux mots de passe ne correspondent pas', 'error');
      return;
    }
    if (passwords.new.length < 8) {
      addToast('Le mot de passe doit contenir au moins 8 caractères', 'error');
      return;
    }

    setLoading(true);
    try {
      // Mock API call for password change
      // await api.post('/utilisateurs/change-password', { current: passwords.current, new: passwords.new });
      addToast('Mot de passe modifié avec succès', 'success');
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (err) {
      addToast('Erreur lors du changement de mot de passe', 'error');
    } finally {
      setLoading(false);
    }
  };

  const togglePreference = (key) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
    addToast('Préférences sauvegardées localement', 'info');
  };

  const currentAvatar = previewImage || profile.photo_profil;
  const initials = (profile.prenom?.charAt(0) || '') + (profile.nom?.charAt(0) || '');

  return (
    <div className="animate-fadeInUp max-w-4xl mx-auto pb-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
        <p className="text-sm text-gray-500 mt-1">Gérez votre profil administrateur et vos préférences de plateforme.</p>
      </div>

      <div className="space-y-6">
        
        {/* SECTION 1: Profil */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center gap-3 bg-gray-50/50">
            <User className="text-linkedin-blue" size={24} />
            <h2 className="text-lg font-bold text-gray-900">Profil Administrateur</h2>
          </div>
          <div className="p-6">
            <div className="flex flex-col md:flex-row gap-8">
              
              {/* Avatar Upload */}
              <div className="flex flex-col items-center space-y-4">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-blue-100 flex items-center justify-center text-4xl font-bold text-blue-700">
                    {currentAvatar ? (
                      <img src={currentAvatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      initials || 'SA'
                    )}
                  </div>
                  <label htmlFor="avatar-upload" className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white opacity-0 group-hover:opacity-100 rounded-full cursor-pointer transition-opacity">
                    <Camera size={24} className="mb-1" />
                    <span className="text-xs font-medium">Modifier</span>
                  </label>
                  <input type="file" id="avatar-upload" accept="image/*" className="hidden" onChange={handleImageChange} />
                </div>
                <p className="text-xs text-gray-500 text-center max-w-[150px]">JPG, GIF ou PNG. Max 2MB.</p>
              </div>

              {/* Profile Form */}
              <form onSubmit={saveProfile} className="flex-1 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                    <input 
                      type="text" 
                      name="prenom" 
                      value={profile.prenom} 
                      onChange={handleProfileChange}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent transition-all"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                    <input 
                      type="text" 
                      name="nom" 
                      value={profile.nom} 
                      onChange={handleProfileChange}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent transition-all"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Adresse Email</label>
                  <input 
                    type="email" 
                    value={profile.email} 
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed"
                    readOnly
                    title="L'adresse email ne peut pas être modifiée ici."
                  />
                </div>
                <div className="pt-2 flex justify-end">
                  <button type="submit" disabled={loading} className="flex items-center gap-2 px-6 py-2.5 bg-linkedin-blue text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-70">
                    <Save size={18} /> Sauvegarder le profil
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* SECTION 2: Sécurité */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center gap-3 bg-gray-50/50">
            <Lock className="text-gray-700" size={24} />
            <h2 className="text-lg font-bold text-gray-900">Sécurité</h2>
          </div>
          <form onSubmit={savePassword} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe actuel</label>
              <input 
                type={showPassword ? "text" : "password"} 
                name="current"
                value={passwords.current}
                onChange={handlePasswordChange}
                className="w-full md:w-1/2 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent transition-all"
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
                <input 
                  type={showPassword ? "text" : "password"} 
                  name="new"
                  value={passwords.new}
                  onChange={handlePasswordChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent transition-all"
                  required
                />
                {passwords.new.length > 0 && passwords.new.length < 8 && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={12}/> Minimum 8 caractères</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le mot de passe</label>
                <input 
                  type={showPassword ? "text" : "password"} 
                  name="confirm"
                  value={passwords.confirm}
                  onChange={handlePasswordChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-linkedin-blue focus:border-transparent transition-all"
                  required
                />
                {passwords.confirm.length > 0 && passwords.new !== passwords.confirm && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={12}/> Les mots de passe ne correspondent pas</p>
                )}
              </div>
            </div>
            <div className="flex items-center mt-2">
              <input 
                type="checkbox" 
                id="show-password" 
                checked={showPassword} 
                onChange={() => setShowPassword(!showPassword)}
                className="rounded border-gray-300 text-linkedin-blue focus:ring-linkedin-blue mr-2"
              />
              <label htmlFor="show-password" className="text-sm text-gray-600 cursor-pointer">Afficher les mots de passe</label>
            </div>
            <div className="pt-4 flex justify-end">
              <button type="submit" disabled={loading || passwords.new.length < 8 || passwords.new !== passwords.confirm} className="px-6 py-2.5 bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-900 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
                Mettre à jour le mot de passe
              </button>
            </div>
          </form>
        </div>

        {/* SECTION 3: Préférences */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center gap-3 bg-gray-50/50">
            <Bell className="text-orange-500" size={24} />
            <h2 className="text-lg font-bold text-gray-900">Préférences de la Plateforme</h2>
          </div>
          <div className="p-6 space-y-6">
            
            {/* Toggle 1 */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Notifications par email</h3>
                <p className="text-sm text-gray-500">Recevez un résumé quotidien des signalements et inscriptions.</p>
              </div>
              <button 
                onClick={() => togglePreference('emailNotifications')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${preferences.emailNotifications ? 'bg-linkedin-blue' : 'bg-gray-200'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${preferences.emailNotifications ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="w-full h-px bg-gray-100"></div>

            {/* Toggle 2 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-1">Mode sombre <Moon size={14} className="text-gray-400" /></h3>
                  <p className="text-sm text-gray-500">Basculez l'interface d'administration en mode sombre.</p>
                </div>
              </div>
              <button 
                onClick={() => togglePreference('darkMode')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${preferences.darkMode ? 'bg-gray-800' : 'bg-gray-200'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${preferences.darkMode ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            
          </div>
        </div>

      </div>
      
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default Settings;
