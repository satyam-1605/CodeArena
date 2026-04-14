import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import Navbar from '../components/Navbar';
import {
  Trophy, Plus, Trash2, Edit, Clock, Users, Hash, Calendar,
  ArrowLeft, Loader2, AlertCircle, CheckCircle, X, ChevronDown, Save
} from 'lucide-react';
import axiosClient from '../utils/axiosClient';
import { toast } from 'sonner';

const STATUS_STYLES = {
  Ongoing: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)' },
  Upcoming: { color: '#3b82f6', bg: 'rgba(59,130,246,0.1)', border: 'rgba(59,130,246,0.2)' },
  Finished: { color: '#8888a0', bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.08)' }
};

function AdminContests() {
  const navigate = useNavigate();
  const [contests, setContests] = useState([]);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingContest, setEditingContest] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [viewingContest, setViewingContest] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    capacity: 100,
    problems: []
  });

  useEffect(() => { window.scrollTo(0, 0); }, []);

  useEffect(() => {
    fetchContests();
    fetchProblems();
  }, []);

  const fetchContests = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/api/contests', { params: { limit: 50 } });
      setContests(res.data.contests);
    } catch { toast.error('Failed to load contests'); }
    finally { setLoading(false); }
  };

  const fetchProblems = async () => {
    try {
      const res = await axiosClient.get('/problem/getAllProblem');
      setProblems(res.data || []);
    } catch { }
  };

  const resetForm = () => {
    setForm({ title: '', description: '', startTime: '', endTime: '', capacity: 100, problems: [] });
    setEditingContest(null);
    setShowForm(false);
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (contest) => {
    setEditingContest(contest);
    setForm({
      title: contest.title,
      description: contest.description,
      startTime: toLocalDatetime(contest.startTime),
      endTime: toLocalDatetime(contest.endTime),
      capacity: contest.capacity,
      problems: (contest.problems || []).map(p => typeof p === 'object' ? p._id : p)
    });
    setShowForm(true);
  };

  const toLocalDatetime = (isoString) => {
    const d = new Date(isoString);
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.startTime || !form.endTime) {
      return toast.error('Please fill all required fields');
    }
    if (new Date(form.startTime) >= new Date(form.endTime)) {
      return toast.error('Start time must be before end time');
    }

    setSubmitting(true);
    try {
      if (editingContest) {
        await axiosClient.put(`/api/contests/${editingContest._id}`, form);
        toast.success('Contest updated');
      } else {
        await axiosClient.post('/api/contests', form);
        toast.success('Contest created');
      }
      resetForm();
      fetchContests();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this contest? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await axiosClient.delete(`/api/contests/${id}`);
      toast.success('Contest deleted');
      setContests(prev => prev.filter(c => c._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete');
    } finally { setDeletingId(null); }
  };

  const handleViewParticipants = async (contestId) => {
    setViewLoading(true);
    try {
      const res = await axiosClient.get(`/api/contests/${contestId}`);
      setViewingContest(res.data);
    } catch { toast.error('Failed to load contest details'); }
    finally { setViewLoading(false); }
  };

  const toggleProblem = (problemId) => {
    setForm(prev => ({
      ...prev,
      problems: prev.problems.includes(problemId)
        ? prev.problems.filter(id => id !== problemId)
        : [...prev.problems, problemId]
    }));
  };

  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />
      <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-[120px] -top-40 -right-40" style={{ background: '#f59e0b' }} />
        <div className="absolute w-[400px] h-[400px] rounded-full opacity-[0.03] blur-[100px] bottom-0 -left-40" style={{ background: '#6366f1' }} />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <button onClick={() => navigate('/admin')} className="flex items-center gap-1.5 text-sm text-[#8888a0] hover:text-[#f0f0f5] transition-colors mb-4">
              <ArrowLeft size={16} /> Back to Admin
            </button>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold text-[#8888a0] tracking-wider uppercase mb-3"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <Trophy className="h-3.5 w-3.5 text-[#f59e0b]" />
              Contest Management
            </div>
            <h1 className="text-3xl font-extrabold leading-tight">
              <span className="text-[#f0f0f5]">Manage </span>
              <span className="gradient-text">Contests</span>
            </h1>
          </div>
          <button onClick={openCreate}
            className="btn-shimmer flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 shrink-0"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
            <Plus size={16} /> Create Contest
          </button>
        </div>

        {/* ═══ CREATE / EDIT FORM ═══ */}
        {showForm && (
          <div className="glass rounded-2xl mb-8 overflow-hidden">
            <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl" style={{ background: editingContest ? 'rgba(245,158,11,0.15)' : 'rgba(34,197,94,0.15)' }}>
                  {editingContest ? <Edit size={16} className="text-[#f59e0b]" /> : <Plus size={16} className="text-[#22c55e]" />}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#f0f0f5]">{editingContest ? 'Edit Contest' : 'Create New Contest'}</h3>
                  <p className="text-xs text-[#555566]">{editingContest ? 'Update contest details' : 'Set up a new competition'}</p>
                </div>
              </div>
              <button onClick={resetForm} className="p-2 rounded-lg text-[#555566] hover:text-[#f0f0f5] hover:bg-white/[0.06] transition-colors">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Title */}
              <div>
                <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Contest Title *</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Weekly Challenge #5"
                  className="w-full px-4 py-3 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }} />
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Description *</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the contest theme, rules, etc."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none resize-none focus:ring-2 focus:ring-[#6366f1]/40"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }} />
              </div>

              {/* Times + Capacity */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Start Time *</label>
                  <input type="datetime-local" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl text-sm text-[#f0f0f5] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', colorScheme: 'dark' }} />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">End Time *</label>
                  <input type="datetime-local" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl text-sm text-[#f0f0f5] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', colorScheme: 'dark' }} />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Max Participants</label>
                  <input type="number" min="2" max="1000" value={form.capacity} onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) || 100 })}
                    className="w-full px-4 py-3 rounded-xl text-sm text-[#f0f0f5] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }} />
                </div>
              </div>

              {/* Problem Selection */}
              <div>
                <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">
                  Select Problems <span className="text-[#555566]">({form.problems.length} selected)</span>
                </label>
                <div className="rounded-xl max-h-[240px] overflow-y-auto p-2 space-y-1"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  {problems.length === 0 ? (
                    <p className="text-xs text-[#555566] text-center py-6">No problems available</p>
                  ) : (
                    problems.map(p => {
                      const selected = form.problems.includes(p._id);
                      const dc = p.difficulty === 'easy' ? '#22c55e' : p.difficulty === 'medium' ? '#f59e0b' : '#ef4444';
                      return (
                        <button type="button" key={p._id} onClick={() => toggleProblem(p._id)}
                          className="w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors"
                          style={{
                            background: selected ? 'rgba(99,102,241,0.08)' : 'transparent',
                            border: `1px solid ${selected ? 'rgba(99,102,241,0.2)' : 'transparent'}`
                          }}>
                          <div className="w-5 h-5 rounded flex items-center justify-center shrink-0"
                            style={{ background: selected ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.06)', border: `1px solid ${selected ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.1)'}` }}>
                            {selected && <CheckCircle size={12} className="text-[#818cf8]" />}
                          </div>
                          <span className="text-sm text-[#f0f0f5] flex-1">{p.title}</span>
                          <span className="text-[10px] font-bold uppercase" style={{ color: dc }}>{p.difficulty}</span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={submitting}
                  className="btn-shimmer flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 disabled:opacity-40"
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  {editingContest ? 'Update Contest' : 'Create Contest'}
                </button>
                <button type="button" onClick={resetForm}
                  className="px-6 py-3 rounded-xl text-sm font-medium text-[#8888a0]"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ═══ CONTEST LIST ═══ */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl" style={{ background: 'rgba(245,158,11,0.15)' }}>
                <Trophy size={16} className="text-[#f59e0b]" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#f0f0f5]">All Contests</h3>
                <p className="text-xs text-[#555566]">{contests.length} contest{contests.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
            </div>
          ) : contests.length === 0 ? (
            <div className="text-center py-16">
              <Trophy className="w-10 h-10 text-[#555566] mx-auto mb-3 opacity-50" />
              <h3 className="text-base font-semibold text-[#f0f0f5] mb-1">No contests yet</h3>
              <p className="text-sm text-[#555566] mb-4">Create your first contest to get started.</p>
              <button onClick={openCreate}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                <Plus size={16} /> Create Contest
              </button>
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
              {contests.map(contest => {
                const st = STATUS_STYLES[contest.status] || STATUS_STYLES.Upcoming;
                const canEdit = contest.status === 'Upcoming';
                const canDelete = contest.status === 'Upcoming';
                return (
                  <div key={contest._id} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-white/[0.02] transition-colors">
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <h4 className="text-sm font-semibold text-[#f0f0f5] truncate">{contest.title}</h4>
                        <span className="shrink-0 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider"
                          style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                          {contest.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#555566] line-clamp-1 mb-2">{contest.description}</p>
                      <div className="flex flex-wrap gap-3 text-[10px] text-[#555566]">
                        <span className="flex items-center gap-1"><Calendar size={10} /> {new Date(contest.startTime).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1"><Users size={10} /> {contest.participants?.length || 0}/{contest.capacity}</span>
                        <span className="flex items-center gap-1"><Hash size={10} /> {contest.problems?.length || 0} problems</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => handleViewParticipants(contest._id)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#8888a0] hover:text-[#f0f0f5] transition-colors"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <Users size={12} /> {contest.participants?.length || 0} Registered
                      </button>
                      {canEdit && (
                        <button onClick={() => openEdit(contest)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#8888a0] hover:text-[#f0f0f5] transition-colors"
                          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                          <Edit size={12} /> Edit
                        </button>
                      )}
                      {canDelete && (
                        <button onClick={() => handleDelete(contest._id)} disabled={deletingId === contest._id}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-red-400 hover:bg-red-400/10 transition-colors disabled:opacity-40"
                          style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)' }}>
                          {deletingId === contest._id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ═══ PARTICIPANTS MODAL ═══ */}
        {(viewingContest || viewLoading) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
            onClick={() => setViewingContest(null)}>
            <div className="glass rounded-2xl max-w-lg w-full max-h-[80vh] overflow-hidden"
              style={{ background: '#121218' }}
              onClick={e => e.stopPropagation()}>

              {viewLoading ? (
                <div className="flex justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
                </div>
              ) : viewingContest && (
                <>
                  {/* Modal header */}
                  <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div>
                      <h2 className="text-base font-bold text-[#f0f0f5]">{viewingContest.title}</h2>
                      <p className="text-xs text-[#555566] mt-0.5">
                        {viewingContest.participants?.length || 0} / {viewingContest.capacity} registered
                      </p>
                    </div>
                    <button onClick={() => setViewingContest(null)}
                      className="p-2 rounded-lg text-[#555566] hover:text-[#f0f0f5] hover:bg-white/[0.06] transition-colors">
                      <X size={16} />
                    </button>
                  </div>

                  {/* Contest info */}
                  <div className="px-5 py-3 flex flex-wrap gap-3 text-xs text-[#555566]" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span className="flex items-center gap-1"><Calendar size={10} /> {new Date(viewingContest.startTime).toLocaleString()}</span>
                    <span className="flex items-center gap-1"><Clock size={10} /> {new Date(viewingContest.endTime).toLocaleString()}</span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase"
                      style={{ background: (STATUS_STYLES[viewingContest.status] || STATUS_STYLES.Upcoming).bg, color: (STATUS_STYLES[viewingContest.status] || STATUS_STYLES.Upcoming).color }}>
                      {viewingContest.status}
                    </span>
                  </div>

                  {/* Participant list */}
                  <div className="overflow-y-auto" style={{ maxHeight: 'calc(80vh - 160px)' }}>
                    {!viewingContest.participants || viewingContest.participants.length === 0 ? (
                      <div className="text-center py-12">
                        <Users className="w-8 h-8 text-[#555566] mx-auto mb-2 opacity-50" />
                        <p className="text-sm text-[#555566]">No one has registered yet</p>
                      </div>
                    ) : (
                      <div className="p-3 space-y-1">
                        {/* Table header */}
                        <div className="flex items-center px-3 py-2 text-[10px] font-bold text-[#555566] uppercase tracking-widest">
                          <div className="w-8">#</div>
                          <div className="flex-1">User</div>
                          <div className="w-16 text-center">Score</div>
                          <div className="w-16 text-center">Solved</div>
                        </div>

                        {viewingContest.participants
                          .slice()
                          .sort((a, b) => (b.score || 0) - (a.score || 0))
                          .map((p, i) => {
                            const user = p.user;
                            const name = user?.username || user?.firstName || 'Unknown';
                            const email = user?.emailId || '';
                            return (
                              <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.02] transition-colors"
                                style={{ border: '1px solid rgba(255,255,255,0.04)' }}>
                                <div className="w-8 text-xs font-bold text-[#555566]">{i + 1}</div>
                                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                  <img
                                    src={user?.avatar || `https://ui-avatars.com/api/?name=${name}&background=6366f1&color=fff&size=32`}
                                    alt="" className="w-7 h-7 rounded-lg object-cover shrink-0" />
                                  <div className="min-w-0">
                                    <span className="text-sm font-medium text-[#f0f0f5] block truncate">{name}</span>
                                    {email && <span className="text-[10px] text-[#555566] block truncate">{email}</span>}
                                  </div>
                                </div>
                                <div className="w-16 text-center text-sm font-bold text-[#818cf8]">{p.score || 0}</div>
                                <div className="w-16 text-center text-xs text-[#8888a0]">{p.solvedProblems?.length || 0}</div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminContests;
