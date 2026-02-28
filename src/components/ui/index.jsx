import React from 'react';

// ── Button ────────────────────────────────────────────────
export const Button = ({ children, variant = 'primary', size = 'md', loading, disabled, onClick, type = 'button', style, className = '' }) => {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: '8px',
    fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '0.02em',
    border: 'none', cursor: disabled || loading ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s ease', borderRadius: 'var(--radius-sm)',
    opacity: disabled || loading ? 0.6 : 1, whiteSpace: 'nowrap',
  };
  const sizes = {
    sm: { padding: '6px 14px', fontSize: '12px' },
    md: { padding: '10px 20px', fontSize: '13px' },
    lg: { padding: '14px 28px', fontSize: '15px' },
  };
  const variants = {
    primary: { background: 'var(--accent)', color: '#000', boxShadow: '0 0 20px rgba(0,229,255,0.25)' },
    secondary: { background: 'var(--surface2)', color: 'var(--text)', border: '1px solid var(--border2)' },
    danger: { background: 'rgba(239,68,68,0.15)', color: 'var(--red)', border: '1px solid rgba(239,68,68,0.3)' },
    ghost: { background: 'transparent', color: 'var(--text2)', border: '1px solid var(--border)' },
    success: { background: 'rgba(16,185,129,0.15)', color: 'var(--green)', border: '1px solid rgba(16,185,129,0.3)' },
    purple: { background: 'rgba(124,58,237,0.2)', color: '#a78bfa', border: '1px solid rgba(124,58,237,0.3)' },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading}
      style={{ ...base, ...sizes[size], ...variants[variant], ...style }} className={className}>
      {loading ? <Spinner size={14} /> : null}
      {children}
    </button>
  );
};

// ── Badge ─────────────────────────────────────────────────
export const Badge = ({ children, variant = 'default', size = 'sm' }) => {
  const variants = {
    default: { background: 'var(--surface2)', color: 'var(--text2)' },
    accent: { background: 'rgba(0,229,255,0.12)', color: 'var(--accent)', border: '1px solid rgba(0,229,255,0.2)' },
    green: { background: 'rgba(16,185,129,0.12)', color: 'var(--green)', border: '1px solid rgba(16,185,129,0.2)' },
    red: { background: 'rgba(239,68,68,0.12)', color: 'var(--red)', border: '1px solid rgba(239,68,68,0.2)' },
    orange: { background: 'rgba(249,115,22,0.12)', color: 'var(--orange)', border: '1px solid rgba(249,115,22,0.2)' },
    purple: { background: 'rgba(124,58,237,0.12)', color: '#a78bfa', border: '1px solid rgba(124,58,237,0.2)' },
    yellow: { background: 'rgba(245,158,11,0.12)', color: 'var(--accent3)', border: '1px solid rgba(245,158,11,0.2)' },
  };
  return (
    <span style={{
      ...variants[variant],
      padding: size === 'sm' ? '2px 8px' : '4px 12px',
      borderRadius: '100px', fontSize: size === 'sm' ? '11px' : '12px',
      fontFamily: 'var(--font-mono)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 4,
    }}>{children}</span>
  );
};

// ── Card ──────────────────────────────────────────────────
export const Card = ({ children, style, onClick, hoverable, glow }) => (
  <div onClick={onClick} style={{
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '20px',
    transition: 'all 0.25s ease', cursor: onClick ? 'pointer' : 'default',
    ...(hoverable && { ':hover': { borderColor: 'var(--accent)', transform: 'translateY(-2px)' } }),
    ...(glow && { boxShadow: 'var(--shadow-accent)' }),
    ...style,
  }}
    onMouseEnter={hoverable ? (e) => {
      e.currentTarget.style.borderColor = 'rgba(0,229,255,0.3)';
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)';
    } : null}
    onMouseLeave={hoverable ? (e) => {
      e.currentTarget.style.borderColor = 'var(--border)';
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = 'none';
    } : null}
  >{children}</div>
);

// ── Input ─────────────────────────────────────────────────
export const Input = ({ label, error, prefix, suffix, type = 'text', ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    {label && <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</label>}
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      {prefix && <span style={{ position: 'absolute', left: 12, color: 'var(--text3)', fontSize: 13 }}>{prefix}</span>}
      <input type={type} {...props} style={{
        width: '100%', padding: `10px ${suffix ? '40px' : '14px'} 10px ${prefix ? '36px' : '14px'}`,
        background: 'var(--bg2)', border: `1px solid ${error ? 'var(--red)' : 'var(--border)'}`,
        borderRadius: 'var(--radius-sm)', color: 'var(--text)', fontSize: 14,
        fontFamily: 'var(--font-body)', outline: 'none', transition: 'border-color 0.2s',
        ...props.style,
      }}
        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--red)' : 'var(--border)'}
      />
      {suffix && <span style={{ position: 'absolute', right: 12, color: 'var(--text3)', fontSize: 13 }}>{suffix}</span>}
    </div>
    {error && <span style={{ fontSize: 11, color: 'var(--red)' }}>{error}</span>}
  </div>
);

