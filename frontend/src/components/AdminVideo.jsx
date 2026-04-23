import { useEffect, useState, useMemo } from 'react';
import { useNavigate, NavLink } from 'react-router';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import { toast } from 'sonner';
import {
  Video, Upload, Trash2, AlertTriangle, Search, X,
  ArrowLeft, Film, Loader2, ChevronLeft, ChevronRight, MoreHorizontal,
  RefreshCw, PlayCircle
} from "lucide-react";

const DIFF_COLORS = {
  easy: { text: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)' },
  medium: { text: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
  hard: { text: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)' }
};

const TAG_LABELS = { array: 'Array', linkedList: 'Linked List', graph: 'Graph', dp: 'DP' };

function AdminVideo() {
  const navigate = useNavigate();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => { fetchProblems(); }, []);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get('/problem/getAllProblem');
      setProblems(data || []);
    } catch {
      toast.error('Failed to fetch problems');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    try {
      setDeletingId(id);
      await axiosClient.delete(`/video/delete/${id}`);
      toast.success('Video deleted successfully');
      setConfirmId(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete video');
    } finally { setDeletingId(null); }
  };

  const filtered = useMemo(() => {
    return problems.filter(p => {
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        if (!p.title.toLowerCase().includes(q) && !p.tags?.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [problems, searchTerm, difficultyFilter]);

  useEffect(() => { setCurrentPage(1); }, [searchTerm, difficultyFilter]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentProblems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const pageNumbers = useMemo(() => {
    const pages = [];
    if (totalPages <= 7) for (let i = 1; i <= totalPages; i++) pages.push(i);
    else if (currentPage <= 3) pages.push(1, 2, 3, 4, '...', totalPages);
    else if (currentPage >= totalPages - 2) pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    else pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
    return pages;
  }, [currentPage, totalPages]);

  const confirmProblem = confirmId ? problems.find(p => p._id === confirmId) : null;

  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />
      <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-[120px] -top-40 -right-40" style={{ background: '#8b5cf6' }} />
        <div className="absolute w-[400px] h-[400px] rounded-full opacity-[0.03] blur-[100px] bottom-0 -left-40" style={{ background: '#6366f1' }} />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-24 pb-16">

        {/* Header */}
        <div className="mb-8">
          <button onClick={() => navigate('/admin')} className="flex items-center gap-1.5 text-sm text-[#8888a0] hover:text-[#f0f0f5] transition-colors mb-4">
            <ArrowLeft size={16} /> Back to Admin
          </button>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold text-[#8888a0] tracking-wider uppercase mb-3"
                style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)' }}>
                <Film className="h-3.5 w-3.5 text-[#8b5cf6]" />
                Video Management
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-1">
                <span className="text-[#f0f0f5]">Problem </span>
                <span className="gradient-text">Videos</span>
              </h1>
              <p className="text-sm text-[#8888a0]">Upload and manage video explanations for each problem.</p>
            </div>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="rounded-2xl p-4 mb-6" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555566]" />
              <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search problems by title or tag..."
                className="w-full pl-11 pr-10 py-3 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }} />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-white/[0.06]">
                  <X className="h-4 w-4 text-[#555566]" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {['all', 'easy', 'medium', 'hard'].map(d => (
                <button key={d} onClick={() => setDifficultyFilter(d)}
                  className="px-3 py-2 rounded-lg text-xs font-medium capitalize transition-all"
                  style={difficultyFilter === d ? {
                    background: d === 'all' ? 'rgba(99,102,241,0.15)' : (DIFF_COLORS[d]?.bg || 'rgba(99,102,241,0.15)'),
                    color: d === 'all' ? '#818cf8' : (DIFF_COLORS[d]?.text || '#818cf8'),
                    border: `1px solid ${d === 'all' ? 'rgba(99,102,241,0.3)' : (DIFF_COLORS[d]?.border || 'rgba(99,102,241,0.3)')}`
                  } : {
                    background: 'rgba(255,255,255,0.03)', color: '#8888a0', border: '1px solid rgba(255,255,255,0.06)'
                  }}>
                  {d}
                </button>
              ))}
              <button onClick={fetchProblems} className="p-2 rounded-lg text-[#8888a0] hover:text-[#f0f0f5] transition-colors"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 text-xs text-[#555566]" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            <span><strong className="text-[#8888a0]">{filtered.length}</strong> problem{filtered.length !== 1 ? 's' : ''} shown</span>
            <span>Total: <strong className="text-[#8888a0]">{problems.length}</strong></span>
          </div>
        </div>

        {/* Problem list */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
          </div>
        ) : currentProblems.length === 0 ? (
          <div className="rounded-2xl py-16 text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Film className="w-10 h-10 text-[#555566] mx-auto mb-3 opacity-50" />
            <h3 className="text-base font-semibold text-[#f0f0f5] mb-1">No problems found</h3>
            <p className="text-sm text-[#555566]">
              {problems.length === 0 ? 'Create a problem first before adding videos.' : 'Try changing your search or filter.'}
            </p>
          </div>
        ) : (
          <>
            {/* Header row */}
            <div className="hidden sm:grid grid-cols-12 gap-4 px-5 py-2.5 text-[10px] font-bold text-[#555566] uppercase tracking-widest mb-1">
              <div className="col-span-1">#</div>
              <div className="col-span-5">Problem</div>
              <div className="col-span-2">Difficulty</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            <div className="space-y-1.5">
              {currentProblems.map((problem, idx) => {
                const dc = DIFF_COLORS[problem.difficulty] || DIFF_COLORS.easy;
                const globalIdx = (currentPage - 1) * itemsPerPage + idx + 1;
                return (
                  <div key={problem._id} className="rounded-xl p-4 sm:p-5 transition-all hover:bg-white/[0.02]"
                    style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.05)' }}>

                    {/* Desktop */}
                    <div className="hidden sm:grid grid-cols-12 gap-4 items-center">
                      <div className="col-span-1">
                        <span className="text-xs font-bold text-[#555566] tabular-nums">{globalIdx}</span>
                      </div>
                      <div className="col-span-5 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)' }}>
                          <PlayCircle size={14} className="text-[#8b5cf6]" />
                        </div>
                        <span className="text-sm font-medium text-[#f0f0f5] truncate">{problem.title}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase"
                          style={{ background: dc.bg, color: dc.text, border: `1px solid ${dc.border}` }}>
                          {problem.difficulty}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-xs text-[#8888a0]">{TAG_LABELS[problem.tags] || problem.tags}</span>
                      </div>
                      <div className="col-span-2 flex justify-end gap-2">
                        <NavLink to={`/admin/upload/${problem._id}`}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 hover:scale-[1.03] transition-all"
                          style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                          <Upload size={12} /> Upload
                        </NavLink>
                        <button onClick={() => setConfirmId(problem._id)} title="Delete video"
                          className="p-1.5 rounded-lg text-[#555566] hover:text-red-400 hover:bg-red-400/10 transition-colors"
                          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Mobile */}
                    <div className="sm:hidden">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)' }}>
                          <PlayCircle size={16} className="text-[#8b5cf6]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-medium text-[#f0f0f5] truncate block">{problem.title}</span>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold capitalize"
                              style={{ background: dc.bg, color: dc.text }}>{problem.difficulty}</span>
                            <span className="text-[10px] text-[#555566]">{TAG_LABELS[problem.tags] || problem.tags}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <NavLink to={`/admin/upload/${problem._id}`}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white"
                          style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                          <Upload size={12} /> Upload
                        </NavLink>
                        <button onClick={() => setConfirmId(problem._id)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-red-400"
                          style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)' }}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <span className="text-xs text-[#555566]">
              Showing <strong className="text-[#8888a0]">{(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filtered.length)}</strong> of <strong className="text-[#8888a0]">{filtered.length}</strong>
            </span>
            <div className="flex items-center gap-1.5">
              <PaginationBtn onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                <ChevronLeft size={16} />
              </PaginationBtn>
              {pageNumbers.map((n, i) =>
                n === '...' ? (
                  <span key={`e-${i}`} className="px-2 text-[#555566]"><MoreHorizontal size={14} /></span>
                ) : (
                  <PaginationBtn key={n} active={n === currentPage} onClick={() => setCurrentPage(n)}>{n}</PaginationBtn>
                )
              )}
              <PaginationBtn onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                <ChevronRight size={16} />
              </PaginationBtn>
            </div>
          </div>
        )}

        {/* Confirm Modal */}
        {confirmProblem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
            onClick={() => deletingId !== confirmProblem._id && setConfirmId(null)}>
            <div className="max-w-md w-full rounded-2xl overflow-hidden"
              style={{ background: '#121218', border: '1px solid rgba(239,68,68,0.2)' }}
              onClick={e => e.stopPropagation()}>

              <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl shrink-0" style={{ background: 'rgba(239,68,68,0.15)' }}>
                    <AlertTriangle size={24} className="text-[#ef4444]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#f0f0f5] mb-1">Delete Video?</h3>
                    <p className="text-sm text-[#8888a0] leading-relaxed">
                      This will permanently remove the video for "<strong className="text-[#f0f0f5]">{confirmProblem.title}</strong>" from Cloudinary. This action cannot be undone.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 flex items-center justify-end gap-3" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <button onClick={() => setConfirmId(null)} disabled={deletingId === confirmProblem._id}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-[#8888a0] hover:text-[#f0f0f5] transition-colors disabled:opacity-40"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  Cancel
                </button>
                <button onClick={() => handleDelete(confirmProblem._id)} disabled={deletingId === confirmProblem._id}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-red-500/20 disabled:opacity-40"
                  style={{ background: 'linear-gradient(135deg, #ef4444, #f97316)' }}>
                  {deletingId === confirmProblem._id ? <><Loader2 size={14} className="animate-spin" /> Deleting...</> : <><Trash2 size={14} /> Yes, Delete</>}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PaginationBtn({ children, active, disabled, onClick }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="h-9 min-w-9 px-2.5 rounded-lg text-sm font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center"
      style={active ? {
        background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', boxShadow: '0 4px 12px rgba(139,92,246,0.3)',
      } : {
        background: 'rgba(255,255,255,0.03)', color: '#8888a0', border: '1px solid rgba(255,255,255,0.06)',
      }}>
      {children}
    </button>
  );
}

export default AdminVideo;
