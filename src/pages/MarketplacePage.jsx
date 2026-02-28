import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { listingsAPI, escrowAPI } from '../services/api';
import { Button, Badge, Card, Input, Select, Textarea, Modal, Spinner, EmptyState, Stars, PageHeader } from '../components/ui';
import useAuthStore from '../store/authStore';

const CATEGORIES = ['Electronics', 'Books', 'Lab Gear', 'Clothing', 'Vehicles', 'Other'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];
const CATEGORY_ICONS = { Electronics: '💻', Books: '📚', 'Lab Gear': '🔬', Clothing: '👕', Vehicles: '🚲', Other: '📦' };

// ── Marketplace List ──────────────────────────────────────
export function MarketplacePage() {
  const [listings, setListings] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', type: '', search: '', page: 1 });
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const res = await listingsAPI.getAll({ ...params, limit: 12 });
      setListings(res.data.listings);
      setTotal(res.data.total);
    } catch { toast.error('Failed to load listings'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const setFilter = (k) => (e) => setFilters(p => ({ ...p, [k]: e.target.value, page: 1 }));

  return (
    <div className="page">
      <PageHeader
        title="Marketplace"
        subtitle={`${total} listings on campus`}
        actions={user && <Button onClick={() => navigate('/marketplace/new')}>+ New Listing</Button>}
      />

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ flex: '1 1 220px' }}>
          <Input placeholder="Search listings..." value={filters.search} onChange={setFilter('search')}
            prefix="🔍" />
        </div>
        <Select value={filters.category} onChange={setFilter('category')} style={{ minWidth: 140 }}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>)}
        </Select>
        <Select value={filters.type} onChange={setFilter('type')} style={{ minWidth: 120 }}>
          <option value="">Buy & Rent</option>
          <option value="sell">For Sale</option>
          <option value="rent">For Rent</option>
        </Select>
        <Button variant="ghost" size="md" onClick={() => setFilters({ category: '', type: '', search: '', page: 1 })}>Reset</Button>
      </div>

      {/* Category quick filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setFilters(p => ({ ...p, category: p.category === c ? '' : c }))}
            style={{
              padding: '6px 14px', borderRadius: 100, border: `1px solid ${filters.category === c ? 'var(--accent)' : 'var(--border)'}`,
              background: filters.category === c ? 'rgba(0,229,255,0.1)' : 'var(--surface)',
              color: filters.category === c ? 'var(--accent)' : 'var(--text2)', fontSize: 12, cursor: 'pointer',
              fontFamily: 'var(--font-display)', fontWeight: 600, transition: 'all 0.15s',
            }}>{CATEGORY_ICONS[c]} {c}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={36} /></div>
      ) : listings.length === 0 ? (
        <EmptyState icon="◈" title="No listings found" description="Try different filters or be the first to list!" action={user && <Button onClick={() => navigate('/marketplace/new')}>List Something</Button>} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {listings.map(l => <ListingCard key={l._id} listing={l} onClick={() => navigate(`/marketplace/${l._id}`)} />)}
        </div>
      )}
    </div>
  );
}

// ── Listing Card ──────────────────────────────────────────
function ListingCard({ listing, onClick }) {
  const [hovered, setHovered] = useState(false);
  const typeColor = listing.type === 'sell' ? 'green' : 'purple';
  return (
    <div onClick={onClick} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        background: 'var(--surface)', border: `1px solid ${hovered ? 'rgba(0,229,255,0.3)' : 'var(--border)'}`,
        borderRadius: 'var(--radius)', overflow: 'hidden', cursor: 'pointer',
        transition: 'all 0.25s', transform: hovered ? 'translateY(-3px)' : 'none',
        boxShadow: hovered ? '0 12px 40px rgba(0,0,0,0.3)' : 'none',
      }}>
      {/* Image placeholder */}
      <div style={{ height: 160, background: `linear-gradient(135deg, var(--bg2), var(--surface2))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, position: 'relative' }}>
        {CATEGORY_ICONS[listing.category] || '📦'}
        <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6 }}>
          <Badge variant={typeColor} size="sm">{listing.type === 'sell' ? '🏷 SELL' : '🔄 RENT'}</Badge>
          <Badge variant="accent" size="sm">ESCROW</Badge>
        </div>
        {listing.condition && (
          <div style={{ position: 'absolute', top: 10, right: 10 }}>
            <Badge variant="default" size="sm">{listing.condition}</Badge>
          </div>
        )}
      </div>
      <div style={{ padding: '14px 16px' }}>
        <h3 style={{ fontSize: 14, fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 6, lineHeight: 1.3 }}>{listing.title}</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 18, color: listing.type === 'sell' ? 'var(--accent)' : 'var(--accent2)' }}>
            {listing.price} <span style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 400 }}>ALGO{listing.priceUnit !== 'fixed' ? `/${listing.priceUnit.replace('per_', '')}` : ''}</span>
          </div>
          <Stars score={listing.seller?.reputation?.score} size={12} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text3)' }}>
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--accent2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#fff' }}>
            {listing.seller?.name?.charAt(0)}
          </div>
          {listing.seller?.name} · {listing.location || listing.campus}
        </div>
      </div>
    </div>
  );
}

// ── Create Listing ────────────────────────────────────────
export function CreateListingPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: 'Electronics', type: 'sell', price: '', priceUnit: 'fixed', condition: 'Good', location: '', tags: '' });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.price || !form.description) return toast.error('Fill all required fields');
    setLoading(true);
    try {
      const data = { ...form, price: parseFloat(form.price), tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [] };
      const res = await listingsAPI.create(data);
      toast.success('Listing created!');
      navigate(`/marketplace/${res.data.listing._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing');
    } finally { setLoading(false); }
  };

  return (
    <div className="page" style={{ maxWidth: 700 }}>
      <PageHeader title="New Listing" subtitle="List your item on campus marketplace" />
      <Card>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ gridColumn: '1/-1' }}>
              <Input label="Title *" placeholder="HP Envy 14 Laptop - i7, 16GB RAM" value={form.title} onChange={set('title')} required />
            </div>
            <Select label="Category" value={form.category} onChange={set('category')}>
              {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>)}
            </Select>
            <Select label="Listing Type" value={form.type} onChange={set('type')}>
              <option value="sell">🏷 For Sale</option>
              <option value="rent">🔄 For Rent</option>
            </Select>
            <Input label="Price (ALGO) *" type="number" step="0.01" min="0" placeholder="45.00" value={form.price} onChange={set('price')} required prefix="◎" />
            <Select label="Price Unit" value={form.priceUnit} onChange={set('priceUnit')}>
              <option value="fixed">Fixed Price</option>
              <option value="per_hour">Per Hour</option>
              <option value="per_day">Per Day</option>
            </Select>
            <Select label="Condition" value={form.condition} onChange={set('condition')}>
              {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Input label="Location" placeholder="Hostel C / Main Building" value={form.location} onChange={set('location')} />
          </div>
          <Textarea label="Description *" placeholder="Describe your item in detail..." value={form.description} onChange={set('description')} required style={{ minHeight: 120 }} />
          <Input label="Tags (comma separated)" placeholder="laptop, hp, gaming" value={form.tags} onChange={set('tags')} />

          {/* Escrow info */}
          <div style={{ padding: 14, background: 'rgba(0,229,255,0.04)', border: '1px solid rgba(0,229,255,0.15)', borderRadius: 8, fontSize: 12, color: 'var(--text2)' }}>
            🔐 All transactions are protected by <strong style={{ color: 'var(--accent)' }}>Algorand smart contract escrow</strong>. Platform fee: 1%
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <Button type="button" variant="ghost" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" loading={loading}>Create Listing</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

// ── Listing Detail ────────────────────────────────────────
export function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buyModal, setBuyModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [rentalPeriod, setRentalPeriod] = useState({ from: '', to: '' });

  useEffect(() => {
    listingsAPI.getOne(id)
      .then(r => setListing(r.data.listing))
      .catch(() => toast.error('Listing not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBuy = async () => {
    if (!user) return navigate('/login');
    setCreating(true);
    try {
      const payload = { listingId: id };
      if (listing.type === 'rent' && rentalPeriod.from && rentalPeriod.to) {
        payload.rentalPeriod = { from: rentalPeriod.from, to: rentalPeriod.to };
      }
      const res = await escrowAPI.create(payload);
      toast.success('Escrow created! Lock your funds to proceed.');
      navigate(`/escrow/${res.data.escrow._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create escrow');
    } finally { setCreating(false); setBuyModal(false); }
  };

  const handleSave = async () => {
    if (!user) return navigate('/login');
    try {
      await listingsAPI.save(id);
      toast.success('Saved!');
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this listing?')) return;
    try {
      await listingsAPI.delete(id);
      toast.success('Deleted');
      navigate('/marketplace');
    } catch { toast.error('Failed to delete'); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Spinner size={40} /></div>;
  if (!listing) return <div className="page"><p>Listing not found</p></div>;

  const isSeller = user?._id === listing.seller?._id;

  return (
    <div className="page">
      <button onClick={() => navigate('/marketplace')} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', marginBottom: 20, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
        ← Back to Marketplace
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24 }}>
        {/* Left */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Image */}
          <div style={{ height: 300, background: `linear-gradient(135deg, var(--surface), var(--surface2))`, borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, border: '1px solid var(--border)' }}>
            {CATEGORY_ICONS[listing.category]}
          </div>

          {/* Details */}
          <Card>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <Badge variant={listing.type === 'sell' ? 'green' : 'purple'}>{listing.type === 'sell' ? '🏷 FOR SALE' : '🔄 FOR RENT'}</Badge>
              <Badge variant="accent">ESCROW</Badge>
              {listing.condition && <Badge variant="default">{listing.condition}</Badge>}
            </div>
            <h1 style={{ fontSize: 24, fontFamily: 'var(--font-display)', fontWeight: 800, marginBottom: 12 }}>{listing.title}</h1>
            <p style={{ color: 'var(--text2)', lineHeight: 1.7, marginBottom: 20 }}>{listing.description}</p>

            {listing.tags?.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {listing.tags.map(t => <Badge key={t} variant="default" size="sm">#{t}</Badge>)}
              </div>
            )}
          </Card>

          {/* Seller */}
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 14 }}>About the Seller</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent2), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: '#fff' }}>
                {listing.seller?.name?.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: 15 }}>{listing.seller?.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <Stars score={listing.seller?.reputation?.score} />
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}>{listing.seller?.reputation?.score?.toFixed(1)} ({listing.seller?.reputation?.totalTransactions} deals)</span>
                </div>
                {listing.seller?.isVerified && <Badge variant="green" size="sm">✓ Verified</Badge>}
              </div>
            </div>
          </Card>
        </div>

        {/* Right - Buy panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card style={{ position: 'sticky', top: 24 }}>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 32, fontFamily: 'var(--font-mono)', fontWeight: 800, color: listing.type === 'sell' ? 'var(--accent)' : 'var(--accent2)' }}>
                {listing.price} ALGO
              </div>
              {listing.priceUnit !== 'fixed' && (
                <div style={{ fontSize: 13, color: 'var(--text3)' }}>per {listing.priceUnit.replace('per_', '')}</div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16, fontSize: 13 }}>
              {[['📍 Location', listing.location || listing.campus], ['🏛 Campus', listing.campus], ['👁 Views', listing.views || 0]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text3)' }}>
                  <span>{k}</span><span style={{ color: 'var(--text2)', fontFamily: 'var(--font-mono)' }}>{v}</span>
                </div>
              ))}
            </div>

            <div style={{ padding: 12, background: 'rgba(0,229,255,0.04)', borderRadius: 8, marginBottom: 16, fontSize: 12, color: 'var(--text2)' }}>
              🔐 Funds held in Algorand smart contract until delivery confirmed
            </div>

            {!isSeller && listing.status === 'active' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Button size="lg" onClick={() => setBuyModal(true)} style={{ width: '100%', justifyContent: 'center' }}>
                  {listing.type === 'sell' ? '🛒 Buy with Escrow' : '🔄 Request Rental'}
                </Button>
                <Button variant="ghost" size="md" onClick={handleSave} style={{ width: '100%', justifyContent: 'center' }}>
                  ♡ Save Listing
                </Button>
              </div>
            )}
            {isSeller && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Button variant="secondary" onClick={() => navigate(`/marketplace/edit/${id}`)} style={{ width: '100%', justifyContent: 'center' }}>Edit Listing</Button>
                <Button variant="danger" onClick={handleDelete} style={{ width: '100%', justifyContent: 'center' }}>Delete</Button>
              </div>
            )}
            {listing.status !== 'active' && <Badge variant="red" size="md">Not Available ({listing.status})</Badge>}
          </Card>
        </div>
      </div>

      {/* Buy Modal */}
      <Modal open={buyModal} onClose={() => setBuyModal(false)} title={listing.type === 'sell' ? '🛒 Confirm Purchase' : '🔄 Request Rental'}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ padding: 16, background: 'var(--bg2)', borderRadius: 8 }}>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>{listing.title}</div>
            <div style={{ fontSize: 24, color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontWeight: 800 }}>{listing.price} ALGO</div>
          </div>

          {listing.type === 'rent' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Input label="From" type="date" value={rentalPeriod.from} onChange={e => setRentalPeriod(p => ({ ...p, from: e.target.value }))} />
              <Input label="To" type="date" value={rentalPeriod.to} onChange={e => setRentalPeriod(p => ({ ...p, to: e.target.value }))} />
            </div>
          )}

          <div style={{ fontSize: 12, color: 'var(--text3)', lineHeight: 1.6 }}>
            By proceeding, funds will be locked in an Algorand smart contract escrow until you confirm receipt. Platform fee: 1%.
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="ghost" onClick={() => setBuyModal(false)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</Button>
            <Button onClick={handleBuy} loading={creating} style={{ flex: 1, justifyContent: 'center' }}>
              Create Escrow
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
