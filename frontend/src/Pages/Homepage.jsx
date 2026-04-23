import { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import {
  Search, X, ChevronLeft, ChevronRight, MoreHorizontal,
  CheckCircle, Code2, Zap, Filter, ArrowRight, Loader2,
  Trophy, Flame, Target, Brain, Swords, Mic, Sparkles, Calendar
} from 'lucide-react';

const DIFFICULTIES = ['all', 'easy', 'medium', 'hard'];
const TAGS = ['all', 'array', 'linkedList', 'graph', 'dp'];
const STATUSES = ['all', 'solved', 'unsolved', 'bookmarked'];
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
  const [bookmarkedSet, setBookmarkedSet] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficulty, setDifficulty] = useState('all');
  const [tag, setTag] = useState('all');
  const [status, setStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [daily, setDaily] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [problemsRes, solvedRes, bookmarksRes, dailyRes] = await Promise.all([
          axiosClient.get('/problem/getAllProblem'),
          user ? axiosClient.get('/problem/problemSolvedByUser').catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
          user ? axiosClient.get('/problem/bookmarks').catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
          axiosClient.get('/api/daily/today').catch(() => ({ data: {} }))
        ]);
        setProblems(problemsRes.data || []);
        setSolvedSet(new Set((solvedRes.data || []).map(p => p._id)));
        setBookmarkedSet(new Set((bookmarksRes.data || []).map(p => p._id)));
        setDaily(dailyRes.data?.daily || null);
      } catch { setProblems([]); }
      finally { setLoading(false); }
    };
    load();
  }, [user]);

  const filtered = useMemo(() => {
    return problems.filter(p => {
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      if (tag !== 'all' && p.tags !== tag) return false;
      if (status === 'solved' && !solvedSet.has(p._id)) return false;
      if (status === 'unsolved' && solvedSet.has(p._id)) return false;
      if (status === 'bookmarked' && !bookmarkedSet.has(p._id)) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!p.title.toLowerCase().includes(q) && !p.tags?.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [problems, difficulty, tag, status, searchQuery, solvedSet, bookmarkedSet]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const currentProblems = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  useEffect(() => { setCurrentPage(1); }, [difficulty, tag, status, searchQuery]);

  const resetFilters = useCallback(() => {
    setDifficulty('all'); setTag('all'); setStatus('all'); setSearchQuery('');
  }, []);

  const hasActiveFilters = difficulty !== 'all' || tag !== 'all' || status !== 'all' || searchQuery !== '';

  const stats = useMemo(() => {
    const easy = problems.filter(p => p.difficulty === 'easy').length;
    const medium = problems.filter(p => p.difficulty === 'medium').length;
    const hard = problems.filter(p => p.difficulty === 'hard').length;
    const easySolved = [...solvedSet].filter(id => problems.find(p => p._id === id && p.difficulty === 'easy')).length;
    const mediumSolved = [...solvedSet].filter(id => problems.find(p => p._id === id && p.difficulty === 'medium')).length;
    const hardSolved = [...solvedSet].filter(id => problems.find(p => p._id === id && p.difficulty === 'hard')).length;
    return { total: problems.length, solved: solvedSet.size, easy, medium, hard, easySolved, mediumSolved, hardSolved };
  }, [problems, solvedSet]);

  const pageNumbers = useMemo(() => {
    const pages = [];
    if (totalPages <= 7) { for (let i = 1; i <= totalPages; i++) pages.push(i); }
    else if (currentPage <= 3) { pages.push(1, 2, 3, 4, '...', totalPages); }
    else if (currentPage >= totalPages - 2) { pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages); }
    else { pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages); }
    return pages;
  }, [currentPage, totalPages]);

  const progressPercent = stats.total > 0 ? Math.round((stats.solved / stats.total) * 100) : 0;

  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />
      <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
        <div className="absolute w-[600px] h-[600px] rounded-full opacity-[0.04] blur-[150px] -top-40 -right-40" style={{ background: '#6366f1' }} />
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-[120px] bottom-0 -left-40" style={{ background: '#3b82f6' }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16">

        {/* ═══ HERO SECTION ═══ */}
        <div className="mb-10">
          <div className="flex flex-col lg:flex-row gap-8 mb-8">
            {/* Left: Welcome + Quick links */}
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold text-[#8888a0] tracking-wider uppercase mb-4"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <Zap className="h-3.5 w-3.5 text-[#6366f1]" />
                Welcome back, {user?.firstName || 'Coder'}
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mb-3">
                <span className="text-[#f0f0f5]">Master Your </span>
                <span className="gradient-text">DSA Skills</span>
              </h1>
              <p className="text-[#8888a0] text-base sm:text-lg max-w-xl mb-6">
                Solve problems, compete in contests, and level up your coding abilities.
              </p>

              {/* Quick action buttons */}
              <div className="flex flex-wrap gap-3">
                <Link to="/contests"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#f0f0f5] transition-all hover:scale-[1.02]"
                  style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
                  <Trophy size={16} className="text-[#f59e0b]" /> Contests
                </Link>
                <Link to="/multiplayer"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#f0f0f5] transition-all hover:scale-[1.02]"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <Swords size={16} className="text-[#ef4444]" /> Battle
                </Link>
                <Link to="/interview"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#f0f0f5] transition-all hover:scale-[1.02]"
                  style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                  <Mic size={16} className="text-[#6366f1]" /> Interview
                </Link>
                <Link to="/visualizer"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#f0f0f5] transition-all hover:scale-[1.02]"
                  style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>
                  <Brain size={16} className="text-[#22c55e]" /> Visualizer
                </Link>
              </div>
            </div>

            {/* Right: Stats dashboard */}
            <div className="lg:w-[380px] shrink-0">
              <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                {/* Circular progress */}
                <div className="flex items-center gap-5 mb-5">
                  <div className="relative w-20 h-20 shrink-0">
                    <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                      <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
                      <circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#progress-gradient)" strokeWidth="3"
                        strokeDasharray={`${progressPercent} ${100 - progressPercent}`} strokeLinecap="round" />
                      <defs>
                        <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#3b82f6" />
                          <stop offset="100%" stopColor="#8b5cf6" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold text-[#f0f0f5]">{progressPercent}%</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-[#f0f0f5]">{stats.solved}<span className="text-sm font-normal text-[#555566]">/{stats.total}</span></div>
                    <div className="text-xs text-[#8888a0]">Problems Solved</div>
                  </div>
                </div>

                {/* Difficulty breakdown */}
                <div className="space-y-3">
                  <DifficultyBar label="Easy" solved={stats.easySolved} total={stats.easy} color="#22c55e" />
                  <DifficultyBar label="Medium" solved={stats.mediumSolved} total={stats.medium} color="#f59e0b" />
                  <DifficultyBar label="Hard" solved={stats.hardSolved} total={stats.hard} color="#ef4444" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══ DAILY PROBLEM ═══ */}
        {daily && daily.problem && (
          <div onClick={() => window.location.href = `/problem/${daily.problem._id}`}
            className="rounded-2xl p-5 mb-6 cursor-pointer transition-all hover:scale-[1.005] relative overflow-hidden group"
            style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(236,72,153,0.08))', border: '1px solid rgba(245,158,11,0.2)' }}>
            <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-10 blur-2xl" style={{ background: '#f59e0b' }} />
            <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: 'linear-gradient(135deg, #f59e0b, #ec4899)' }}>
                  <Calendar size={22} className="text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#f59e0b' }}>Problem of the Day</span>
                    {daily.solvedByCurrentUser && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase"
                        style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e' }}>Solved</span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#f0f0f5]">{daily.problem.title}</h3>
                </div>
              </div>
              <div className="sm:ml-auto flex items-center gap-3 text-xs text-[#8888a0]">
                <span className="capitalize font-bold" style={{ color: daily.problem.difficulty === 'easy' ? '#22c55e' : daily.problem.difficulty === 'medium' ? '#f59e0b' : '#ef4444' }}>
                  {daily.problem.difficulty}
                </span>
                <span className="flex items-center gap-1"><Sparkles size={12} /> +{daily.bonusPoints} bonus</span>
                <span>· {daily.solvedBy} solved today</span>
                <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        )}

        {/* ═══ SEARCH + FILTERS ═══ */}
        <div className="rounded-2xl p-5 mb-6" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555566]" />
            <input type="text" placeholder="Search problems by title or tag..."
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-10 py-3 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-white/[0.06]">
                <X className="h-4 w-4 text-[#555566]" />
              </button>
            )}
          </div>

          {/* Filter rows */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2 flex-wrap flex-1">
              <span className="text-[10px] font-bold text-[#555566] uppercase tracking-widest shrink-0 w-16">Difficulty</span>
              {DIFFICULTIES.map(d => (
                <FilterChip key={d} label={d === 'all' ? 'All' : d.charAt(0).toUpperCase() + d.slice(1)}
                  active={difficulty === d} onClick={() => setDifficulty(d)}
                  color={d !== 'all' ? DIFF_COLORS[d]?.text : undefined} />
              ))}
            </div>
            <div className="hidden sm:block w-px h-6" style={{ background: 'rgba(255,255,255,0.08)' }} />
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold text-[#555566] uppercase tracking-widest shrink-0 w-16 sm:w-auto">Category</span>
              {TAGS.map(t => (
                <FilterChip key={t} label={TAG_LABELS[t]} active={tag === t} onClick={() => setTag(t)} />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold text-[#555566] uppercase tracking-widest shrink-0 w-16">Status</span>
              {STATUSES.map(s => (
                <FilterChip key={s} label={s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                  active={status === s} onClick={() => setStatus(s)} />
              ))}
              {hasActiveFilters && (
                <button onClick={resetFilters} className="ml-1 flex items-center gap-1 text-xs text-[#6366f1] hover:text-[#8b5cf6] transition-colors">
                  <X size={12} /> Clear
                </button>
              )}
            </div>
            <span className="text-xs text-[#555566] shrink-0">
              <strong className="text-[#8888a0]">{filtered.length}</strong> problems
            </span>
          </div>
        </div>

        {/* ═══ PROBLEM LIST ═══ */}
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
          </div>
        ) : currentProblems.length === 0 ? (
          <div className="rounded-2xl py-20 text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Search className="w-12 h-12 text-[#555566] mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold text-[#f0f0f5] mb-2">
              {hasActiveFilters ? 'No matching problems' : 'No problems yet'}
            </h3>
            <p className="text-sm text-[#555566] mb-5">{hasActiveFilters ? 'Try adjusting your filters.' : 'Check back soon for new challenges.'}</p>
            {hasActiveFilters && (
              <button onClick={resetFilters} className="px-5 py-2.5 rounded-xl text-sm font-medium text-white"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>Clear Filters</button>
            )}
          </div>
        ) : (
          <>
            {/* Table header — desktop */}
            <div className="hidden lg:grid grid-cols-12 gap-4 px-5 py-2.5 text-[10px] font-bold text-[#555566] uppercase tracking-widest mb-1">
              <div className="col-span-1">#</div>
              <div className="col-span-5">Problem</div>
              <div className="col-span-2">Difficulty</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-2 text-right">Status</div>
            </div>

            <div className="space-y-1.5">
              {currentProblems.map((problem, idx) => (
                <ProblemRow key={problem._id} problem={problem} solved={solvedSet.has(problem._id)}
                  index={(currentPage - 1) * PER_PAGE + idx + 1} />
              ))}
            </div>
          </>
        )}

        {/* ═══ PAGINATION ═══ */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <span className="text-xs text-[#555566]">
              Showing <strong className="text-[#8888a0]">{(currentPage - 1) * PER_PAGE + 1}-{Math.min(currentPage * PER_PAGE, filtered.length)}</strong> of <strong className="text-[#8888a0]">{filtered.length}</strong>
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
      </div>
    </div>
  );
}

/* ── Sub-components ── */

function DifficultyBar({ label, solved, total, color }) {
  const percent = total > 0 ? (solved / total) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs font-medium w-14 shrink-0" style={{ color }}>{label}</span>
      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${percent}%`, background: color }} />
      </div>
      <span className="text-xs font-bold text-[#8888a0] w-12 text-right tabular-nums">{solved}/{total}</span>
    </div>
  );
}

function FilterChip({ label, active, onClick, color }) {
  return (
    <button onClick={onClick}
      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
      style={active ? {
        background: color ? `${color}18` : 'rgba(99,102,241,0.15)',
        color: color || '#818cf8',
        border: `1px solid ${color ? `${color}35` : 'rgba(99,102,241,0.3)'}`,
      } : {
        background: 'rgba(255,255,255,0.03)',
        color: '#8888a0',
        border: '1px solid rgba(255,255,255,0.06)',
      }}>
      {label}
    </button>
  );
}

function ProblemRow({ problem, solved, index }) {
  const dc = DIFF_COLORS[problem.difficulty] || DIFF_COLORS.easy;
  return (
    <Link to={`/problem/${problem._id}`}
      className="group block rounded-xl p-4 sm:p-5 transition-all duration-200 hover:bg-white/[0.03]"
      style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.05)' }}>

      {/* Desktop */}
      <div className="hidden lg:grid grid-cols-12 gap-4 items-center">
        <div className="col-span-1">
          <span className="text-xs font-bold text-[#555566] tabular-nums">{index}</span>
        </div>
        <div className="col-span-5 flex items-center gap-3">
          {solved ? (
            <CheckCircle size={16} className="text-[#22c55e] shrink-0" />
          ) : (
            <div className="w-4 h-4 rounded-full shrink-0" style={{ border: '2px solid rgba(255,255,255,0.1)' }} />
          )}
          <span className="text-sm text-[#f0f0f5] font-medium group-hover:text-[#818cf8] transition-colors">{problem.title}</span>
        </div>
        <div className="col-span-2">
          <span className="inline-flex px-2.5 py-1 rounded-md text-[10px] font-bold capitalize" style={{ background: dc.bg, color: dc.text, border: `1px solid ${dc.border}` }}>
            {problem.difficulty}
          </span>
        </div>
        <div className="col-span-2">
          <span className="text-xs text-[#8888a0] capitalize">{TAG_LABELS[problem.tags] || problem.tags}</span>
        </div>
        <div className="col-span-2 flex justify-end">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6366f1] opacity-0 group-hover:opacity-100 transition-opacity">
            {solved ? 'Revisit' : 'Solve'} <ArrowRight size={14} />
          </span>
        </div>
      </div>

      {/* Mobile */}
      <div className="lg:hidden flex items-center gap-3">
        <div className="shrink-0">
          {solved ? (
            <CheckCircle size={16} className="text-[#22c55e]" />
          ) : (
            <div className="w-4 h-4 rounded-full" style={{ border: '2px solid rgba(255,255,255,0.1)' }} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-sm text-[#f0f0f5] font-medium block truncate group-hover:text-[#818cf8] transition-colors">{problem.title}</span>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold capitalize" style={{ background: dc.bg, color: dc.text }}>{problem.difficulty}</span>
            <span className="text-[10px] text-[#555566] capitalize">{TAG_LABELS[problem.tags] || problem.tags}</span>
          </div>
        </div>
        <ArrowRight size={14} className="text-[#555566] group-hover:text-[#818cf8] transition-colors shrink-0" />
      </div>
    </Link>
  );
}

function PaginationBtn({ children, active, disabled, onClick }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="h-9 min-w-9 px-2.5 rounded-lg text-sm font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center"
      style={active ? {
        background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: '#fff', boxShadow: '0 4px 12px rgba(99,102,241,0.3)',
      } : {
        background: 'rgba(255,255,255,0.03)', color: '#8888a0', border: '1px solid rgba(255,255,255,0.06)',
      }}>
      {children}
    </button>
  );
}

export default Homepage;
