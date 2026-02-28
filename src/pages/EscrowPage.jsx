import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { escrowAPI } from '../services/api';
import { Button, Card, Badge, EscrowStateBadge, Modal, Input, Textarea, Tabs, Spinner, EmptyState, Stars, PageHeader } from '../components/ui';
import useAuthStore from '../store/authStore';
import { formatDistanceToNow, format } from 'date-fns';

// ── Escrow List ───────────────────────────────────────────
export function EscrowPage() {
  const [escrows, setEscrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('buyer');
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const load = async (r) => {
    setLoading(true);
    try {
      const res = await escrowAPI.getMy({ role: r });
      setEscrows(res.data.escrows || []);
    } catch { toast.error('Failed to load escrows'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(role); }, [role]);

  const handleRoleChange = (v) => { setRole(v); load(v); };

  return (
    <div className="page">
      <PageHeader title="My Escrow" subtitle="Track all your transactions" />

      <Tabs
        tabs={[{ label: 'As Buyer', value: 'buyer' }, { label: 'As Seller', value: 'seller' }]}
        active={role}
        onChange={handleRoleChange}
      />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={36} /></div>
      ) : escrows.length === 0 ? (
        <EmptyState icon="🔐" title="No escrows yet" description="Start trading on the marketplace" action={<Button onClick={() => navigate('/marketplace')}>Browse Market</Button>} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {escrows.map(e => (
            <Card key={e._id} hoverable onClick={() => navigate(`/escrow/${e._id}`)} style={{ cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>{e.listing?.title || 'Item'}</h3>
                    <EscrowStateBadge state={e.state} />
                  </div>
                  <div style={{ display: 'flex', gap: 20, fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>
                    <span>{role === 'buyer' ? `Seller: ${e.seller?.name}` : `Buyer: ${e.buyer?.name}`}</span>
                    <span>Created {formatDistanceToNow(new Date(e.createdAt), { addSuffix: true })}</span>
                    {e.escrowExpiresAt && e.state === 'LOCKED' && (
                      <span style={{ color: 'var(--orange)' }}>Expires {formatDistanceToNow(new Date(e.escrowExpiresAt), { addSuffix: true })}</span>
                    )}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 16 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: 18, color: 'var(--accent)' }}>{e.amount} ALGO</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>Platform fee: {e.platformFee?.toFixed(4)}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Escrow Detail ─────────────────────────────────────────
export function EscrowDetailPage() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [escrow, setEscrow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [disputeModal, setDisputeModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [rateModal, setRateModal] = useState(false);
  const [rating, setRating] = useState({ score: 5, comment: '' });

  const load = () => {
    setLoading(true);
    escrowAPI.getOne(id)
      .then(r => setEscrow(r.data.escrow))
      .catch(() => toast.error('Escrow not found'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const doAction = async (action, ...args) => {
    setActionLoading(true);
    try {
      await action(...args);
      toast.success('Action successful!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally { setActionLoading(false); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Spinner size={40} /></div>;
  if (!escrow) return <div className="page">Escrow not found</div>;

  const isBuyer = user?._id === escrow.buyer?._id;
  const isSeller = user?._id === escrow.seller?._id;
  const isAdmin = user?.role === 'admin';

  const canLock = isBuyer && escrow.state === 'PENDING';
  const canShip = isSeller && escrow.state === 'LOCKED';
  const canConfirm = isBuyer && escrow.state === 'IN_TRANSIT';
  const canDispute = (isBuyer || isSeller) && ['LOCKED', 'IN_TRANSIT'].includes(escrow.state);
  const canCancel = (isBuyer || isSeller) && ['PENDING', 'LOCKED'].includes(escrow.state);
  const canRate = ['DELIVERED', 'RESOLVED'].includes(escrow.state);
  const canResolve = isAdmin && escrow.state === 'DISPUTED';

  const stateSteps = ['PENDING', 'LOCKED', 'IN_TRANSIT', 'DELIVERED'];
  const currentStep = stateSteps.indexOf(escrow.state);

  return (
    <div className="page">
      <button onClick={() => navigate('/escrow')} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', marginBottom: 20, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
        ← Back to Escrows
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        {/* Left */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Header */}
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 6 }}>{escrow.listing?.title || 'Transaction'}</h2>
                <EscrowStateBadge state={escrow.state} />
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 800, color: 'var(--accent)' }}>{escrow.amount} ALGO</div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>You receive: {isSeller ? escrow.sellerReceives?.toFixed(4) : '—'} ALGO</div>
              </div>
            </div>

            {/* Progress bar */}
            {!['DISPUTED', 'CANCELLED', 'TIMEOUT_REFUND', 'RESOLVED'].includes(escrow.state) && (
              <div style={{ marginTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  {stateSteps.map((s, i) => (
                    <div key={s} style={{ textAlign: 'center', flex: 1 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%', margin: '0 auto 4px',
                        background: i <= currentStep ? 'var(--accent)' : 'var(--bg2)',
                        border: `2px solid ${i <= currentStep ? 'var(--accent)' : 'var(--border)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 11, fontWeight: 700, color: i <= currentStep ? '#000' : 'var(--text3)',
                        transition: 'all 0.3s',
                      }}>{i + 1}</div>
                      <div style={{ fontSize: 10, color: i <= currentStep ? 'var(--accent)' : 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{s}</div>
                    </div>
                  ))}
                </div>
                <div style={{ height: 3, background: 'var(--bg2)', borderRadius: 2, marginTop: 4 }}>
                  <div style={{ height: '100%', background: 'var(--accent)', borderRadius: 2, width: `${Math.max(0, (currentStep / (stateSteps.length - 1)) * 100)}%`, transition: 'width 0.5s ease', boxShadow: '0 0 8px rgba(0,229,255,0.5)' }} />
                </div>
              </div>
            )}
          </Card>

          {/* Parties */}
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 14 }}>Transaction Parties</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[{ label: 'Buyer', data: escrow.buyer, role: 'buyer' }, { label: 'Seller', data: escrow.seller, role: 'seller' }].map(p => (
                <div key={p.role} style={{ padding: 14, background: 'var(--bg2)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: 8 }}>{p.label}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#fff', fontWeight: 700 }}>{p.data?.name?.charAt(0)}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{p.data?.name} {(p.role === 'buyer' && isBuyer) || (p.role === 'seller' && isSeller) ? '(you)' : ''}</div>
                      <Stars score={p.data?.reputation?.score} size={11} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* State history */}
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 14 }}>Transaction History</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {(escrow.stateHistory || []).map((h, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, paddingBottom: 16, position: 'relative' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: 3, boxShadow: '0 0 6px rgba(0,229,255,0.5)' }} />
                    {i < escrow.stateHistory.length - 1 && <div style={{ width: 2, flex: 1, background: 'var(--border)', marginTop: 4 }} />}
                  </div>
                  <div>
                    <EscrowStateBadge state={h.state} />
                    {h.note && <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{h.note}</div>}
                    <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
                      {format(new Date(h.changedAt), 'MMM d, HH:mm')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* On-chain info */}
          {(escrow.lockTxId || escrow.releaseTxId || escrow.refundTxId) && (
            <Card>
              <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 14 }}>🔗 On-Chain Data</h3>
              {[['Lock TX', escrow.lockTxId], ['Release TX', escrow.releaseTxId], ['Refund TX', escrow.refundTxId]].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 2 }}>{k}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', wordBreak: 'break-all' }}>{v}</div>
                </div>
              ))}
            </Card>
          )}
        </div>

        {/* Right - Actions */}
        <div>
          <Card style={{ position: 'sticky', top: 24 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 16 }}>Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {canLock && (
                <div>
                  <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 10 }}>Lock your ALGO in escrow to confirm the purchase. The seller will be notified to ship.</p>
                  <Button loading={actionLoading} onClick={() => doAction(escrowAPI.lock, id, {})} style={{ width: '100%', justifyContent: 'center' }}>
                    🔐 Lock Funds in Escrow
                  </Button>
                </div>
              )}
              {canShip && (
                <div>
                  <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 10 }}>Confirm you've shipped the item.</p>
                  <Button loading={actionLoading} onClick={() => doAction(escrowAPI.ship, id)} style={{ width: '100%', justifyContent: 'center' }}>
                    📦 Mark as Shipped
                  </Button>
                </div>
              )}
              {canConfirm && (
                <div>
                  <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 10 }}>Received the item? Release funds to seller.</p>
                  <Button loading={actionLoading} onClick={() => doAction(escrowAPI.confirmDelivery, id)} style={{ width: '100%', justifyContent: 'center' }}>
                    ✅ Confirm Delivery
                  </Button>
                </div>
              )}
              {canDispute && (
                <Button variant="danger" onClick={() => setDisputeModal(true)} style={{ width: '100%', justifyContent: 'center' }}>
                  ⚠️ Raise Dispute
                </Button>
              )}
              {canCancel && (
                <Button variant="ghost" loading={actionLoading} onClick={() => doAction(escrowAPI.cancel, id)} style={{ width: '100%', justifyContent: 'center' }}>
                  ✕ Cancel Escrow
                </Button>
              )}
              {canRate && (
                <Button variant="success" onClick={() => setRateModal(true)} style={{ width: '100%', justifyContent: 'center' }}>
                  ★ Rate Transaction
                </Button>
              )}
              {canResolve && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <p style={{ fontSize: 12, color: 'var(--red)' }}>Dispute: {escrow.disputeReason}</p>
                  <Button loading={actionLoading} onClick={() => doAction(escrowAPI.resolve, id, { resolution: 'Resolved in buyer favour', favourBuyer: true })} style={{ width: '100%', justifyContent: 'center' }}>
                    ↩ Refund Buyer
                  </Button>
                  <Button variant="secondary" loading={actionLoading} onClick={() => doAction(escrowAPI.resolve, id, { resolution: 'Resolved in seller favour', favourBuyer: false })} style={{ width: '100%', justifyContent: 'center' }}>
                    → Release to Seller
                  </Button>
                </div>
              )}

              {['DELIVERED', 'RESOLVED', 'CANCELLED', 'TIMEOUT_REFUND'].includes(escrow.state) && !canRate && (
                <div style={{ textAlign: 'center', color: 'var(--text3)', fontSize: 13, padding: '20px 0' }}>
                  This transaction is {escrow.state.toLowerCase().replace('_', ' ')}
                </div>
              )}
            </div>

            {/* Financials */}
            <div style={{ marginTop: 20, padding: 14, background: 'var(--bg2)', borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)', marginBottom: 10, textTransform: 'uppercase' }}>Breakdown</div>
              {[['Amount', `${escrow.amount} ALGO`], ['Platform Fee (1%)', `${escrow.platformFee?.toFixed(4)} ALGO`], ['Seller Receives', `${escrow.sellerReceives?.toFixed(4)} ALGO`]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: 'var(--text3)' }}>{k}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text2)' }}>{v}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Dispute Modal */}
      <Modal open={disputeModal} onClose={() => setDisputeModal(false)} title="⚠️ Raise Dispute">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: 13, color: 'var(--text2)' }}>Describe your issue. An admin will review and resolve the dispute.</p>
          <Textarea label="Reason for Dispute" placeholder="Item not received, item damaged, wrong item..." value={disputeReason} onChange={e => setDisputeReason(e.target.value)} />
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="ghost" onClick={() => setDisputeModal(false)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</Button>
            <Button variant="danger" loading={actionLoading}
              onClick={async () => { await doAction(escrowAPI.dispute, id, { reason: disputeReason }); setDisputeModal(false); }}
              style={{ flex: 1, justifyContent: 'center' }}>Submit Dispute</Button>
          </div>
        </div>
      </Modal>

      {/* Rate Modal */}
      <Modal open={rateModal} onClose={() => setRateModal(false)} title="★ Rate Transaction">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} onClick={() => setRating(p => ({ ...p, score: n }))} style={{ fontSize: 28, background: 'none', border: 'none', cursor: 'pointer', color: n <= rating.score ? 'var(--accent3)' : 'var(--text3)', transition: 'transform 0.1s' }}>★</button>
            ))}
          </div>
          <Textarea label="Comment (optional)" placeholder="Great seller, fast delivery..." value={rating.comment} onChange={e => setRating(p => ({ ...p, comment: e.target.value }))} />
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="ghost" onClick={() => setRateModal(false)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</Button>
            <Button variant="success" loading={actionLoading}
              onClick={async () => { await doAction(escrowAPI.rate, id, rating); setRateModal(false); }}
              style={{ flex: 1, justifyContent: 'center' }}>Submit Rating</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
