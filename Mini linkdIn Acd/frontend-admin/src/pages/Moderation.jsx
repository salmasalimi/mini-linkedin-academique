import React, { useEffect, useState } from 'react';
import api from '../api/axiosConfig';
import { AlertTriangle, Check, Trash2 } from 'lucide-react';

const Moderation = () => {
  const [signaux, setSignaux] = useState([]);

  const fetchSignaux = async () => {
    try {
      const res = await api.get('/admin/signaux');
      setSignaux(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSignaux();
  }, []);

  const handleAction = async (id, action) => {
    try {
      // POST requests with form-urlencoded for @RequestParam
      const params = new URLSearchParams();
      params.append('action', action);

      await api.post(`/admin/signaux/${id}/traiter`, params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
      fetchSignaux();
    } catch (err) {
      alert("Erreur lors du traitement.");
    }
  };

  return (
    <div>
      <h1 className="page-title">Gestion des Signaux</h1>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Raison du signalement</th>
              <th>Date</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {signaux.map((s) => (
              <tr key={s.idSignal}>
                <td>{s.idSignal}</td>
                <td>{s.raison}</td>
                <td>{new Date(s.dateSignal).toLocaleString()}</td>
                <td>
                  <span style={{
                    padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600,
                    backgroundColor: s.statut === 'EN_ATTENTE' ? '#fef3c7' : (s.statut === 'TRAITE' ? '#d1fae5' : '#fee2e2'),
                    color: s.statut === 'EN_ATTENTE' ? 'var(--warning-color)' : (s.statut === 'TRAITE' ? 'var(--success-color)' : 'var(--danger-color)')
                  }}>
                    {s.statut}
                  </span>
                </td>
                <td>
                  {s.statut === 'EN_ATTENTE' && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-outline" style={{ color: 'var(--success-color)', display: 'flex', alignItems: 'center', gap: '0.25rem' }} onClick={() => handleAction(s.idSignal, 'ACCEPTER')}>
                        <Check size={16} /> Accepter (Supprimer)
                      </button>
                      <button className="btn btn-outline" style={{ color: 'var(--text-muted)' }} onClick={() => handleAction(s.idSignal, 'REJETER')}>
                        Rejeter
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {signaux.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Aucun signalement trouvé.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Moderation;
