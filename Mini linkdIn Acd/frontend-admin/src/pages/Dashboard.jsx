import React, { useEffect, useState } from 'react';
import api from '../api/axiosConfig';
import { Users, FileText, Component, Network } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/statistiques');
        setStats(res.data);
      } catch (err) {
        console.error("Failed to load stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Chargement...</div>;

  return (
    <div>
      <h1 className="page-title">Tableau de Bord</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
        <StatCard title="Utilisateurs" value={stats?.utilisateurs || 0} icon={<Users size={24} color="var(--primary-color)" />} />
        <StatCard title="Publications" value={stats?.publications || 0} icon={<FileText size={24} color="var(--success-color)" />} />
        <StatCard title="Groupes" value={stats?.groupes || 0} icon={<Component size={24} color="var(--warning-color)" />} />
        <StatCard title="Projets" value={stats?.projets || 0} icon={<Network size={24} color="var(--danger-color)" />} />
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon }) => (
  <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
    <div style={{ padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '12px' }}>
      {icon}
    </div>
    <div>
      <h3 style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500, marginBottom: '0.25rem' }}>
        {title}
      </h3>
      <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)' }}>
        {value}
      </p>
    </div>
  </div>
);

export default Dashboard;
