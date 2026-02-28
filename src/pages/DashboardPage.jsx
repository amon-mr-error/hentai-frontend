import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listingsAPI, escrowAPI, tasksAPI, algorandAPI } from '../services/api';
import { StatCard, Card, Badge, Button, EscrowStateBadge, Spinner } from '../components/ui';
import useAuthStore from '../store/authStore';
import { formatDistanceToNow } from 'date-fns';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [escrows, setEscrows] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [algoHealth, setAlgoHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [listingSt, escrowRes, taskRes, algoRes] = await Promise.allSettled([
          listingsAPI.getStats(),
          escrowAPI.getMy({ limit: 3 }),
          tasksAPI.getAll({ status: 'OPEN', limit: 3 }),
          algorandAPI.health(),
        ]);
        if (listingSt.status === 'fulfilled') setStats(listingSt.value.data);
        if (escrowRes.status === 'fulfilled') setEscrows(escrowRes.value.data.escrows || []);
        if (taskRes.status === 'fulfilled') setTasks(taskRes.value.data.tasks || []);
        if (algoRes.status === 'fulfilled') setAlgoHealth(algoRes.value.data.algorand);
      } finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <Spinner size={40} />
    </div>
  );

  return (
    <div className="page">
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 32, fontFamily: 'var(--font-display)', fontWeight: 800 }}>
              Gm, <span style={{ color: 'var(--accent)' }}>{user?.name?.split(' ')[0]}</span> 👋
            </h1>
            <p style={{ color: 'var(--text3)', marginTop: 4 }}>
              {user?.campus} · ★ {user?.reputation?.score?.toFixed(1)} reputation
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Button onClick={() => navigate('/marketplace')} variant="secondary">Browse Market</Button>
            <Button onClick={() => navigate('/marketplace/new')}>+ List Item</Button>
          </div>
        </div>
      </div>

      {/* Algorand status bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, marginBottom: 28, fontSize: 12, fontFamily: 'var(--font-mono)' }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: algoHealth?.healthy ? 'var(--green)' : 'var(--red)', boxShadow: `0 0 8px ${algoHealth?.healthy ? 'var(--green)' : 'var(--red)'}` }} />
        <span style={{ color: 'var(--text3)' }}>Algorand TestNet</span>
        {algoHealth?.healthy && <span style={{ color: 'var(--text2)' }}>Block #{algoHealth.lastRound?.toLocaleString()}</span>}
        <span style={{ marginLeft: 'auto', color: 'var(--accent)', cursor: 'pointer' }} onClick={() => navigate('/algorand')}>View Details →</span>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard label="Active Listings" value={stats?.activeListings || 0} icon="◈" color="var(--accent)" />
        <StatCard label="Live Tasks" value={tasks.length || 0} icon="⚡" color="var(--accent3)" />
        <StatCard label="My Escrows" value={escrows.length || 0} icon="🔐" color="var(--accent2)" />
        <StatCard label="Reputation" value={`★ ${user?.reputation?.score?.toFixed(1) || '5.0'}`} icon="⭐" color="var(--green)" sub={`${user?.reputation?.totalTransactions || 0} transactions`} />
      </div>

      {/* Main grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent Escrows */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>🔐 Active Escrows</h3>
            <Button size="sm" variant="ghost" onClick={() => navigate('/escrow')}>View all</Button>
          </div>
          {escrows.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text3)', fontSize: 13 }}>No active escrows</div>
          ) : escrows.map(e => (
            <div key={e._id} onClick={() => navigate(`/escrow/${e._id}`)}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
              onMouseEnter={ev => ev.currentTarget.style.opacity = '0.8'}
              onMouseLeave={ev => ev.currentTarget.style.opacity = '1'}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }}>{e.listing?.title || 'Listing'}</div>
                <EscrowStateBadge state={e.state} />
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontSize: 13 }}>{e.amount} ALGO</div>
            </div>
          ))}
        </Card>

        {/* Live Tasks */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>⚡ Live Tasks Nearby</h3>
            <Button size="sm" variant="ghost" onClick={() => navigate('/tasks')}>View all</Button>
          </div>
          {tasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text3)', fontSize: 13 }}>No open tasks</div>
          ) : tasks.map(t => (
            <div key={t._id} onClick={() => navigate(`/tasks/${t._id}`)}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
              onMouseEnter={ev => ev.currentTarget.style.opacity = '0.8'}
              onMouseLeave={ev => ev.currentTarget.style.opacity = '1'}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{t.title}</span>
                  {t.isUrgent && <Badge variant="red" size="sm">URGENT</Badge>}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>
                  {t.pickupLocation} → {t.dropLocation}
                </div>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent3)', fontSize: 13, fontWeight: 700 }}>{t.reward} ALGO</div>
            </div>
          ))}
        </Card>

        {/* Category breakdown */}
        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, marginBottom: 18 }}>📊 Market Categories</h3>
          {(stats?.categoryStats || []).map(c => (
            <div key={c._id} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                <span style={{ color: 'var(--text2)' }}>{c._id}</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text3)' }}>{c.count}</span>
              </div>
              <div style={{ height: 4, background: 'var(--bg2)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', background: 'var(--accent)', borderRadius: 2, width: `${Math.min((c.count / (stats?.activeListings || 1)) * 100, 100)}%`, transition: 'width 0.8s ease' }} />
              </div>
            </div>
          ))}
          {(!stats?.categoryStats?.length) && <div style={{ color: 'var(--text3)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>No data yet</div>}
        </Card>

        {/* Quick actions */}
        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, marginBottom: 18 }}>🚀 Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { icon: '📦', label: 'List an Item for Sale', sub: 'Sell with escrow protection', path: '/marketplace/new', variant: 'primary' },
              { icon: '🔄', label: 'List for Rental', sub: 'Earn from idle assets', path: '/marketplace/new', variant: 'purple' },
              { icon: '⚡', label: 'Post a Task', sub: 'Get errands done instantly', path: '/tasks/new', variant: 'secondary' },
              { icon: '🔑', label: 'Create Algorand Wallet', sub: 'Your keys, your funds', path: '/algorand', variant: 'ghost' },
            ].map(a => (
              <button key={a.label} onClick={() => navigate(a.path)} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
                background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8,
                cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = 'var(--surface2)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg2)'; }}
              >
                <span style={{ fontSize: 20 }}>{a.icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-display)', color: 'var(--text)' }}>{a.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{a.sub}</div>
                </div>
                <span style={{ marginLeft: 'auto', color: 'var(--text3)' }}>→</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
