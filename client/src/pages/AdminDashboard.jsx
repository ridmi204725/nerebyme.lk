import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaChartPie, FaUsers, FaComments, FaUserClock, FaPlus, FaEdit, FaTrash, FaCheck, FaTimes, FaEye, FaSearch,
  FaBars, FaSignOutAlt, FaHome, FaTools, FaCoins, FaInbox, FaBug
} from 'react-icons/fa';
import { API_BASE_URL } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_CONFIG, CATEGORY_ORDER, categoryFromItem, detailPathFor, pick } from '../utils/categoryConfig';
import { mediaUrl, getItemImage } from '../utils/media';
import SafeImage from '../components/SafeImage';

const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' });
const api = async (path, options = {}) => {
  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers: { ...authHeaders(), ...(options.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
};

const Badge = ({ ok, pending }) => (
  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${ok ? 'bg-emerald-500/15 text-emerald-300' : pending ? 'bg-amber-500/15 text-amber-300' : 'bg-rose-500/15 text-rose-300'}`}>
    {ok ? 'Approved' : pending ? 'Pending' : 'Rejected'}
  </span>
);

const NAV = [
  { group: 'Overview', items: [{ id: 'overview', label: 'Dashboard', icon: <FaChartPie /> }] },
  { group: 'Content', items: CATEGORY_ORDER.map((id) => ({ id, label: pick(CATEGORY_CONFIG[id].title), icon: <span>{CATEGORY_CONFIG[id].emoji}</span> })) },
  { group: 'Moderation', items: [{ id: 'pending', label: 'Pending approvals', icon: <FaInbox /> }, { id: 'reviews', label: 'Reviews & comments', icon: <FaComments /> }, { id: 'feedback', label: 'Feedback & bugs', icon: <FaBug /> }] },
  { group: 'People', items: [{ id: 'users', label: 'Users & points', icon: <FaUsers /> }, { id: 'sellers', label: 'Seller requests', icon: <FaUserClock /> }] }
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth() || {};
  const [view, setView] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [fbCounts, setFbCounts] = useState({});
  const [fbTopic, setFbTopic] = useState('all');
  const [fbStatus, setFbStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sub, setSub] = useState('');
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(1);
  const PAGE = 15;

  const notify = (text, type = 'ok') => { setToast({ text, type }); setTimeout(() => setToast(null), 3500); };
  const fail = (e) => {
    if (/token|unauthor|expired|forbidden/i.test(e.message)) { if (logout) logout(); localStorage.removeItem('token'); navigate('/login'); return; }
    notify(e.message, 'err');
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [it, us] = await Promise.all([api('/api/admin/items?category=All'), api('/api/admin/users')]);
      setItems(it.data || []); setUsers(us.data || []);
    } catch (e) { fail(e); }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (view === 'reviews') api('/api/admin/reviews').then((d) => setReviews(d.data || [])).catch(fail);
    if (view === 'feedback') api('/api/admin/feedback').then((d) => { setFeedback(d.data || []); setFbCounts(d.counts || {}); }).catch(fail);
    if (view === 'sellers') api('/api/admin/pending-sellers').then((d) => setSellers(d.data || [])).catch(fail);
    setSearch(''); setStatus('all'); setSub(''); setSelected([]); setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const byCategory = useMemo(() => {
    const map = {};
    CATEGORY_ORDER.forEach((id) => { map[id] = []; });
    items.forEach((it) => { const c = categoryFromItem(it); if (c) map[c.id].push(it); });
    return map;
  }, [items]);

  const statusOf = (it) => (it.isApproved ? 'approved' : (it.status === 'rejected' ? 'rejected' : 'pending'));

  const visible = useMemo(() => {
    let list = view === 'pending' ? items.filter((i) => statusOf(i) === 'pending') : (byCategory[view] || []);
    const cfg = CATEGORY_CONFIG[view];
    if (cfg?.tabField && sub) {
      const defaultTab = cfg.tabs[0].id;
      list = list.filter((i) => (i[cfg.tabField] || defaultTab) === sub);
    }
    if (status !== 'all' && view !== 'pending') list = list.filter((i) => statusOf(i) === status);
    const q = search.trim().toLowerCase();
    if (q) list = list.filter((i) => `${i.name} ${i.location} ${i.district} ${i.subCategory} ${i.contact}`.toLowerCase().includes(q));
    return list;
  }, [items, byCategory, view, sub, status, search]);

  const pageItems = visible.slice((page - 1) * PAGE, page * PAGE);
  const pages = Math.max(1, Math.ceil(visible.length / PAGE));

  const setApproval = async (it, approved) => {
    try {
      await api(`/api/admin/items/${it._id}`, { method: 'PUT', body: JSON.stringify({ isApproved: approved, status: approved ? 'approved' : 'rejected' }) });
      setItems((prev) => prev.map((x) => (x._id === it._id ? { ...x, isApproved: approved, status: approved ? 'approved' : 'rejected' } : x)));
      notify(approved ? 'Approved' : 'Rejected');
    } catch (e) { fail(e); }
  };
  const remove = async (it) => {
    if (!window.confirm(`Delete "${it.name}"? This cannot be undone.`)) return;
    try { await api(`/api/admin/items/${it._id}`, { method: 'DELETE' }); setItems((p) => p.filter((x) => x._id !== it._id)); notify('Deleted'); } catch (e) { fail(e); }
  };
  const bulk = async (kind) => {
    if (!selected.length) return;
    if (kind === 'delete' && !window.confirm(`Delete ${selected.length} items?`)) return;
    try {
      await api(kind === 'approve' ? '/api/admin/items/bulk-approve' : '/api/admin/items/bulk-delete', { method: kind === 'approve' ? 'PUT' : 'POST', body: JSON.stringify({ ids: selected }) });
      notify(kind === 'approve' ? 'Approved selected items' : 'Deleted selected items'); setSelected([]); load();
    } catch (e) { fail(e); }
  };

  const stats = useMemo(() => {
    const total = items.length; const approved = items.filter((i) => i.isApproved).length;
    return { total, approved, pending: items.filter((i) => statusOf(i) === 'pending').length, users: users.length };
  }, [items, users]);

  const editPoints = async (u) => {
    const v = window.prompt(`Points for ${u.fullName}:`, String(u.points || 0));
    if (v === null || Number.isNaN(Number(v))) return;
    try { await api(`/api/admin/users/${u._id}`, { method: 'PUT', body: JSON.stringify({ points: Math.max(0, Number(v)) }) }); setUsers((p) => p.map((x) => (x._id === u._id ? { ...x, points: Math.max(0, Number(v)) } : x))); notify('Points updated'); } catch (e) { fail(e); }
  };
  const changeRole = async (u, role) => {
    try { await api(`/api/admin/users/${u._id}`, { method: 'PUT', body: JSON.stringify({ role }) }); setUsers((p) => p.map((x) => (x._id === u._id ? { ...x, role } : x))); notify('Role updated'); } catch (e) { fail(e); }
  };
  const reviewEdit = async (entry) => {
    const r = entry.review || {};
    const comment = window.prompt('Comment:', r.comment || r.review || ''); if (comment === null) return;
    const rating = window.prompt('Rating (1-5):', String(r.rating || 5)); if (rating === null) return;
    try {
      const d = await api(`/api/admin/items/${entry.itemId}/reviews/${r._id}`, { method: 'PUT', body: JSON.stringify({ name: r.name || r.userName, comment, rating: Number(rating) }) });
      setReviews((p) => p.map((x) => (x.itemId === entry.itemId && String(x.review?._id) === String(r._id) ? { ...x, review: d.data } : x))); notify('Review updated');
    } catch (e) { fail(e); }
  };
  const reviewDelete = async (entry) => {
    if (!window.confirm('Delete this review?')) return;
    try { await api(`/api/admin/items/${entry.itemId}/reviews/${entry.review._id}`, { method: 'DELETE' }); setReviews((p) => p.filter((x) => !(x.itemId === entry.itemId && String(x.review?._id) === String(entry.review._id)))); notify('Review deleted'); } catch (e) { fail(e); }
  };
  const sellerDecision = async (id, st) => {
    try { await api(`/api/admin/approve-seller/${id}`, { method: 'PUT', body: JSON.stringify({ status: st }) }); setSellers((p) => p.filter((s) => s._id !== id)); notify(`Seller request ${st}`); } catch (e) { fail(e); }
  };

  const cfg = CATEGORY_CONFIG[view];
  const isListView = Boolean(cfg) || view === 'pending';
  const inputCls = 'bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-sky-500';
  const card = 'bg-[#1a2332] border border-[#2a3548] rounded-2xl';

  return (
    <div className="min-h-screen bg-[#0f1623] text-slate-200 flex">
      {toast && <div className={`fixed top-4 right-4 z-[100] px-4 py-3 rounded-xl text-sm font-bold shadow-xl ${toast.type === 'err' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'}`}>{toast.text}</div>}

      {/* Sidebar */}
      <aside className={`${menuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:sticky top-0 z-40 h-screen w-64 shrink-0 bg-[#111a29] border-r border-slate-800 overflow-y-auto transition-transform`}>
        <div className="p-5 border-b border-slate-800"><h1 className="text-lg font-black text-white">NearbyMe Admin</h1><p className="text-[11px] text-slate-500">Control panel</p></div>
        <nav className="p-3 space-y-5">
          {NAV.map((g) => (
            <div key={g.group}>
              <p className="px-3 mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">{g.group}</p>
              {g.items.map((n) => {
                const count = CATEGORY_CONFIG[n.id] ? (byCategory[n.id] || []).length : n.id === 'pending' ? stats.pending : null;
                return (
                  <button key={n.id} onClick={() => { setView(n.id); setMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-left ${view === n.id ? 'bg-sky-500/15 text-sky-300' : 'text-slate-300 hover:bg-slate-800/60'}`}>
                    <span className="w-5 text-center">{n.icon}</span><span className="flex-1">{n.label}</span>
                    {count !== null && <span className={`text-[10px] px-1.5 rounded-full ${n.id === 'pending' && count ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'}`}>{count}</span>}
                  </button>
                );
              })}
            </div>
          ))}
          <div>
            <p className="px-3 mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">Tools</p>
            <button onClick={() => navigate('/admin/content')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:bg-slate-800/60"><FaTools className="w-5" /> Content manager</button>
            <button onClick={() => navigate('/home')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:bg-slate-800/60"><FaHome className="w-5" /> View website</button>
            <button onClick={() => { if (logout) logout(); localStorage.removeItem('token'); navigate('/login'); }} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-rose-300 hover:bg-rose-500/10"><FaSignOutAlt className="w-5" /> Log out</button>
          </div>
        </nav>
      </aside>

      <main className="flex-1 min-w-0 p-4 md:p-8">
        <div className="md:hidden mb-4"><button onClick={() => setMenuOpen(!menuOpen)} className="px-3 py-2 rounded-xl bg-slate-800"><FaBars /></button></div>

        {loading && view === 'overview' && <p className="text-slate-400">Loading…</p>}

        {view === 'overview' && !loading && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-white">Dashboard</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[['Total places', stats.total, 'text-sky-300'], ['Approved', stats.approved, 'text-emerald-300'], ['Waiting approval', stats.pending, 'text-amber-300'], ['Users', stats.users, 'text-fuchsia-300']].map(([l, v, c]) => (
                <div key={l} className={`${card} p-5`}><p className="text-xs text-slate-400">{l}</p><p className={`text-3xl font-black ${c}`}>{v}</p></div>
              ))}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
              {CATEGORY_ORDER.map((id) => {
                const list = byCategory[id] || []; const pend = list.filter((i) => statusOf(i) === 'pending').length;
                return (
                  <button key={id} onClick={() => setView(id)} className={`${card} p-4 text-left hover:border-sky-500/50 transition`}>
                    <div className="text-2xl">{CATEGORY_CONFIG[id].emoji}</div>
                    <p className="font-bold text-white mt-1">{pick(CATEGORY_CONFIG[id].title)}</p>
                    <p className="text-xs text-slate-400">{list.length} total · <span className="text-amber-300">{pend} pending</span></p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {isListView && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-black text-white">{view === 'pending' ? 'Pending approvals' : `${cfg.emoji} ${pick(cfg.title)}`}</h2>
              {cfg && <button onClick={() => navigate(`/admin/item/new?category=${view}`)} className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold flex items-center gap-2"><FaPlus /> Add new</button>}
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <div className="relative"><FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs" /><input className={`${inputCls} pl-8`} placeholder="Search name, city, contact…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div>
              {view !== 'pending' && (
                <select className={inputCls} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
                  <option value="all">All statuses</option><option value="approved">Approved</option><option value="pending">Pending</option><option value="rejected">Rejected</option>
                </select>
              )}
              {cfg?.tabs && (
                <select className={inputCls} value={sub} onChange={(e) => { setSub(e.target.value); setPage(1); }}>
                  <option value="">All {cfg.tabField === 'movieType' ? 'types' : 'kinds'}</option>
                  {cfg.tabs.map((t) => <option key={t.id} value={t.id}>{pick(t.label)}</option>)}
                </select>
              )}
              {selected.length > 0 && (
                <>
                  <button onClick={() => bulk('approve')} className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Approve {selected.length}</button>
                  <button onClick={() => bulk('delete')} className="px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">Delete {selected.length}</button>
                </>
              )}
            </div>

            <div className={`${card} overflow-x-auto`}>
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 uppercase">
                  <tr>
                    <th className="p-3 w-8"><input type="checkbox" style={{ width: 'auto', padding: 0 }} checked={pageItems.length > 0 && pageItems.every((i) => selected.includes(i._id))} onChange={(e) => setSelected(e.target.checked ? [...new Set([...selected, ...pageItems.map((i) => i._id)])] : selected.filter((id) => !pageItems.some((i) => i._id === id)))} /></th>
                    <th className="p-3">Place</th><th className="p-3">Sub category</th><th className="p-3">Location</th><th className="p-3">Contact</th><th className="p-3">Added by</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {pageItems.map((it) => {
                    const st = statusOf(it);
                    return (
                      <tr key={it._id} className="hover:bg-slate-800/40">
                        <td className="p-3"><input type="checkbox" style={{ width: 'auto', padding: 0 }} checked={selected.includes(it._id)} onChange={() => setSelected((s) => (s.includes(it._id) ? s.filter((x) => x !== it._id) : [...s, it._id]))} /></td>
                        <td className="p-3"><div className="flex items-center gap-3">
                          <div className="w-12 h-10 rounded-lg overflow-hidden bg-slate-800 shrink-0">{getItemImage(it) && <SafeImage src={mediaUrl(getItemImage(it))} alt="" className="w-full h-full object-cover" />}</div>
                          <div className="min-w-0"><p className="font-bold text-white truncate max-w-[14rem]">{it.name}</p><p className="text-[10px] text-slate-500">{(it.reviews || []).length} reviews</p></div>
                        </div></td>
                        <td className="p-3 text-slate-300">{it.subCategory || '-'}</td>
                        <td className="p-3 text-slate-300">{it.location}{it.district ? `, ${it.district}` : ''}</td>
                        <td className="p-3 text-slate-300">{it.contact}</td>
                        <td className="p-3 text-slate-400">{it.createdBy?.fullName || '—'}</td>
                        <td className="p-3"><Badge ok={st === 'approved'} pending={st === 'pending'} /></td>
                        <td className="p-3"><div className="flex justify-end gap-1.5">
                          {st !== 'approved' && <button title="Approve" onClick={() => setApproval(it, true)} className="p-2 rounded-lg bg-emerald-500/15 text-emerald-300"><FaCheck /></button>}
                          {st === 'approved' && <button title="Reject / hide" onClick={() => setApproval(it, false)} className="p-2 rounded-lg bg-amber-500/15 text-amber-300"><FaTimes /></button>}
                          <button title="View page" onClick={() => window.open(detailPathFor(it), '_blank')} className="p-2 rounded-lg bg-slate-700/50 text-slate-200"><FaEye /></button>
                          <button title="Edit all details" onClick={() => navigate(`/admin/item/${it._id}`)} className="p-2 rounded-lg bg-sky-500/15 text-sky-300"><FaEdit /></button>
                          <button title="Delete" onClick={() => remove(it)} className="p-2 rounded-lg bg-rose-500/15 text-rose-300"><FaTrash /></button>
                        </div></td>
                      </tr>
                    );
                  })}
                  {pageItems.length === 0 && <tr><td colSpan={8} className="p-10 text-center text-slate-500">Nothing here yet.</td></tr>}
                </tbody>
              </table>
            </div>
            {pages > 1 && (
              <div className="flex justify-center items-center gap-3 text-sm">
                <button disabled={page === 1} onClick={() => setPage(page - 1)} className="px-3 py-1.5 rounded-lg bg-slate-800 disabled:opacity-40">Prev</button>
                <span className="text-slate-400">{page} / {pages}</span>
                <button disabled={page === pages} onClick={() => setPage(page + 1)} className="px-3 py-1.5 rounded-lg bg-slate-800 disabled:opacity-40">Next</button>
              </div>
            )}
          </div>
        )}

        {view === 'reviews' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-black text-white">Reviews & comments</h2>
              <input className={inputCls} placeholder="Search comments…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            {reviews.filter((x) => !search || `${x.itemName} ${x.review?.name || ''} ${x.review?.comment || ''}`.toLowerCase().includes(search.toLowerCase())).map((entry) => (
              <div key={`${entry.itemId}-${entry.review?._id}`} className={`${card} p-4 flex flex-wrap justify-between gap-3`}>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-white">{entry.itemName} <span className="text-[10px] ml-2 px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">{entry.category}</span></p>
                  <p className="text-xs mt-1 text-slate-300"><strong className="text-sky-300">{entry.review?.name || entry.review?.userName || 'Guest'}</strong> · ★ {entry.review?.rating} · {entry.review?.date}</p>
                  <p className="mt-2 text-sm">{entry.review?.comment || entry.review?.review}</p>
                  {(entry.review?.media || []).length > 0 && <div className="flex gap-2 mt-2">{entry.review.media.map((m, i) => (m.type === 'video' ? <video key={i} src={mediaUrl(m.url)} className="h-16 rounded-lg" controls /> : <SafeImage key={i} src={m.url} alt="" className="h-16 rounded-lg" />))}</div>}
                </div>
                <div className="flex gap-2 shrink-0"><button onClick={() => reviewEdit(entry)} className="px-3 py-2 rounded-xl bg-sky-500/15 text-sky-300 text-xs font-bold"><FaEdit /> Edit</button><button onClick={() => reviewDelete(entry)} className="px-3 py-2 rounded-xl bg-rose-500/15 text-rose-300 text-xs font-bold"><FaTrash /> Delete</button></div>
              </div>
            ))}
            {reviews.length === 0 && <p className="text-slate-500">No reviews yet.</p>}
          </div>
        )}

        {view === 'feedback' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-black text-white">Feedback &amp; bugs <span className="text-xs font-semibold text-slate-500">(only admins can see this)</span></h2>
              <select className={inputCls} value={fbStatus} onChange={(e) => setFbStatus(e.target.value)}>
                <option value="all">All</option><option value="new">Open</option><option value="resolved">Resolved</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              {['all', 'Bug Report', 'Feature Request', 'Listing Issue', 'UI / Design', 'General Feedback', 'Other'].map((t) => (
                <button key={t} onClick={() => setFbTopic(t)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${fbTopic === t ? (t === 'Bug Report' ? 'bg-rose-600 border-rose-500 text-white' : 'bg-sky-600 border-sky-500 text-white') : 'bg-slate-900 border-slate-700 text-slate-300'}`}>
                  {t === 'all' ? 'All' : t}{t !== 'all' && fbCounts[t] ? ` (${fbCounts[t]})` : ''}
                </button>
              ))}
            </div>
            {feedback.filter((f) => (fbTopic === 'all' || f.topic === fbTopic) && (fbStatus === 'all' || f.status === fbStatus)).map((f) => (
              <div key={f._id} className={`${card} p-4 flex flex-wrap justify-between gap-3`}>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-white">
                    <span className={`text-[10px] mr-2 px-2 py-0.5 rounded-full ${f.topic === 'Bug Report' ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-slate-300'}`}>{f.topic}</span>
                    {f.subject}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{f.userName || 'User'} · {f.userEmail} · ★ {f.rating} · {f.createdAt ? new Date(f.createdAt).toLocaleString() : ''}</p>
                  <p className="mt-2 text-sm text-slate-200 whitespace-pre-wrap break-words">{f.message}</p>
                </div>
                <div className="flex gap-2 shrink-0 items-start">
                  <button
                    onClick={async () => { try { await api(`/api/admin/feedback/${f._id}`, { method: 'PUT', body: JSON.stringify({ status: f.status === 'resolved' ? 'new' : 'resolved' }) }); setFeedback((p) => p.map((x) => (x._id === f._id ? { ...x, status: f.status === 'resolved' ? 'new' : 'resolved' } : x))); } catch (e) { fail(e); } }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold ${f.status === 'resolved' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}
                  >{f.status === 'resolved' ? 'Resolved ✓' : 'Mark resolved'}</button>
                  <button
                    onClick={async () => { if (!window.confirm('Delete this feedback?')) return; try { await api(`/api/admin/feedback/${f._id}`, { method: 'DELETE' }); setFeedback((p) => p.filter((x) => x._id !== f._id)); } catch (e) { fail(e); } }}
                    className="px-3 py-2 rounded-xl bg-rose-500/15 text-rose-300 text-xs font-bold"
                  ><FaTrash /></button>
                </div>
              </div>
            ))}
            {feedback.length === 0 && <p className="text-slate-500">No feedback yet.</p>}
          </div>
        )}

        {view === 'users' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-black text-white">Users & points</h2>
            <div className={`${card} overflow-x-auto`}>
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 uppercase"><tr><th className="p-3">User</th><th className="p-3">Phone</th><th className="p-3">Role</th><th className="p-3">Places added</th><th className="p-3">Points</th><th className="p-3">Joined</th></tr></thead>
                <tbody className="divide-y divide-slate-800">
                  {users.map((u) => {
                    const added = items.filter((i) => String(i.createdBy?._id || i.createdBy) === String(u._id)).length;
                    return (
                      <tr key={u._id} className="hover:bg-slate-800/40">
                        <td className="p-3"><p className="font-bold text-white">{u.fullName}</p><p className="text-[10px] text-slate-500">{u.email}</p></td>
                        <td className="p-3">{u.phone || '-'}</td>
                        <td className="p-3"><select className={inputCls} value={u.role} onChange={(e) => changeRole(u, e.target.value)}>{['user', 'seller', 'admin'].map((r) => <option key={r} value={r}>{r}</option>)}</select></td>
                        <td className="p-3 font-bold text-emerald-300">{added}</td>
                        <td className="p-3"><button onClick={() => editPoints(u)} className="px-2 py-1 rounded-lg bg-amber-500/15 text-amber-300 font-bold flex items-center gap-1"><FaCoins /> {u.points || 0}</button></td>
                        <td className="p-3 text-slate-400">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {view === 'sellers' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-black text-white">Seller requests</h2>
            {sellers.length === 0 && <p className="text-slate-500">No pending seller requests.</p>}
            {sellers.map((s) => (
              <div key={s._id} className={`${card} p-4 flex flex-wrap items-center justify-between gap-3`}>
                <div><p className="font-bold text-white">{s.businessName || s.fullName}</p><p className="text-xs text-slate-400">{s.fullName} · {s.email} · {s.businessContact || s.phone || ''}</p></div>
                <div className="flex gap-2"><button onClick={() => sellerDecision(s._id, 'approved')} className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Approve</button><button onClick={() => sellerDecision(s._id, 'rejected')} className="px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">Reject</button></div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