// ── Select ────────────────────────────────────────────────
export const Select = ({ label, children, ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    {label && <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</label>}
    <select {...props} style={{
      padding: '10px 14px', background: 'var(--bg2)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-sm)', color: 'var(--text)', fontSize: 14,
      fontFamily: 'var(--font-body)', outline: 'none', cursor: 'pointer', ...props.style,
    }}>{children}</select>
  </div>
);

// ── Textarea ──────────────────────────────────────────────
export const Textarea = ({ label, error, ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    {label && <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</label>}
    <textarea {...props} style={{
      padding: '10px 14px', background: 'var(--bg2)', border: `1px solid ${error ? 'var(--red)' : 'var(--border)'}`,
      borderRadius: 'var(--radius-sm)', color: 'var(--text)', fontSize: 14,
      fontFamily: 'var(--font-body)', outline: 'none', resize: 'vertical', minHeight: 100, ...props.style,
    }}
      onFocus={e => e.target.style.borderColor = 'var(--accent)'}
      onBlur={e => e.target.style.borderColor = error ? 'var(--red)' : 'var(--border)'}
    />
    {error && <span style={{ fontSize: 11, color: 'var(--red)' }}>{error}</span>}
  </div>
);

// ── Spinner ───────────────────────────────────────────────
export const Spinner = ({ size = 20, color = 'var(--accent)' }) => (
  <div style={{
    width: size, height: size, border: `2px solid rgba(0,229,255,0.15)`,
    borderTopColor: color, borderRadius: '50%',
    animation: 'spin 0.7s linear infinite', flexShrink: 0,
  }} />
);

// ── Stat Card ─────────────────────────────────────────────
export const StatCard = ({ label, value, sub, icon, color = 'var(--accent)', trend }) => (
  <Card style={{ position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${color}, transparent)` }} />
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>{label}</div>
        <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-display)', color, lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 6 }}>{sub}</div>}
        {trend && <div style={{ fontSize: 11, color: trend > 0 ? 'var(--green)' : 'var(--red)', marginTop: 4 }}>{trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%</div>}
      </div>
      {icon && <div style={{ fontSize: 28, opacity: 0.6 }}>{icon}</div>}
    </div>
  </Card>
);

// ── Modal ─────────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children, width = 520 }) => {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--surface)', border: '1px solid var(--border2)',
        borderRadius: 'var(--radius-lg)', padding: 28, width: '100%', maxWidth: width,
        maxHeight: '90vh', overflowY: 'auto', animation: 'fadeIn 0.2s ease',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h3 style={{ fontSize: 18, fontFamily: 'var(--font-display)' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 20, cursor: 'pointer', lineHeight: 1 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ── Empty State ───────────────────────────────────────────
export const EmptyState = ({ icon, title, description, action }) => (
  <div style={{ textAlign: 'center', padding: '60px 20px' }}>
    <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.4 }}>{icon || '📭'}</div>
    <h3 style={{ fontSize: 18, marginBottom: 8, color: 'var(--text2)' }}>{title || 'Nothing here yet'}</h3>
    {description && <p style={{ color: 'var(--text3)', fontSize: 14, marginBottom: 20 }}>{description}</p>}
    {action}
  </div>
);

// ── Rating Stars ──────────────────────────────────────────
export const Stars = ({ score = 0, size = 14 }) => (
  <span style={{ display: 'inline-flex', gap: 2 }}>
    {[1, 2, 3, 4, 5].map(i => (
      <span key={i} style={{ fontSize: size, color: i <= Math.round(score) ? 'var(--accent3)' : 'var(--text3)' }}>★</span>
    ))}
  </span>
);

// ── Tab Bar ───────────────────────────────────────────────
export const Tabs = ({ tabs, active, onChange }) => (
  <div style={{ display: 'flex', gap: 4, background: 'var(--bg2)', padding: 4, borderRadius: 'var(--radius-sm)', width: 'fit-content', marginBottom: 24 }}>
    {tabs.map(tab => (
      <button key={tab.value} onClick={() => onChange(tab.value)} style={{
        padding: '7px 16px', borderRadius: 6, border: 'none', fontSize: 13, fontWeight: 600,
        fontFamily: 'var(--font-display)', transition: 'all 0.2s',
        background: active === tab.value ? 'var(--surface2)' : 'transparent',
        color: active === tab.value ? 'var(--accent)' : 'var(--text3)',
        boxShadow: active === tab.value ? '0 0 12px rgba(0,229,255,0.1)' : 'none',
      }}>{tab.label}</button>
    ))}
  </div>
);

// ── Page Header ───────────────────────────────────────────
export const PageHeader = ({ title, subtitle, actions }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
    <div>
      <h1 style={{ fontSize: 28, fontFamily: 'var(--font-display)', fontWeight: 800, marginBottom: 4 }}>{title}</h1>
      {subtitle && <p style={{ color: 'var(--text2)', fontSize: 14 }}>{subtitle}</p>}
    </div>
    {actions && <div style={{ display: 'flex', gap: 10 }}>{actions}</div>}
  </div>
);

// ── State badge for escrow ────────────────────────────────
export const EscrowStateBadge = ({ state }) => {
  const map = {
    PENDING: ['yellow', '⏳'],
    LOCKED: ['accent', '🔐'],
    IN_TRANSIT: ['purple', '🚚'],
    DELIVERED: ['green', '✅'],
    DISPUTED: ['red', '⚠️'],
    RESOLVED: ['green', '⚖️'],
    CANCELLED: ['default', '✕'],
    TIMEOUT_REFUND: ['orange', '↩'],
  };
  const [v, icon] = map[state] || ['default', '?'];
  return <Badge variant={v}>{icon} {state?.replace('_', ' ')}</Badge>;
};

export const TaskStatusBadge = ({ status }) => {
  const map = {
    OPEN: 'green', ACCEPTED: 'accent', IN_PROGRESS: 'purple',
    COMPLETED: 'green', CANCELLED: 'default', DISPUTED: 'red',
  };
  return <Badge variant={map[status] || 'default'}>{status}</Badge>;
};
