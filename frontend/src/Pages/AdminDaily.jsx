import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import { toast } from 'sonner';
import {
  Calendar, Plus, Trash2, ArrowLeft, Loader2, AlertCircle, Sparkles, ChevronDown, CheckCircle
} from 'lucide-react';

function AdminDaily() {
  const navigate = useNavigate();
  const [dailies, setDailies] = useState([]);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [form, setForm] = useState({ date: '', problemId: '', bonusPoints: 50 });

  useEffect(() => { window.scrollTo(0, 0); fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [dRes, pRes] = await Promise.all([
        axiosClient.get('/api/daily'),
        axiosClient.get('/problem/getAllProblem')
      ]);
      setDailies(dRes.data.dailies || []);
      setProblems(pRes.data || []);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  const resetForm = () => {
    setForm({ date: '', problemId: '', bonusPoints: 50 });
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.date || !form.problemId) return toast.error('Please fill all required fields');
    setSubmitting(true);
    try {
      await axiosClient.post('/api/daily', form);
      toast.success('Daily problem scheduled');
      resetForm();
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this scheduled daily problem?')) return;
    setDeletingId(id);
    try {
      await axiosClient.delete(`/api/daily/${id}`);
      toast.success('Deleted');
      setDailies(prev => prev.filter(d => d._id !== id));
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setDeletingId(null); }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />
      <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-[120px] -top-40 -right-40" style={{ background: '#f59e0b' }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <button onClick={() => navigate('/admin')} className="flex items-center gap-1.5 text-sm text-[#8888a0] hover:text-[#f0f0f5] transition-colors mb-3">
              <ArrowLeft size={16} /> Back to Admin
            </button>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold text-[#8888a0] tracking-wider uppercase mb-3"
              style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
              <Calendar className="h-3.5 w-3.5 text-[#f59e0b]" />
              Daily Problem Schedule
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f0f0f5]">Schedule Daily Problems</h1>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            className="btn-shimmer flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-orange-500/20"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #ec4899)' }}>
            <Plus size={16} /> Schedule
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="rounded-2xl p-5 mb-6 space-y-4"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(245,158,11,0.2)' }}>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Date *</label>
                <input type="date" value={form.date} min={today}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-3 rounded-xl text-sm text-[#f0f0f5] outline-none"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', colorScheme: 'dark' }} />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Problem *</label>
                <div className="relative">
                  <select value={form.problemId} onChange={e => setForm({ ...form, problemId: e.target.value })}
                    className="w-full appearance-none pl-3 pr-8 py-3 rounded-xl text-sm text-[#f0f0f5] outline-none cursor-pointer"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <option value="" style={{ background: '#0a0a0f' }}>Select a problem...</option>
                    {problems.map(p => (
                      <option key={p._id} value={p._id} style={{ background: '#0a0a0f' }}>{p.title} ({p.difficulty})</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555566] pointer-events-none" />
                </div>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Bonus Points</label>
              <input type="number" min="0" max="500" value={form.bonusPoints}
                onChange={e => setForm({ ...form, bonusPoints: parseInt(e.target.value) || 0 })}
                className="w-32 px-3 py-3 rounded-xl text-sm text-[#f0f0f5] outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }} />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={submitting}
                className="btn-shimmer flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-orange-500/20"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #ec4899)' }}>
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />} Save
              </button>
              <button type="button" onClick={resetForm}
                className="px-5 py-2.5 rounded-xl text-sm font-medium text-[#8888a0]"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-[#f59e0b]" /></div>
        ) : dailies.length === 0 ? (
          <div className="rounded-2xl py-16 text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Calendar className="w-12 h-12 text-[#555566] mx-auto mb-3 opacity-50" />
            <h3 className="text-base font-semibold text-[#f0f0f5] mb-1">No daily problems scheduled</h3>
            <p className="text-sm text-[#555566]">Click "Schedule" to add one.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {dailies.map(d => {
              const isPast = d.date < today;
              const isToday = d.date === today;
              return (
                <div key={d._id} className="flex items-center gap-4 p-4 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${isToday ? 'rgba(245,158,11,0.3)' : 'rgba(255,255,255,0.05)'}` }}>
                  <div className="shrink-0 w-14 h-14 rounded-xl flex flex-col items-center justify-center"
                    style={{ background: isToday ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.04)' }}>
                    <span className="text-[10px] font-bold uppercase" style={{ color: isToday ? '#f59e0b' : '#555566' }}>
                      {new Date(d.date).toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="text-lg font-bold" style={{ color: isToday ? '#f59e0b' : '#f0f0f5' }}>
                      {new Date(d.date).getDate()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-[#f0f0f5]">{d.problem?.title || '(deleted)'}</span>
                      {isToday && <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>Today</span>}
                      {isPast && <span className="text-[10px] text-[#555566]">Past</span>}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#555566]">
                      <span className="capitalize">{d.problem?.difficulty}</span>
                      <span className="flex items-center gap-1"><Sparkles size={10} /> +{d.bonusPoints} pts</span>
                      <span>{d.solvedBy?.length || 0} solved</span>
                    </div>
                  </div>
                  {!isPast && (
                    <button onClick={() => handleDelete(d._id)} disabled={deletingId === d._id}
                      className="p-2 rounded-lg text-[#555566] hover:text-red-400 transition-colors disabled:opacity-40">
                      {deletingId === d._id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDaily;
