import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { rentalsAPI, notificationsAPI, algorandAPI, adminAPI, authAPI } from '../services/api';
import { Button, Badge, Card, Input, Select, Textarea, Modal, Spinner, EmptyState, PageHeader, StatCard, Stars, Tabs } from '../components/ui';
import useAuthStore from '../store/authStore';
import { formatDistanceToNow, format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

// ════════════════════════════════════════════════
// RENTALS
// ════════════════════════════════════════════════
export function RentalsPage() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('renter');
  const navigate = useNavigate();

  const load = async (r) => {
    setLoading(true);
    try { const res = await rentalsAPI.getMy({ role: r }); setRentals(res.data.rentals || []); }
    catch { toast.error('Failed to load rentals'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(role); }, [role]);

  const statusColor = { PENDING: 'yellow', ACTIVE: 'green', RETURNED: 'accent', OVERDUE: 'red', CANCELLED: 'default', DISPUTED: 'red' };

  return (
    <div className="page">
      <PageHeader title="Rentals" subtitle="Manage your P2P rentals" actions={<Button onClick={() => navigate('/marketplace?type=rent')}>Browse Rentals</Button>} />
      <Tabs tabs={[{ label: 'As Renter', value: 'renter' }, { label: 'As Owner', value: 'owner' }]} active={role} onChange={r => { setRole(r); load(r); }} />
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={36} /></div>
        : rentals.length === 0 ? <EmptyState icon="🔄" title="No rentals yet" description="Rent items from other students" action={<Button onClick={() => navigate('/marketplace?type=rent')}>Find Rentals</Button>} />
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {rentals.map(r => (
              <Card key={r._id} hoverable onClick={() => navigate(`/rentals/${r._id}`)} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>{r.listing?.title || 'Rental'}</h3>
                      <Badge variant={statusColor[r.status] || 'default'}>{r.status}</Badge>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>
                      {format(new Date(r.startDate), 'MMM d')} → {format(new Date(r.endDate), 'MMM d, yyyy')}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>
                      {role === 'renter' ? `Owner: ${r.owner?.name}` : `Renter: ${r.renter?.name}`}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--accent)', fontSize: 18 }}>{r.totalCharged} ALGO</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>Deposit: {r.deposit} ALGO</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>}
    </div>
  );
}

export function RentalDetailPage() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [rental, setRental] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [returnModal, setReturnModal] = useState(false);
  const [condition, setCondition] = useState('Good');

  const load = () => {
    rentalsAPI.getOne(id).then(r => setRental(r.data.rental)).catch(() => toast.error('Not found')).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [id]);

  const doAction = async (fn, ...args) => {
    setActionLoading(true);
    try { await fn(...args); toast.success('Done!'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionLoading(false); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Spinner size={40} /></div>;
  if (!rental) return <div className="page">Rental not found</div>;

  const isOwner = user?._id === rental.owner?._id;

  return (
    <div className="page" style={{ maxWidth: 800 }}>
      <button onClick={() => navigate('/rentals')} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', marginBottom: 20, fontSize: 13 }}>← Back to Rentals</button>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 6 }}>{rental.listing?.title}</h2>
            <Badge variant={{ PENDING: 'yellow', ACTIVE: 'green', RETURNED: 'accent', OVERDUE: 'red' }[rental.status] || 'default'}>{rental.status}</Badge>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--accent)', fontSize: 26 }}>{rental.totalCharged} ALGO</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
          {[['📅 Start', format(new Date(rental.startDate), 'MMM d, yyyy')], ['📅 End', format(new Date(rental.endDate), 'MMM d, yyyy')], ['⏱ Duration', `${rental.totalDays} day(s)`], ['💰 Deposit', `${rental.deposit} ALGO`], ['👤 Renter', rental.renter?.name], ['👤 Owner', rental.owner?.name]].map(([k, v]) => (
            <div key={k} style={{ padding: 12, background: 'var(--bg2)', borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 2 }}>{k}</div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{v}</div>
            </div>
          ))}
        </div>
        {rental.depositRefunded && <Badge variant="green">✓ Deposit Refunded</Badge>}
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          {isOwner && rental.status === 'PENDING' && <Button loading={actionLoading} onClick={() => doAction(rentalsAPI.approve, id)}>✓ Approve Rental</Button>}
          {isOwner && rental.status === 'ACTIVE' && <Button onClick={() => setReturnModal(true)}>📦 Confirm Return</Button>}
        </div>
      </Card>
      <Modal open={returnModal} onClose={() => setReturnModal(false)} title="Confirm Item Return">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Select label="Item Condition on Return" value={condition} onChange={e => setCondition(e.target.value)}>
            <option value="Good">Good — Full deposit refund</option>
            <option value="Damaged">Damaged — Deposit withheld</option>
            <option value="Lost">Lost — Deposit withheld</option>
          </Select>
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="ghost" onClick={() => setReturnModal(false)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</Button>
            <Button loading={actionLoading} onClick={async () => { await doAction(rentalsAPI.return, id, { conditionOnReturn: condition }); setReturnModal(false); }} style={{ flex: 1, justifyContent: 'center' }}>Confirm</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ════════════════════════════════════════════════
// NOTIFICATIONS
// ════════════════════════════════════════════════
const NOTIF_ICONS = { ESCROW_CREATED: '🔐', ORDER_SHIPPED: '📦', ORDER_DELIVERED: '✅', DISPUTE_RAISED: '⚠️', TASK_APPLIED: '✋', TASK_ACCEPTED: '🎉', TASK_COMPLETED: '💰', RENTAL_REQUEST: '🔄', RATING_RECEIVED: '★', GENERAL: '🔔' };

export function NotificationsPage() {
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = async () => {
    try {
      const res = await notificationsAPI.getAll({ limit: 50 });
      setNotifs(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch { toast.error('Failed to load notifications'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const markAll = async () => {
    try { await notificationsAPI.markAllRead(); setUnreadCount(0); setNotifs(p => p.map(n => ({ ...n, isRead: true }))); toast.success('All marked as read'); }
    catch { toast.error('Failed'); }
  };

  const markOne = async (id) => {
    try { await notificationsAPI.markRead(id); setNotifs(p => p.map(n => n._id === id ? { ...n, isRead: true } : n)); if (unreadCount > 0) setUnreadCount(c => c - 1); }
    catch { }
  };

  return (
    <div className="page">
      <PageHeader title="Notifications" subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'} actions={unreadCount > 0 && <Button variant="ghost" onClick={markAll}>Mark all read</Button>} />
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={36} /></div>
        : notifs.length === 0 ? <EmptyState icon="🔔" title="No notifications" description="You're all caught up!" />
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {notifs.map(n => (
              <div key={n._id} onClick={() => !n.isRead && markOne(n._id)} style={{
                padding: '14px 18px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                background: n.isRead ? 'var(--surface)' : 'rgba(0,229,255,0.04)',
                border: `1px solid ${n.isRead ? 'var(--border)' : 'rgba(0,229,255,0.15)'}`,
                transition: 'all 0.15s',
              }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 20, flexShrink: 0, marginTop: 2 }}>{NOTIF_ICONS[n.type] || '🔔'}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ fontWeight: n.isRead ? 500 : 700, fontSize: 14, fontFamily: 'var(--font-display)' }}>{n.title}</div>
                      {!n.isRead && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: 4, boxShadow: '0 0 6px rgba(0,229,255,0.6)' }} />}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>{n.message}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)', marginTop: 4 }}>{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>}
    </div>
  );
}

// ════════════════════════════════════════════════
// ALGORAND
// ════════════════════════════════════════════════
export function AlgorandPage() {
  const [health, setHealth] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [address, setAddress] = useState('');
  const [accountInfo, setAccountInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [walletLoading, setWalletLoading] = useState(false);
  const { user, updateUser } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    algorandAPI.health().then(r => setHealth(r.data.algorand)).catch(() => { });
  }, []);

  const createWallet = async () => {
    setWalletLoading(true);
    try {
      const res = await algorandAPI.createWallet();
      setWallet(res.data.wallet);
      toast.success('Wallet created! Save your mnemonic securely.');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setWalletLoading(false); }
  };

  const lookupAccount = async () => {
    if (!address) return;
    setLoading(true);
    try {
      const res = await algorandAPI.account(address);
      setAccountInfo(res.data.account);
    } catch (err) { toast.error(err.response?.data?.message || 'Account not found'); }
    finally { setLoading(false); }
  };

  const saveWalletAddress = async (addr) => {
    try {
      await authAPI.updateProfile({ walletAddress: addr });
      updateUser({ ...user, walletAddress: addr });
      toast.success('Wallet saved to profile!');
    } catch { toast.error('Failed to save'); }
  };

  return (
    <div className="page">
      <PageHeader title="Algorand" subtitle="Web3 wallet & blockchain integration" />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard label="Network Status" value={health?.healthy ? 'Online' : 'Offline'} color={health?.healthy ? 'var(--green)' : 'var(--red)'} icon={health?.healthy ? '🟢' : '🔴'} sub={health?.lastRound ? `Block #${health.lastRound.toLocaleString()}` : '...'} />
        <StatCard label="Your Wallet" value={user?.walletAddress ? user.walletAddress.slice(0, 8) + '...' : 'Not Set'} color="var(--accent)" icon="🔑" />
        <StatCard label="Network" value="TestNet" color="var(--accent2)" icon="🌐" sub="Algorand AlgoNode" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Create Wallet */}
        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 16 }}>🔑 Create New Wallet</h3>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 16, lineHeight: 1.6 }}>Generate a new Algorand wallet. You own your keys — no platform custody.</p>
          <Button loading={walletLoading} onClick={createWallet} style={{ width: '100%', justifyContent: 'center' }}>Generate Wallet</Button>
          {wallet && (
            <div style={{ marginTop: 16 }}>
              <div style={{ padding: 14, background: 'var(--bg2)', borderRadius: 8, marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4, fontFamily: 'var(--font-mono)' }}>ADDRESS</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent)', wordBreak: 'break-all' }}>{wallet.address}</div>
              </div>
              <div style={{ padding: 14, background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--red)', marginBottom: 6, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>⚠️ MNEMONIC — SAVE ONCE & DELETE</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text2)', lineHeight: 1.6, wordBreak: 'break-all' }}>{wallet.mnemonic}</div>
              </div>
              <Button variant="success" size="sm" onClick={() => saveWalletAddress(wallet.address)} style={{ width: '100%', justifyContent: 'center' }}>Save Address to Profile</Button>
            </div>
          )}
        </Card>

        {/* Lookup Account */}
        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 16 }}>🔍 Account Lookup</h3>
          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            <Input placeholder="Algorand address..." value={address} onChange={e => setAddress(e.target.value)} style={{ flex: 1 }} />
            <Button onClick={lookupAccount} loading={loading}>Look up</Button>
          </div>
          {user?.walletAddress && !address && (
            <button onClick={() => setAddress(user.walletAddress)} style={{ fontSize: 12, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', marginBottom: 10 }}>Use my wallet ({user.walletAddress.slice(0, 10)}...)</button>
          )}
          {accountInfo && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[['Balance', `${accountInfo.balance} ALGO`], ['Min Balance', `${accountInfo.minBalance} ALGO`], ['Apps Opted In', accountInfo.totalAppsOptedIn], ['Assets Opted In', accountInfo.totalAssetsOptedIn]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg2)', borderRadius: 6 }}>
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}>{k}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent)' }}>{v}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Network info */}
        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 16 }}>📡 Network Info</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[['Node', 'testnet-api.algonode.cloud'], ['Indexer', 'testnet-idx.algonode.cloud'], ['Explorer', 'testnet.algoexplorer.io'], ['Dispenser', 'bank.testnet.algorand.network']].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg2)', borderRadius: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text3)' }}>{k}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text2)' }}>{v}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* ALGO fee info */}
        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 16 }}>💸 Fee Structure</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[['Min TX Fee', '0.001 ALGO'], ['Platform Fee', '1%'], ['Escrow Creation', '~0.002 ALGO'], ['Traditional Gateways', '1–3%']].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg2)', borderRadius: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text3)' }}>{k}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--green)' }}>{v}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// ADMIN DASHBOARD
