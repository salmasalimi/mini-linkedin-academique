import React, { useState } from 'react';
import { X, ShieldAlert } from 'lucide-react';
import api from '../api';

const RAISONS = [
  'Contenu inapproprié ou offensant',
  'Harcèlement ou intimidation',
  'Spam ou contenu publicitaire',
  'Informations fausses ou trompeuses',
  'Contenu hors sujet académique',
  'Autre',
];

const SignalerModal = ({ publication, onClose, onSuccess }) => {
  const [raisonSelectionnee, setRaisonSelectionnee] = useState('');
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState('');

  const handleSubmit = async () => {
    if (!raisonSelectionnee) {
      setErreur('Veuillez sélectionner une raison.');
      return;
    }
    setLoading(true);
    setErreur('');
    try {
      await api.post(`/signaux/publication/${publication.idPublication}`, {
        raison: raisonSelectionnee,
      });
      onSuccess('Publication signalée avec succès. Merci pour votre vigilance.');
      onClose();
    } catch (err) {
      if (err.response?.status === 409) {
        setErreur('Cette publication a déjà été signalée.');
      } else {
        setErreur('Une erreur est survenue. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fadeInUp">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <ShieldAlert size={20} className="text-red-500" />
            <h2 className="text-lg font-bold text-gray-900">Signaler cette publication</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <p className="text-sm text-gray-500 mb-4">
          Sélectionnez la raison du signalement. Notre équipe examinera le contenu.
        </p>

        <div className="space-y-2 mb-5">
          {RAISONS.map((raison) => (
            <label
              key={raison}
              className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                raisonSelectionnee === raison
                  ? 'border-red-400 bg-red-50 text-red-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
              }`}
            >
              <input
                type="radio"
                name="raison"
                value={raison}
                checked={raisonSelectionnee === raison}
                onChange={() => { setRaisonSelectionnee(raison); setErreur(''); }}
                className="accent-red-500"
              />
              <span className="text-sm">{raison}</span>
            </label>
          ))}
        </div>

        {erreur && (
          <p className="text-sm text-red-500 mb-4 bg-red-50 p-3 rounded-lg">{erreur}</p>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !raisonSelectionnee}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors"
          >
            {loading ? 'Envoi...' : 'Signaler'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignalerModal;
