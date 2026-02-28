import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { tasksAPI } from '../services/api';
import { Button, Badge, Card, Input, Select, Textarea, Modal, Spinner, EmptyState, PageHeader, TaskStatusBadge, Stars, Tabs } from '../components/ui';
import useAuthStore from '../store/authStore';
import { formatDistanceToNow } from 'date-fns';

const CATEGORIES = ['Printout', 'Food Pickup', 'Submission', 'Delivery', 'Other'];
const CAT_ICONS = { Printout: '🖨', 'Food Pickup': '🍔', Submission: '📝', Delivery: '📦', Other: '⚡' };

// ── Task List ─────────────────────────────────────────────
export function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: 'OPEN', category: '', isUrgent: '' });
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const res = await tasksAPI.getAll({ ...params, limit: 20 });
      setTasks(res.data.tasks || []);
    } catch { toast.error('Failed to load tasks'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const setFilter = (k) => (v) => setFilters(p => ({ ...p, [k]: v }));

  return (
    <div className="page">
      <PageHeader
        title="e-Rand Tasks"
        subtitle="Quick campus errands, earn ALGO"
        actions={user && <Button onClick={() => navigate('/tasks/new')}>+ Post Task</Button>}
      />

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <Tabs
          tabs={[
            { label: '🟢 Open', value: 'OPEN' },
            { label: '⚡ Active', value: 'IN_PROGRESS' },
            { label: '✅ Done', value: 'COMPLETED' },
            { label: 'All', value: '' },
          ]}
          active={filters.status}
          onChange={setFilter('status')}
        />
        <Select value={filters.category} onChange={e => setFilter('category')(e.target.value)} style={{ minWidth: 140 }}>
          <option value="">All Types</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>)}
        </Select>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text2)', cursor: 'pointer' }}>
          <input type="checkbox" checked={filters.isUrgent === 'true'} onChange={e => setFilter('isUrgent')(e.target.checked ? 'true' : '')} />
          Urgent only
        </label>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={36} /></div>
      ) : tasks.length === 0 ? (
        <EmptyState icon="⚡" title="No tasks found" description="Be the first to post a task!" action={user && <Button onClick={() => navigate('/tasks/new')}>Post Task</Button>} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 14 }}>
          {tasks.map(t => <TaskCard key={t._id} task={t} onClick={() => navigate(`/tasks/${t._id}`)} />)}
        </div>
      )}
    </div>
  );
}

function TaskCard({ task, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        background: 'var(--surface)', border: `1px solid ${hovered ? 'rgba(0,229,255,0.3)' : task.isUrgent ? 'rgba(239,68,68,0.2)' : 'var(--border)'}`,
        borderRadius: 'var(--radius)', padding: '16px', cursor: 'pointer',
        transition: 'all 0.2s', transform: hovered ? 'translateY(-2px)' : 'none',
        boxShadow: hovered ? '0 8px 24px rgba(0,0,0,0.3)' : 'none',
      }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 20 }}>{CAT_ICONS[task.category] || '⚡'}</span>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, lineHeight: 1.3 }}>{task.title}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{task.campus}</div>
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--accent3)', fontSize: 16 }}>{task.reward} ALGO</div>
          {task.isUrgent && <Badge variant="red" size="sm">URGENT</Badge>}
        </div>
      </div>

      <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ color: 'var(--text3)' }}>📍</span>
        {task.pickupLocation} <span style={{ color: 'var(--text3)' }}>→</span> {task.dropLocation}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <TaskStatusBadge status={task.status} />
        <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>
          {task.poster?.name} · {formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}
        </div>
      </div>
    </div>
  );
}