// ════════════════════════════════════════════════
const CHART_COLORS = ['#00e5ff', '#7c3aed', '#f59e0b', '#10b981', '#ef4444', '#f97316'];

export function AdminPage() {
  const [dashboard, setDashboard] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [disputes, setDisputes] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const navigate = useNavigate();

  useEffect(() => {
    Promise.allSettled([adminAPI.dashboard(), adminAPI.analytics(), adminAPI.disputes(), adminAPI.users({ limit: 20 })])
      .then(([d, a, di, u]) => {
        if (d.status === 'fulfilled') setDashboard(d.value.data);
        if (a.status === 'fulfilled') setAnalytics(a.value.data.analytics);
        if (di.status === 'fulfilled') setDisputes(di.value.data.disputes || []);
        if (u.status === 'fulfilled') setUsers(u.value.data.users || []);
      }).finally(() => setLoading(false));
  }, []);

  const doAction = async (fn, ...args) => {
    try { await fn(...args); toast.success('Done!'); window.location.reload(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Spinner size={40} /></div>;

  const stats = dashboard?.stats;

  return (
    <div className="page">
      <PageHeader title="⊞ Admin Panel" subtitle="Platform management & analytics" actions={<Button onClick={() => doAction(adminAPI.processTimeouts)} variant="ghost" size="sm">Run Auto-Refunds</Button>} />

      <Tabs tabs={[{ label: 'Overview', value: 'overview' }, { label: 'Analytics', value: 'analytics' }, { label: 'Disputes', value: 'disputes' }, { label: 'Users', value: 'users' }]} active={tab} onChange={setTab} />

      {tab === 'overview' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 28 }}>
            <StatCard label="Total Users" value={stats?.totalUsers || 0} icon="👥" color="var(--accent)" />
            <StatCard label="Active Listings" value={stats?.totalListings || 0} icon="◈" color="var(--accent2)" />
            <StatCard label="Active Escrows" value={stats?.activeEscrows || 0} icon="🔐" color="var(--accent3)" />
            <StatCard label="Total Volume" value={`${(stats?.totalVolume || 0).toFixed(1)} A`} icon="💰" color="var(--green)" />
            <StatCard label="Platform Fees" value={`${(stats?.platformFees || 0).toFixed(2)} A`} icon="📊" color="var(--orange)" />
            <StatCard label="Open Tasks" value={stats?.openTasks || 0} icon="⚡" color="var(--accent)" />
            <StatCard label="Active Rentals" value={stats?.activeRentals || 0} icon="🔄" color="var(--accent2)" />
            <StatCard label="Disputes" value={stats?.disputes || 0} icon="⚠️" color="var(--red)" />
          </div>
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 14 }}>Recent Users</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {dashboard?.recentUsers?.map(u => (
                <div key={u._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: '#fff', fontWeight: 700 }}>{u.name?.charAt(0)}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>{u.email}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{u.campus} · {formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })}</div>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      {tab === 'analytics' && analytics && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 14 }}>User Growth (30 days)</h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={analytics.userGrowth || []}>
                <XAxis dataKey="_id" tick={{ fontSize: 10, fill: 'var(--text3)' }} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="count" stroke="var(--accent)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 14 }}>Listings by Category</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={analytics.listingsByCategory || []}>
                <XAxis dataKey="_id" tick={{ fontSize: 10, fill: 'var(--text3)' }} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="count" fill="var(--accent2)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 14 }}>Escrow States</h3>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={analytics.escrowsByState || []} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={70} label={({ _id, count }) => `${_id}: ${count}`}>
                  {(analytics.escrowsByState || []).map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 14 }}>Task Statuses</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={analytics.tasksByStatus || []}>
                <XAxis dataKey="_id" tick={{ fontSize: 10, fill: 'var(--text3)' }} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="count" fill="var(--accent3)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {tab === 'disputes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {disputes.length === 0 ? <EmptyState icon="⚖️" title="No active disputes" description="All transactions are running smoothly" /> : disputes.map(d => (
            <Card key={d._id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 6 }}>{d.listing?.title}</h3>
                  <div style={{ fontSize: 12, color: 'var(--red)' }}>⚠️ {d.disputeReason}</div>
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontWeight: 700 }}>{d.amount} ALGO</div>
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text3)', marginBottom: 14 }}>
                <span>Buyer: {d.buyer?.name}</span>
                <span>Seller: {d.seller?.name}</span>
                <span>Raised: {d.disputeRaisedAt ? formatDistanceToNow(new Date(d.disputeRaisedAt), { addSuffix: true }) : 'Unknown'}</span>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Button onClick={() => navigate(`/escrow/${d._id}`)} variant="secondary" size="sm">View Escrow</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {users.map(u => (
            <Card key={u._id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--accent2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: '#fff', fontWeight: 700 }}>{u.name?.charAt(0)}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      {u.name}
                      {u.isVerified && <Badge variant="green" size="sm">✓ Verified</Badge>}
                      {u.role === 'admin' && <Badge variant="accent" size="sm">Admin</Badge>}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text3)' }}>{u.email} · {u.campus}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>
                      ★ {u.reputation?.score?.toFixed(1)} · {u.reputation?.totalTransactions} transactions
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Badge variant={u.isActive ? 'green' : 'red'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                  {!u.isVerified && <Button size="sm" variant="success" onClick={() => doAction(adminAPI.verifyUser, u._id)}>Verify</Button>}
                  <Button size="sm" variant={u.isActive ? 'danger' : 'ghost'} onClick={() => doAction(adminAPI.toggleUser, u._id)}>
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════
// PROFILE
// ════════════════════════════════════════════════
export function ProfilePage() {
  const { user, updateUser, logout } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '', phone: user?.phone || '', walletAddress: user?.walletAddress || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('profile');

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const setPw = (k) => (e) => setPwForm(p => ({ ...p, [k]: e.target.value }));

  const saveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.updateProfile(form);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.changePassword(pwForm);
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="page" style={{ maxWidth: 700 }}>
      <PageHeader title="Profile" subtitle="Manage your campus identity" />

      {/* User card */}
      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent2), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>{user?.name}</h2>
            <div style={{ color: 'var(--text3)', fontSize: 13 }}>{user?.email} · {user?.campus}</div>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <Badge variant="accent">★ {user?.reputation?.score?.toFixed(1)}</Badge>
              <Badge variant="default">{user?.reputation?.totalTransactions} deals</Badge>
              {user?.isVerified && <Badge variant="green">✓ Verified</Badge>}
              <Badge variant="purple">{user?.role}</Badge>
            </div>
          </div>
        </div>
      </Card>

      <Tabs tabs={[{ label: 'Edit Profile', value: 'profile' }, { label: 'Change Password', value: 'password' }]} active={tab} onChange={setTab} />

      {tab === 'profile' && (
        <Card>
          <form onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Input label="Name" value={form.name} onChange={set('name')} />
            <Textarea label="Bio" placeholder="Tell others about yourself..." value={form.bio} onChange={set('bio')} style={{ minHeight: 80 }} />
            <Input label="Phone" placeholder="+91 9876543210" value={form.phone} onChange={set('phone')} />
            <Input label="Algorand Wallet Address" placeholder="Your ALGO wallet address" value={form.walletAddress} onChange={set('walletAddress')} />
            <div style={{ display: 'flex', gap: 10 }}>
              <Button type="submit" loading={loading}>Save Profile</Button>
              <Button type="button" variant="danger" onClick={() => { logout(); navigate('/login'); }}>Logout</Button>
            </div>
          </form>
        </Card>
      )}

      {tab === 'password' && (
        <Card>
          <form onSubmit={changePassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Input label="Current Password" type="password" value={pwForm.currentPassword} onChange={setPw('currentPassword')} required />
            <Input label="New Password" type="password" placeholder="min 6 characters" value={pwForm.newPassword} onChange={setPw('newPassword')} required />
            <Button type="submit" loading={loading}>Change Password</Button>
          </form>
        </Card>
      )}
    </div>
  );
}
