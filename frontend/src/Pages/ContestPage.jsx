import React, { useEffect, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import Navbar from '../components/Navbar';
import {
  Trophy, Clock, Users, ArrowRight, ArrowLeft, Loader2,
  AlertCircle, Zap, Calendar, Hash, CheckCircle, XCircle
} from 'lucide-react';
import { useCountdown } from '../hooks/useCountdown';
import axiosClient from '../utils/axiosClient';
import { toast } from 'sonner';

const STATUS_STYLES = {
  Ongoing: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)', label: 'Live' },
  Upcoming: { color: '#3b82f6', bg: 'rgba(59,130,246,0.1)', border: 'rgba(59,130,246,0.2)', label: 'Upcoming' },
  Finished: { color: '#8888a0', bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.08)', label: 'Ended' }
};

const DIFF_COLORS = {
  easy: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)' },
  medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
  hard: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)' }
};

/* ── Sub-components ── */

const ContestCard = ({ contest, currentUserId, onRegister, onSelect }) => {
  const isLive = contest.status === 'Ongoing';
  const isFinished = contest.status === 'Finished';
  const isUpcoming = contest.status === 'Upcoming';
  const isRegistered = contest.participants?.some(p => p.user?._id === currentUserId);
  const participantCount = contest.participants?.length || 0;
  const st = STATUS_STYLES[contest.status] || STATUS_STYLES.Upcoming;
  const fillPercent = Math.min((participantCount / (contest.capacity || 1)) * 100, 100);

  const getDuration = () => {
    const hours = Math.round((new Date(contest.endTime) - new Date(contest.startTime)) / (1000 * 60 * 60) * 10) / 10;
    return hours >= 1 ? `${hours}h` : `${Math.round(hours * 60)}m`;
  };

  const borderColor = isLive ? 'rgba(34,197,94,0.25)' : isRegistered ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.06)';

  return (
    <div onClick={() => onSelect(contest)}
      className="rounded-2xl cursor-pointer transition-all duration-300 hover:scale-[1.01] relative overflow-hidden group"
      style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${borderColor}`, backdropFilter: 'blur(20px)' }}>

      {/* Top accent line */}
      <div className="h-1 w-full" style={{ background: isLive ? 'linear-gradient(90deg, #22c55e, #06b6d4)' : isRegistered ? 'linear-gradient(90deg, #6366f1, #8b5cf6)' : 'linear-gradient(90deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))' }} />

      <div className="p-6">
        {/* Header row: title + status + registered badge */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 mb-1">
              <h3 className="text-xl font-bold text-[#f0f0f5] group-hover:text-[#818cf8] transition-colors truncate">{contest.title}</h3>
              {isRegistered && (
                <span className="shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider"
                  style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.2)' }}>
                  <CheckCircle size={10} /> Registered
                </span>
              )}
            </div>
            <p className="text-sm text-[#8888a0] line-clamp-2 leading-relaxed">{contest.description}</p>
          </div>
          <span className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider"
            style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
            {isLive && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#ef4444' }} />}
            {st.label}
          </span>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex items-center gap-1.5 text-[10px] text-[#555566] uppercase tracking-wider mb-1">
              <Calendar size={10} /> Date
            </div>
            <span className="text-sm font-semibold text-[#f0f0f5]">
              {new Date(contest.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          </div>
          <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex items-center gap-1.5 text-[10px] text-[#555566] uppercase tracking-wider mb-1">
              <Clock size={10} /> Duration
            </div>
            <span className="text-sm font-semibold text-[#f0f0f5]">{getDuration()}</span>
          </div>
          <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex items-center gap-1.5 text-[10px] text-[#555566] uppercase tracking-wider mb-1">
              <Hash size={10} /> Problems
            </div>
            <span className="text-sm font-semibold text-[#f0f0f5]">{contest.problems?.length || 0}</span>
          </div>
          <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex items-center gap-1.5 text-[10px] text-[#555566] uppercase tracking-wider mb-1">
              <Users size={10} /> Spots
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#f0f0f5]">{participantCount}/{contest.capacity}</span>
            </div>
          </div>
        </div>

        {/* Capacity bar */}
        <div className="mb-5">
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width: `${fillPercent}%`, background: fillPercent > 80 ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'linear-gradient(90deg, #3b82f6, #6366f1)' }} />
          </div>
          <div className="flex justify-between mt-1.5 text-[10px] text-[#555566]">
            <span>{participantCount} registered</span>
            <span>{Math.max(0, contest.capacity - participantCount)} spots left</span>
          </div>
        </div>

        {/* Action button */}
        <div onClick={(e) => e.stopPropagation()}>
          {isLive && isRegistered && (
            <button onClick={() => onSelect(contest)}
              className="btn-shimmer w-full py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 shadow-lg shadow-green-500/20 transition-all hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg, #22c55e, #06b6d4)' }}>
              Enter Contest <ArrowRight size={16} />
            </button>
          )}
          {isLive && !isRegistered && (
            <div className="w-full py-3 rounded-xl text-sm font-medium text-[#555566] text-center"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
              Registration closed — contest is live
            </div>
          )}
          {isUpcoming && !isRegistered && (
            <button onClick={() => onRegister(contest._id)}
              className="btn-shimmer w-full py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition-all hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1, #8b5cf6)' }}>
              Register Now <ArrowRight size={16} />
            </button>
          )}
          {isUpcoming && isRegistered && (
            <div className="w-full py-3 rounded-xl text-sm font-medium text-[#22c55e] text-center flex items-center justify-center gap-2"
              style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.15)' }}>
              <CheckCircle size={16} /> You're registered — see you at the contest!
            </div>
          )}
          {isFinished && (
            <button onClick={() => onSelect(contest)}
              className="w-full py-3 rounded-xl text-sm font-medium text-[#8888a0] flex items-center justify-center gap-2 transition-all hover:text-[#f0f0f5] hover:bg-white/[0.04]"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              View Results & Leaderboard <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const LeaderboardRow = ({ rank, entry, currentUserId }) => {
  const isCurrentUser = entry.user?._id === currentUserId;
  const username = entry.user?.username || `${entry.user?.firstName || ''} ${entry.user?.lastName || ''}`.trim();
  const trophyColors = { 1: '#f59e0b', 2: '#94a3b8', 3: '#b45309' };

  return (
    <div className="flex items-center px-5 py-3.5 transition-colors hover:bg-white/[0.02]"
      style={{
        borderBottom: '1px solid rgba(255,255,255,0.04)',
        background: isCurrentUser ? 'rgba(99,102,241,0.04)' : 'transparent'
      }}>
      <div className="w-12 font-bold text-[#555566] flex items-center gap-1.5 text-sm">
        #{rank}
        {trophyColors[rank] && <Trophy size={14} style={{ color: trophyColors[rank] }} />}
      </div>
      <div className="flex-1 text-sm font-medium text-[#f0f0f5] flex items-center gap-2">
        {username}
        {isCurrentUser && (
          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
            style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8' }}>You</span>
        )}
      </div>
      <div className="w-16 text-center text-xs font-medium text-[#8888a0]">{entry.problemsSolved}</div>
      <div className="w-20 text-right text-sm font-bold text-[#818cf8]">{entry.score}</div>
    </div>
  );
};

const LiveBanner = ({ contest, onSelect }) => {
  const secondsRemaining = Math.max(0, Math.floor((new Date(contest.endTime) - Date.now()) / 1000));
  const { secondsLeft, startCountdown } = useCountdown(secondsRemaining);
  useEffect(() => { startCountdown(); }, []);

  const formatTime = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  return (
    <div className="rounded-2xl p-8 mb-8 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(99,102,241,0.15))', border: '1px solid rgba(99,102,241,0.2)' }}>
      <div className="absolute top-0 right-0 -mt-16 -mr-16 opacity-[0.04]">
        <Trophy size={240} />
      </div>
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <div className="flex items-center gap-2 mb-3 justify-center md:justify-start">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            <span className="text-xs font-bold text-red-400 uppercase tracking-widest">Live Now</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#f0f0f5] mb-2">{contest.title}</h2>
          <p className="text-sm text-[#8888a0] mb-4 max-w-lg">{contest.description}</p>
          <div className="inline-flex px-5 py-2.5 rounded-xl font-jetbrains text-2xl font-bold text-[#f0f0f5] tracking-wider"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
            {formatTime(secondsLeft)}
          </div>
        </div>
        <button onClick={() => onSelect(contest)}
          className="btn-shimmer px-8 py-4 rounded-xl text-base font-bold text-white shadow-lg shadow-indigo-500/30 transition-all hover:scale-[1.03] shrink-0"
          style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1, #8b5cf6)' }}>
          Enter Contest
        </button>
      </div>
    </div>
  );
};

const ContestDetail = ({ contest, leaderboard, leaderboardLoading, currentUser }) => {
  const st = STATUS_STYLES[contest.status] || STATUS_STYLES.Upcoming;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Contest Info */}
      <div className="lg:col-span-2 space-y-5">
        <div className="glass rounded-2xl p-6">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <h1 className="text-2xl font-bold text-[#f0f0f5]">{contest.title}</h1>
            <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider"
              style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
              {contest.status}
            </span>
          </div>
          <p className="text-sm text-[#8888a0] mb-5 leading-relaxed">{contest.description}</p>
          <div className="flex flex-wrap gap-4 text-xs text-[#555566]">
            <span><strong className="text-[#8888a0]">Start:</strong> {new Date(contest.startTime).toLocaleString()}</span>
            <span><strong className="text-[#8888a0]">End:</strong> {new Date(contest.endTime).toLocaleString()}</span>
            <span><strong className="text-[#8888a0]">Participants:</strong> {contest.participants?.length || 0}/{contest.capacity}</span>
          </div>
        </div>

        {/* Problems */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2.5 p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="p-2 rounded-lg" style={{ background: 'rgba(99,102,241,0.15)' }}>
              <Hash size={14} className="text-[#6366f1]" />
            </div>
            <span className="text-sm font-semibold text-[#f0f0f5]">Problems</span>
            <span className="ml-auto text-xs text-[#555566]">{contest.problems?.length || 0} total</span>
          </div>
          <div className="p-4">
            {contest.problems?.length > 0 ? (
              <div className="space-y-2">
                {contest.problems.map((problem, i) => {
                  const dc = DIFF_COLORS[problem.difficulty] || DIFF_COLORS.easy;
                  return (
                    <div key={problem._id} className="flex items-center justify-between p-4 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-[#818cf8]"
                          style={{ background: 'rgba(99,102,241,0.12)' }}>
                          {i + 1}
                        </span>
                        <span className="text-sm font-medium text-[#f0f0f5]">{problem.title}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                        style={{ background: dc.bg, color: dc.color, border: `1px solid ${dc.border}` }}>
                        {problem.difficulty}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-10">
                <AlertCircle className="w-8 h-8 text-[#555566] mx-auto mb-2" />
                <p className="text-sm text-[#555566]">No problems assigned yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="lg:col-span-1">
        <div className="glass rounded-2xl overflow-hidden sticky top-24">
          <div className="flex items-center gap-2.5 p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="p-2 rounded-lg" style={{ background: 'rgba(245,158,11,0.15)' }}>
              <Trophy size={14} className="text-[#f59e0b]" />
            </div>
            <span className="text-sm font-semibold text-[#f0f0f5]">Leaderboard</span>
          </div>

          <div className="flex text-[10px] font-bold text-[#555566] uppercase tracking-widest px-5 py-2.5"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="w-12">Rank</div>
            <div className="flex-1">User</div>
            <div className="w-16 text-center">Solved</div>
            <div className="w-20 text-right">Score</div>
          </div>

          <div className="max-h-[500px] overflow-y-auto">
            {leaderboardLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-[#6366f1]" />
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-8 h-8 text-[#555566] mx-auto mb-2 opacity-50" />
                <p className="text-xs text-[#555566]">No participants yet</p>
              </div>
            ) : (
              leaderboard.map((entry) => (
                <LeaderboardRow key={entry.rank} rank={entry.rank} entry={entry} currentUserId={currentUser?._id} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Main Page ── */

const ContestPage = () => {
  const currentUser = useSelector(state => state.auth.user);
  const [contests, setContests] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedContest, setSelectedContest] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const fetchContests = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const res = await axiosClient.get('/api/contests', { params });
      setContests(res.data.contests);
      setPagination(res.data.pagination);
    } catch { toast.error('Failed to load contests'); }
    finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { fetchContests(); }, [fetchContests]);

  const fetchLeaderboard = async (contestId) => {
    setLeaderboardLoading(true);
    try {
      const res = await axiosClient.get(`/api/contests/${contestId}/leaderboard`);
      setLeaderboard(res.data.leaderboard);
    } catch { setLeaderboard([]); }
    finally { setLeaderboardLoading(false); }
  };

  const handleRegister = async (contestId) => {
    try {
      await axiosClient.post(`/api/contests/${contestId}/register`);
      toast.success('Registered successfully!');
      fetchContests(pagination.page);
      if (selectedContest?._id === contestId) fetchLeaderboard(contestId);
    } catch (err) { toast.error(err.response?.data?.error || 'Registration failed'); }
  };

  const handleSelectContest = (contest) => {
    setSelectedContest(contest);
    fetchLeaderboard(contest._id);
    window.scrollTo(0, 0);
  };

  const liveContest = contests.find(c => c.status === 'Ongoing');
  const FILTERS = ['', 'Upcoming', 'Ongoing', 'Finished'];

  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />
      <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-[120px] -top-40 -right-40" style={{ background: '#6366f1' }} />
        <div className="absolute w-[400px] h-[400px] rounded-full opacity-[0.03] blur-[100px] bottom-0 -left-40" style={{ background: '#3b82f6' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16">

        {/* Back button */}
        {selectedContest && (
          <button onClick={() => setSelectedContest(null)}
            className="flex items-center gap-1.5 text-sm text-[#8888a0] hover:text-[#f0f0f5] transition-colors mb-6">
            <ArrowLeft size={16} /> Back to Contests
          </button>
        )}

        {/* Detail view */}
        {selectedContest ? (
          <ContestDetail contest={selectedContest} leaderboard={leaderboard} leaderboardLoading={leaderboardLoading} currentUser={currentUser} />
        ) : (
          <>
            {/* Header */}
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold text-[#8888a0] tracking-wider uppercase mb-4"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <Trophy className="h-3.5 w-3.5 text-[#f59e0b]" />
                Contests
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight mb-3">
                <span className="text-[#f0f0f5]">Coding </span>
                <span className="gradient-text">Competitions</span>
              </h1>
              <p className="text-[#8888a0] text-base max-w-lg">
                Compete with others, climb the leaderboard, and prove your skills.
              </p>
            </div>

            {/* Live banner */}
            {liveContest && <LiveBanner contest={liveContest} onSelect={handleSelectContest} />}

            {/* Filter tabs */}
            <div className="flex items-center gap-2 mb-6">
              {FILTERS.map(status => (
                <button key={status} onClick={() => setStatusFilter(status)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                  style={statusFilter === status ? {
                    background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)'
                  } : {
                    background: 'rgba(255,255,255,0.03)', color: '#8888a0', border: '1px solid rgba(255,255,255,0.06)'
                  }}>
                  {status || 'All'}
                </button>
              ))}
            </div>

            {/* Contest list */}
            {loading ? (
              <div className="flex justify-center py-24">
                <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
              </div>
            ) : contests.length === 0 ? (
              <div className="glass rounded-2xl py-20 text-center">
                <AlertCircle className="w-12 h-12 text-[#555566] mx-auto mb-3 opacity-50" />
                <h3 className="text-lg font-semibold text-[#f0f0f5] mb-1">No contests found</h3>
                <p className="text-sm text-[#555566]">Check back later for new competitions.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {contests.map(contest => (
                  <ContestCard key={contest._id} contest={contest} currentUserId={currentUser?._id}
                    onRegister={handleRegister} onSelect={handleSelectContest} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center gap-2 mt-10 pt-8" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                {Array.from({ length: pagination.pages }, (_, i) => (
                  <button key={i} onClick={() => fetchContests(i + 1)}
                    className="h-10 min-w-10 px-3 rounded-xl text-sm font-medium transition-all"
                    style={pagination.page === i + 1 ? {
                      background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: '#fff', boxShadow: '0 4px 12px rgba(99,102,241,0.3)'
                    } : {
                      background: 'rgba(255,255,255,0.03)', color: '#8888a0', border: '1px solid rgba(255,255,255,0.06)'
                    }}>
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ContestPage;