// ── Create Task ───────────────────────────────────────────
export function CreateTaskPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: 'Other', reward: '', pickupLocation: '', dropLocation: '', isUrgent: false, deadline: '' });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await tasksAPI.create({ ...form, reward: parseFloat(form.reward) });
      toast.success('Task posted!');
      navigate(`/tasks/${res.data.task._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally { setLoading(false); }
  };

  return (
    <div className="page" style={{ maxWidth: 660 }}>
      <PageHeader title="Post a Task" subtitle="Get it done, pay in ALGO" />
      <Card>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Input label="Task Title *" placeholder="Print 30 pages from CSE dept" value={form.title} onChange={set('title')} required />
          <Textarea label="Description" placeholder="Describe the task in detail..." value={form.description} onChange={set('description')} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Select label="Category" value={form.category} onChange={set('category')}>
              {CATEGORIES.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>)}
            </Select>
            <Input label="Reward (ALGO) *" type="number" step="0.01" min="0" placeholder="0.80" value={form.reward} onChange={set('reward')} required prefix="◎" />
            <Input label="Pickup Location *" placeholder="Main Building" value={form.pickupLocation} onChange={set('pickupLocation')} required />
            <Input label="Drop Location *" placeholder="Hostel C" value={form.dropLocation} onChange={set('dropLocation')} required />
            <Input label="Deadline (optional)" type="datetime-local" value={form.deadline} onChange={set('deadline')} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 22 }}>
              <input type="checkbox" id="urgent" checked={form.isUrgent} onChange={set('isUrgent')} style={{ width: 16, height: 16, cursor: 'pointer' }} />
              <label htmlFor="urgent" style={{ fontSize: 13, color: 'var(--red)', cursor: 'pointer', fontWeight: 600 }}>Mark as URGENT</label>
            </div>
          </div>
          <div style={{ padding: 12, background: 'rgba(245,158,11,0.04)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 8, fontSize: 12, color: 'var(--text2)' }}>
            ⚡ Reward is locked in escrow and released when you mark the task complete
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <Button type="button" variant="ghost" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" loading={loading}>Post Task</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

// ── Task Detail ───────────────────────────────────────────
export function TaskDetailPage() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [rateModal, setRateModal] = useState(false);
  const [rating, setRating] = useState({ score: 5, comment: '', ratingFor: 'runner' });

  const load = () => {
    tasksAPI.getOne(id)
      .then(r => setTask(r.data.task))
      .catch(() => toast.error('Task not found'))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [id]);

  const doAction = async (fn, ...args) => {
    setActionLoading(true);
    try { await fn(...args); toast.success('Done!'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionLoading(false); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Spinner size={40} /></div>;
  if (!task) return <div className="page">Task not found</div>;

  const isPoster = user?._id === task.poster?._id;
  const isRunner = user?._id === task.runner?._id;
  const hasApplied = task.applicants?.some(a => a._id === user?._id || a === user?._id);

  return (
    <div className="page">
      <button onClick={() => navigate('/tasks')} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', marginBottom: 20, fontSize: 13 }}>← Back to Tasks</button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <TaskStatusBadge status={task.status} />
                <Badge variant={task.category === 'Printout' ? 'accent' : 'purple'} size="sm">{CAT_ICONS[task.category]} {task.category}</Badge>
                {task.isUrgent && <Badge variant="red">URGENT</Badge>}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--accent3)', fontSize: 22 }}>{task.reward} ALGO</div>
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, marginBottom: 12 }}>{task.title}</h1>
            {task.description && <p style={{ color: 'var(--text2)', lineHeight: 1.7 }}>{task.description}</p>}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 20 }}>
              {[['📍 Pickup', task.pickupLocation], ['📦 Drop', task.dropLocation], ['🏛 Campus', task.campus], ['⏰ Posted', formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })]].map(([k, v]) => (
                <div key={k} style={{ padding: 10, background: 'var(--bg2)', borderRadius: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 2 }}>{k}</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{v}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Poster */}
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 14 }}>Posted By</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--accent2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, color: '#fff', fontWeight: 700 }}>{task.poster?.name?.charAt(0)}</div>
              <div>
                <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)' }}>{task.poster?.name}</div>
                <Stars score={task.poster?.reputation?.score} />
              </div>
            </div>
          </Card>

          {/* Applicants (poster only) */}
          {isPoster && task.applicants?.length > 0 && task.status === 'OPEN' && (
            <Card>
              <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 14 }}>👥 Applicants ({task.applicants.length})</h3>
              {task.applicants.map(a => (
                <div key={a._id || a} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: '#000', fontWeight: 700 }}>{a.name?.charAt(0) || '?'}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{a.name || 'Applicant'}</div>
                      {a.reputation && <Stars score={a.reputation.score} size={11} />}
                    </div>
                  </div>
                  <Button size="sm" loading={actionLoading} onClick={() => doAction(tasksAPI.accept, id, a._id)}>Accept</Button>
                </div>
              ))}
            </Card>
          )}
        </div>

        {/* Actions */}
        <Card style={{ position: 'sticky', top: 24, alignSelf: 'start' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 16 }}>Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {task.status === 'OPEN' && !isPoster && !hasApplied && (
              <Button loading={actionLoading} onClick={() => doAction(tasksAPI.apply, id)} style={{ width: '100%', justifyContent: 'center' }}>
                ✋ Apply as Runner
              </Button>
            )}
            {task.status === 'OPEN' && !isPoster && hasApplied && (
              <div style={{ textAlign: 'center', color: 'var(--green)', fontSize: 13 }}>✅ Applied! Waiting for poster to accept.</div>
            )}
            {isRunner && task.status === 'ACCEPTED' && (
              <Button loading={actionLoading} onClick={() => doAction(tasksAPI.start, id)} style={{ width: '100%', justifyContent: 'center' }}>
                🏃 Start Task
              </Button>
            )}
            {isPoster && task.status === 'IN_PROGRESS' && (
              <Button loading={actionLoading} onClick={() => doAction(tasksAPI.complete, id)} style={{ width: '100%', justifyContent: 'center' }}>
                ✅ Mark Complete & Release Payment
              </Button>
            )}
            {task.status === 'COMPLETED' && (isPoster || isRunner) && (
              <Button variant="success" onClick={() => setRateModal(true)} style={{ width: '100%', justifyContent: 'center' }}>★ Rate</Button>
            )}
            {['OPEN', 'ACCEPTED'].includes(task.status) && isPoster && (
              <Button variant="danger" loading={actionLoading} onClick={() => doAction(tasksAPI.cancel, id)} style={{ width: '100%', justifyContent: 'center' }}>Cancel Task</Button>
            )}
            {task.runner && (
              <div style={{ padding: 12, background: 'var(--bg2)', borderRadius: 8, marginTop: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6, fontFamily: 'var(--font-mono)' }}>ASSIGNED RUNNER</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#fff', fontWeight: 700 }}>{task.runner?.name?.charAt(0)}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{task.runner?.name}</div>
                    {task.runner?.reputation && <Stars score={task.runner.reputation.score} size={10} />}
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Rate Modal */}
      <Modal open={rateModal} onClose={() => setRateModal(false)} title="★ Rate this Task">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {isPoster && <Select label="Rating For" value={rating.ratingFor} onChange={e => setRating(p => ({ ...p, ratingFor: e.target.value }))}>
            <option value="runner">Runner</option>
          </Select>}
          {isRunner && <Select label="Rating For" value={rating.ratingFor} onChange={e => setRating(p => ({ ...p, ratingFor: e.target.value }))}>
            <option value="poster">Task Poster</option>
          </Select>}
          <div style={{ display: 'flex', gap: 8 }}>
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} onClick={() => setRating(p => ({ ...p, score: n }))} style={{ fontSize: 28, background: 'none', border: 'none', cursor: 'pointer', color: n <= rating.score ? 'var(--accent3)' : 'var(--text3)' }}>★</button>
            ))}
          </div>
          <Textarea label="Comment" value={rating.comment} onChange={e => setRating(p => ({ ...p, comment: e.target.value }))} />
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="ghost" onClick={() => setRateModal(false)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</Button>
            <Button variant="success" loading={actionLoading}
              onClick={async () => { await doAction(tasksAPI.rate, id, rating); setRateModal(false); }}
              style={{ flex: 1, justifyContent: 'center' }}>Submit</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
