import { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import {
  Search, X, ChevronLeft, ChevronRight, MoreHorizontal,
  CheckCircle, Code2, Zap, Filter,
  ArrowRight, Loader2
} from 'lucide-react';

const DIFFICULTIES = ['all', 'easy', 'medium', 'hard'];
const TAGS = ['all', 'array', 'linkedList', 'graph', 'dp'];
const STATUSES = ['all', 'solved', 'unsolved'];
const PER_PAGE = 12;

const TAG_LABELS = { all: 'All', array: 'Array', linkedList: 'Linked List', graph: 'Graph', dp: 'DP' };
const DIFF_COLORS = {
  easy: { text: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)' },
  medium: { text: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
  hard: { text: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)' }
};

function Homepage() {
  const { user } = useSelector((state) => state.auth);

  const [problems, setProblems] = useState([]);
  const [solvedSet, setSolvedSet] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficulty, setDifficulty] = useState('all');
  const [tag, setTag] = useState('all');
  const [status, setStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch data
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [problemsRes, solvedRes] = await Promise.all([
          axiosClient.get('/problem/getAllProblem'),
          user ? axiosClient.get('/problem/problemSolvedByUser').catch(() => ({ data: [] })) : Promise.resolve({ data: [] })
        ]);
        setProblems(problemsRes.data || []);
        setSolvedSet(new Set((solvedRes.data || []).map(p => p._id)));
      } catch {
        setProblems([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  // Filter logic
  const filtered = useMemo(() => {
    return problems.filter(p => {
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      if (tag !== 'all' && p.tags !== tag) return false;
      if (status === 'solved' && !solvedSet.has(p._id)) return false;
      if (status === 'unsolved' && solvedSet.has(p._id)) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!p.title.toLowerCase().includes(q) && !p.tags?.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [problems, difficulty, tag, status, searchQuery, solvedSet]);

  // Pagination
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const currentProblems = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  // Reset page on filter change
  useEffect(() => { setCurrentPage(1); }, [difficulty, tag, status, searchQuery]);

  const resetFilters = useCallback(() => {
    setDifficulty('all');
    setTag('all');
    setStatus('all');
    setSearchQuery('');
  }, []);

  const hasActiveFilters = difficulty !== 'all' || tag !== 'all' || status !== 'all' || searchQuery !== '';

  // Stats
  const stats = useMemo(() => {
    const easy = problems.filter(p => p.difficulty === 'easy').length;
    const medium = problems.filter(p => p.difficulty === 'medium').length;
    const hard = problems.filter(p => p.difficulty === 'hard').length;
    return { total: problems.length, solved: solvedSet.size, easy, medium, hard };
  }, [problems, solvedSet]);

  // Page numbers
  const pageNumbers = useMemo(() => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (currentPage <= 3) {
      pages.push(1, 2, 3, 4, '...', totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
    }
    return pages;
  }, [currentPage, totalPages]);

  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />

      {/* Background subtle effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[600px] h-[600px] rounded-full opacity-[0.03] blur-[120px] -top-40 -right-40" style={{ background: '#6366f1' }} />
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-[100px] bottom-0 -left-40" style={{ background: '#3b82f6' }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16">

        {/* ── Header ── */}
        <div className="mb-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs font-semibold text-[#8888a0] tracking-wider uppercase mb-4">
                <Zap className="h-3.5 w-3.5 text-[#6366f1]" />
                Practice Arena
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mb-3">
                <span className="text-[#f0f0f5]">Algorithm </span>
                <span className="gradient-text">Challenges</span>
              </h1>
              <p className="text-[#8888a0] text-base sm:text-lg max-w-xl">
                Sharpen your problem-solving skills with curated coding challenges.
              </p>
            </div>

            {/* Stats cards */}
            <div className="flex flex-wrap gap-3">
              <StatCard label="Total" value={stats.total} icon={<Code2 size={16} />} color="#6366f1" />
              <StatCard label="Solved" value={stats.solved} icon={<CheckCircle size={16} />} color="#22c55e" />
              <StatCard label="Easy" value={stats.easy} color="#22c55e" />
              <StatCard label="Medium" value={stats.medium} color="#f59e0b" />
              <StatCard label="Hard" value={stats.hard} color="#ef4444" />
            </div>
          </div>

          {/* Progress bar */}
          {stats.total > 0 && (
            <div className="glass rounded-xl p-4 mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-[#8888a0]">Overall Progress</span>
                <span className="text-sm font-bold text-[#f0f0f5]">{stats.solved}/{stats.total} solved</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${(stats.solved / stats.total) * 100}%`,
                    background: 'linear-gradient(90deg, #3b82f6, #6366f1, #8b5cf6)'
                  }}
                />
              </div>
              <div className="flex gap-4 mt-3">
                <ProgressSegment label="Easy" solved={[...solvedSet].filter(id => problems.find(p => p._id === id && p.difficulty === 'easy')).length} total={stats.easy} color="#22c55e" />
                <ProgressSegment label="Medium" solved={[...solvedSet].filter(id => problems.find(p => p._id === id && p.difficulty === 'medium')).length} total={stats.medium} color="#f59e0b" />
                <ProgressSegment label="Hard" solved={[...solvedSet].filter(id => problems.find(p => p._id === id && p.difficulty === 'hard')).length} total={stats.hard} color="#ef4444" />
              </div>
            </div>
          )}

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#555566]" />
            <input
              type="text"
              placeholder="Search problems by title or tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-12 py-3.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none transition-all duration-200 focus:ring-2 focus:ring-[#6366f1]/50"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-white/[0.06] rounded-md transition-colors">
                <X className="h-4 w-4 text-[#555566]" />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="space-y-3">
            {/* Difficulty */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#555566] uppercase tracking-wider w-20 shrink-0">Difficulty</span>
              {DIFFICULTIES.map(d => (
                <FilterChip
                  key={d}
                  label={d === 'all' ? 'All' : d.charAt(0).toUpperCase() + d.slice(1)}
                  active={difficulty === d}
                  onClick={() => setDifficulty(d)}
                  color={d !== 'all' ? DIFF_COLORS[d]?.text : undefined}
                />
              ))}
            </div>

            {/* Tags */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#555566] uppercase tracking-wider w-20 shrink-0">Category</span>
              {TAGS.map(t => (
                <FilterChip key={t} label={TAG_LABELS[t]} active={tag === t} onClick={() => setTag(t)} />
              ))}
            </div>

            {/* Status */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#555566] uppercase tracking-wider w-20 shrink-0">Status</span>
              {STATUSES.map(s => (
                <FilterChip
                  key={s}
                  label={s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                  active={status === s}
                  onClick={() => setStatus(s)}
                />
              ))}
              {hasActiveFilters && (
                <button onClick={resetFilters} className="ml-2 flex items-center gap-1 text-xs text-[#6366f1] hover:text-[#8b5cf6] transition-colors">
                  <X size={12} /> Clear all
                </button>
              )}
            </div>
          </div>

          {/* Results count */}
          <div className="mt-4 flex items-center gap-2 text-sm text-[#555566]">
            <Filter size={14} />
            <span><strong className="text-[#8888a0]">{filtered.length}</strong> problems found</span>
          </div>
        </div>

        {/* ── Problem List ── */}
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
          </div>
        ) : currentProblems.length === 0 ? (
          <div className="glass rounded-2xl py-20 text-center">
            <Search className="w-14 h-14 text-[#555566] mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-[#f0f0f5] mb-2">
              {hasActiveFilters ? 'No matching problems' : 'No problems yet'}
            </h3>
            <p className="text-sm text-[#555566] mb-6">
              {hasActiveFilters ? 'Try adjusting your filters or search.' : 'Check back soon for new challenges.'}
            </p>
            {hasActiveFilters && (
              <button onClick={resetFilters} className="px-5 py-2.5 rounded-lg text-sm font-medium text-white transition-all hover:scale-[1.02]" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Table header */}
            <div className="hidden lg:grid grid-cols-12 gap-4 px-5 py-3 text-xs font-semibold text-[#555566] uppercase tracking-wider mb-2">
              <div className="col-span-1">Status</div>
              <div className="col-span-5">Title</div>
              <div className="col-span-2">Difficulty</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-2 text-right">Action</div>
            </div>

            <div className="space-y-2">
              {currentProblems.map((problem) => (
                <ProblemRow key={problem._id} problem={problem} solved={solvedSet.has(problem._id)} />
              ))}
            </div>
          </>
        )}

        {/* ── Pagination ── */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-10 pt-8" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <span className="text-sm text-[#555566]">
              Page <strong className="text-[#8888a0]">{currentPage}</strong> of <strong className="text-[#8888a0]">{totalPages}</strong>
            </span>

            <div className="flex items-center gap-1.5">
              <PaginationBtn onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                <ChevronLeft size={16} />
              </PaginationBtn>

              {pageNumbers.map((n, i) =>
                n === '...' ? (
                  <span key={`e-${i}`} className="px-2 text-[#555566]"><MoreHorizontal size={14} /></span>
                ) : (
                  <PaginationBtn key={n} active={n === currentPage} onClick={() => setCurrentPage(n)}>
                    {n}
                  </PaginationBtn>
                )
              )}

              <PaginationBtn onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                <ChevronRight size={16} />
              </PaginationBtn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Sub-components ── */

function StatCard({ label, value, icon, color }) {
  return (
    <div className="glass rounded-xl px-4 py-3 min-w-[90px] text-center">
      <div className="flex items-center justify-center gap-1.5 mb-1">
        {icon && <span style={{ color }}>{icon}</span>}
        <span className="text-xl font-bold text-[#f0f0f5]">{value}</span>
      </div>
      <span className="text-xs font-medium" style={{ color: color || '#8888a0' }}>{label}</span>
    </div>
  );
}

function ProgressSegment({ label, solved, total, color }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-2 h-2 rounded-full" style={{ background: color }} />
      <span className="text-[#555566]">{label}</span>
      <span className="font-semibold" style={{ color }}>{solved}/{total}</span>
    </div>
  );
}

function FilterChip({ label, active, onClick, color }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
      style={active ? {
        background: color ? `${color}15` : 'rgba(99,102,241,0.15)',
        color: color || '#6366f1',
        border: `1px solid ${color ? `${color}30` : 'rgba(99,102,241,0.3)'}`,
      } : {
        background: 'rgba(255,255,255,0.03)',
        color: '#8888a0',
        border: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {label}
    </button>
  );
}

function ProblemRow({ problem, solved }) {
  const dc = DIFF_COLORS[problem.difficulty] || DIFF_COLORS.easy;

  return (
    <Link
      to={`/problem/${problem._id}`}
      className="group block glass rounded-xl p-4 sm:p-5 transition-all duration-200 hover:bg-white/[0.04] hover:border-white/[0.1]"
      style={{ borderColor: 'rgba(255,255,255,0.06)' }}
    >
      {/* Desktop */}
      <div className="hidden lg:grid grid-cols-12 gap-4 items-center">
        {/* Status */}
        <div className="col-span-1">
          {solved ? (
            <CheckCircle size={18} className="text-green-400" />
          ) : (
            <div className="w-[18px] h-[18px] rounded-full" style={{ border: '2px solid rgba(255,255,255,0.1)' }} />
          )}
        </div>

        {/* Title */}
        <div className="col-span-5">
          <span className="text-[#f0f0f5] font-medium group-hover:text-[#6366f1] transition-colors">
            {problem.title}
          </span>
        </div>

        {/* Difficulty */}
        <div className="col-span-2">
          <span className="inline-flex px-2.5 py-1 rounded-md text-xs font-semibold capitalize" style={{ background: dc.bg, color: dc.text, border: `1px solid ${dc.border}` }}>
            {problem.difficulty}
          </span>
        </div>

        {/* Tag */}
        <div className="col-span-2">
          <span className="text-xs text-[#8888a0] capitalize">{TAG_LABELS[problem.tags] || problem.tags}</span>
        </div>

        {/* Action */}
        <div className="col-span-2 flex justify-end">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6366f1] opacity-0 group-hover:opacity-100 transition-opacity">
            {solved ? 'Revisit' : 'Solve'} <ArrowRight size={14} />
          </span>
        </div>
      </div>

      {/* Mobile */}
      <div className="lg:hidden flex items-start gap-3">
        <div className="pt-0.5">
          {solved ? (
            <CheckCircle size={18} className="text-green-400" />
          ) : (
            <div className="w-[18px] h-[18px] rounded-full" style={{ border: '2px solid rgba(255,255,255,0.1)' }} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[#f0f0f5] font-medium text-sm block mb-2 group-hover:text-[#6366f1] transition-colors">
            {problem.title}
          </span>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-semibold capitalize" style={{ background: dc.bg, color: dc.text }}>
              {problem.difficulty}
            </span>
            <span className="inline-flex px-2 py-0.5 rounded text-[10px] text-[#8888a0] capitalize" style={{ background: 'rgba(255,255,255,0.04)' }}>
              {TAG_LABELS[problem.tags] || problem.tags}
            </span>
          </div>
        </div>
        <ArrowRight size={16} className="text-[#555566] group-hover:text-[#6366f1] transition-colors mt-1 shrink-0" />
      </div>
    </Link>
  );
}

function PaginationBtn({ children, active, disabled, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="h-9 min-w-9 px-2.5 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center"
      style={active ? {
        background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
        color: '#fff',
        boxShadow: '0 4px 12px rgba(99,102,241,0.3)',
      } : {
        background: 'rgba(255,255,255,0.03)',
        color: '#8888a0',
        border: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {children}
    </button>
  );
}

export default Homepage;
