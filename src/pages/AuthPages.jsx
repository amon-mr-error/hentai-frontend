import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import { Button, Input, Select, Spinner } from '../components/ui';

export function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await login(form.email, form.password);
    if (res.success) { toast.success('Welcome back!'); navigate('/'); }
    else toast.error(res.message);
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', padding: 20,
    }}>
      {/* Background */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '20%', left: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,229,255,0.05) 0%, transparent 70%)', animation: 'float 6s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '20%', right: '10%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.06) 0%, transparent 70%)', animation: 'float 8s ease-in-out infinite reverse' }} />
      </div>

      <div style={{ width: '100%', maxWidth: 420, position: 'relative', animation: 'fadeIn 0.5s ease' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 56, height: 56, background: 'var(--accent)', borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', fontSize: 24, fontWeight: 900, color: '#000',
            fontFamily: 'var(--font-display)', boxShadow: '0 0 40px rgba(0,229,255,0.4)',
          }}>H</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, color: 'var(--accent)' }}>HENTAI</h1>
          <p style={{ color: 'var(--text3)', fontSize: 13, fontFamily: 'var(--font-mono)', marginTop: 4 }}>Hybrid Escrow Network · Algorand</p>
        </div>

        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: 32,
          boxShadow: '0 24px 80px rgba(0,0,0,0.4), 0 0 40px rgba(0,229,255,0.04)',
        }}>
          <h2 style={{ fontSize: 20, fontFamily: 'var(--font-display)', marginBottom: 24 }}>Sign In</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Input label="Email" type="email" placeholder="you@campus.edu" value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            <Input label="Password" type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
            <Button type="submit" loading={loading} size="lg" style={{ marginTop: 8, width: '100%', justifyContent: 'center' }}>
              Sign In
            </Button>
          </form>

          <div style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'var(--text3)' }}>
            No account?{' '}
            <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>Register here</Link>
          </div>

          {/* Quick fill for demo */}
          <div style={{ marginTop: 20, padding: 14, background: 'var(--bg2)', borderRadius: 8, fontSize: 12, color: 'var(--text3)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', marginBottom: 6, color: 'var(--text2)' }}>Demo credentials:</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {[
                ['Admin', 'admin@iitdelhi.ac.in', 'admin123'],
                ['Student', 'rahul@iitdelhi.ac.in', 'password123'],
              ].map(([role, email, pass]) => (
                <button key={role} onClick={() => setForm({ email, password: pass })}
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px', color: 'var(--text2)', fontSize: 11, cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-mono)' }}>
                  {role}: {email}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', campus: 'IIT Delhi', studentId: '' });
  const { register, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await register(form);
    if (res.success) { toast.success('Account created!'); navigate('/'); }
    else toast.error(res.message);
  };

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const campuses = ['IIT Delhi', 'IIT Bombay', 'IIT Madras', 'IIT Kanpur', 'IIT Kharagpur', 'BITS Pilani', 'Other'];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 440, animation: 'fadeIn 0.5s ease' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 48, height: 48, background: 'var(--accent)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: 20, fontWeight: 900, color: '#000', fontFamily: 'var(--font-display)', boxShadow: '0 0 30px rgba(0,229,255,0.4)' }}>H</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--accent)' }}>Join HENTAI</h1>
          <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 4 }}>Campus Web3 Marketplace</p>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 32, boxShadow: '0 24px 80px rgba(0,0,0,0.4)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Input label="Full Name" placeholder="Rahul Kumar" value={form.name} onChange={set('name')} required />
            <Input label="Email" type="email" placeholder="you@iitd.ac.in" value={form.email} onChange={set('email')} required />
            <Input label="Password" type="password" placeholder="min 6 characters" value={form.password} onChange={set('password')} required />
            <Select label="Campus" value={form.campus} onChange={set('campus')}>
              {campuses.map(c => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Input label="Student ID (optional)" placeholder="CS2024001" value={form.studentId} onChange={set('studentId')} />
            <Button type="submit" loading={loading} size="lg" style={{ marginTop: 8, width: '100%', justifyContent: 'center' }}>
              Create Account
            </Button>
          </form>
          <div style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'var(--text3)' }}>
            Already registered?{' '}
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
