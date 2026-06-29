import React, { useState } from 'react';
import { X, Send, FileText, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import api from '../api';

const PostulerModal = ({ isOpen, onClose, onSuccess, offre, etudiantId }) => {
  const [cvFile, setCvFile] = useState(null);
  const [cvUrl, setCvUrl] = useState('');
  const [messageMot, setMessageMot] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen || !offre) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Le fichier doit être au format PDF uniquement.');
      setCvFile(null);
      return;
    }

    setError('');
    setCvFile(file);
  };

  const handleRemoveFile = (e) => {
    e.preventDefault();
    setCvFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Message validation
    if (!messageMot.trim()) {
      setError('Le message de motivation est obligatoire.');
      return;
    }
    if (messageMot.trim().length < 20) {
      setError('Le message de motivation doit contenir au moins 20 caractères.');
      return;
    }

    // CV validation
    if (!cvFile && !cvUrl.trim()) {
      setError('Veuillez fournir un CV (fichier ou lien).');
      return;
    }

    // URL validation if provided
    if (cvUrl.trim()) {
      try {
        new URL(cvUrl.trim());
      } catch (err) {
        setError('Le format de l\'URL du CV n\'est pas valide (ex: https://example.com/cv.pdf).');
        return;
      }
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('idOffre', offre.idOffre);
    formData.append('idEtudiant', etudiantId);
    formData.append('messageMot', messageMot.trim());
    if (cvFile) {
      formData.append('cv', cvFile);
    }
    if (cvUrl.trim()) {
      formData.append('cvUrl', cvUrl.trim());
    }

    try {
      const token = localStorage.getItem('token');
      await api.post('/candidatures', formData, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setCvFile(null);
        setCvUrl('');
        setMessageMot('');
        if (onSuccess) {
          onSuccess();
        } else {
          onClose();
        }
      }, 2000);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 409) {
        setError('Vous avez déjà postulé à cette offre.');
      } else {
        setError('Une erreur est survenue, veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity duration-300"
      onClick={onClose}
    >
      <div 
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden transform transition-all duration-300 max-h-[90vh] flex flex-col mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              📋 Postuler – {offre.titre}
            </h2>
            <p className="text-sm text-slate-500 font-semibold mt-1">
              {offre.nomEntreprise || 'Entreprise Académique'}
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        {success ? (
          <div className="p-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center border border-green-200 animate-[bounce_1s_ease-in-out_infinite]">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">Candidature envoyée !</h3>
            <p className="text-sm text-slate-500">Votre candidature a été transmise avec succès.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* CV Selection */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">📎 CV (PDF uniquement) *</label>
              
              {/* File Upload Area */}
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-5 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100/50 transition cursor-pointer relative group">
                <input 
                  type="file" 
                  accept=".pdf" 
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={loading}
                />
                {cvFile ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center border border-green-200">
                      <FileText className="w-5 h-5 text-green-600" />
                    </div>
                    <p className="text-xs font-bold text-slate-800 max-w-[280px] truncate">{cvFile.name}</p>
                    <button 
                      type="button"
                      onClick={handleRemoveFile} 
                      className="text-[11px] font-bold text-red-500 hover:text-red-700 hover:underline z-10"
                    >
                      Supprimer le fichier
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center gap-2">
                    <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center border border-blue-100 group-hover:scale-110 transition">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Glissez-déposez ou cliquez pour importer</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">PDF uniquement</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Separator */}
              <div className="flex items-center my-3 text-slate-400 text-xs font-bold">
                <div className="flex-1 h-px bg-slate-200"></div>
                <span className="px-3">ou</span>
                <div className="flex-1 h-px bg-slate-200"></div>
              </div>

              {/* URL Input */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500">Lien vers votre CV :</label>
                <input 
                  type="text" 
                  placeholder="https://drive.google.com/file/.../view" 
                  value={cvUrl}
                  onChange={(e) => setCvUrl(e.target.value)}
                  disabled={loading}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Motivation Message */}
            <div className="space-y-1">
              <label className="block text-sm font-semibold text-slate-700">✉️ Message de motivation *</label>
              <textarea 
                rows={4} 
                maxLength={1000}
                placeholder="Expliquez pourquoi vous postulez à cette offre... (min 20 cars)"
                value={messageMot}
                onChange={(e) => setMessageMot(e.target.value)}
                disabled={loading}
                className="w-full border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <div className="flex justify-between items-center text-[10px] text-slate-400">
                <span>Min 20 caractères</span>
                <span className={messageMot.length < 20 ? "text-amber-500 font-bold" : "text-slate-400"}>
                  {messageMot.length}/1000
                </span>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-lg p-3 flex items-start gap-2 font-semibold">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Actions */}
            <div className="pt-3 border-t border-slate-100 flex gap-3">
              <button 
                type="button" 
                onClick={onClose} 
                disabled={loading}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
              >
                Annuler
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-100 disabled:bg-blue-400 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Envoyer la candidature
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default PostulerModal;
