import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { Badge } from '../ui';

const NAV = [
  { icon: '⬡', label: 'Dashboard', path: '/' },
  { icon: '◈', label: 'Marketplace', path: '/marketplace' },
  { icon: '⚡', label: 'e-Rand Tasks', path: '/tasks' },
  { icon: '🔄', label: 'Rentals', path: '/rentals' },
  { icon: '🔐', label: 'My Escrow', path: '/escrow' },
  { icon: '◎', label: 'Algorand', path: '/algorand' },
];

const ADMIN_NAV = [
  { icon: '⊞', label: 'Admin Panel', path: '/admin' },
];

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside style={{
      position: 'fixed', left: 0, top: 0, bottom: 0, width: 260,
      background: 'var(--bg2)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', zIndex: 100,
      padding: '0 0 20px',
    }}>
      {/* Logo */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, background: 'var(--accent)', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, fontWeight: 900, color: '#000', fontFamily: 'var(--font-display)',
            boxShadow: '0 0 20px rgba(0,229,255,0.4)',
          }}>H</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--accent)', letterSpacing: '0.05em' }}>HENTAI</div>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>Campus · Web3</div>
          </div>
        </div>
      </div>

      {/* User card */}
      {user && (
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}
          onClick={() => navigate('/profile')} role="button"
          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.2s' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: `linear-gradient(135deg, var(--accent2), var(--accent))`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, color: '#fff', flexShrink: 0,
            }}>{user.name?.charAt(0).toUpperCase()}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-display)', truncate: true, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>
                ★ {user.reputation?.score?.toFixed(1) || '5.0'} · {user.campus}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 12px', overflowY: 'auto' }}>
        <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.12em', padding: '0 8px', marginBottom: 8 }}>Platform</div>
        {NAV.map(item => {
          const active = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <NavItem key={item.path} {...item} active={active} onClick={() => navigate(item.path)} />
          );
        })}

        {isAdmin() && (
          <>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.12em', padding: '12px 8px 8px' }}>Admin</div>
            {ADMIN_NAV.map(item => {
              const active = location.pathname.startsWith(item.path);
              return <NavItem key={item.path} {...item} active={active} onClick={() => navigate(item.path)} />;
            })}
          </>
        )}
      </nav>

      {/* Bottom */}
      <div style={{ padding: '0 12px' }}>
        <NavItem icon="👤" label="Profile" active={location.pathname === '/profile'} onClick={() => navigate('/profile')} />
        <NavItem icon="🔔" label="Notifications" active={location.pathname === '/notifications'} onClick={() => navigate('/notifications')} />
        <NavItem icon="→" label="Logout" onClick={handleLogout} />
      </div>
    </aside>
  );
}

function NavItem({ icon, label, active, onClick }) {
  const [hover, setHover] = useState(false);
  return (
    <button onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 10,
        padding: '9px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
        background: active ? 'rgba(0,229,255,0.08)' : hover ? 'rgba(255,255,255,0.03)' : 'transparent',
        color: active ? 'var(--accent)' : hover ? 'var(--text)' : 'var(--text2)',
        fontSize: 13, fontFamily: 'var(--font-display)', fontWeight: active ? 600 : 500,
        transition: 'all 0.15s', marginBottom: 2,
        borderLeft: active ? '2px solid var(--accent)' : '2px solid transparent',
      }}>
      <span style={{ fontSize: 14, opacity: active ? 1 : 0.7 }}>{icon}</span>
      {label}
    </button>
  );
}
