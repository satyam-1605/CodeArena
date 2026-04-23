import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import { Trophy, Medal, Award, Loader2, TrendingUp, Crown, Flame } from 'lucide-react';

function LeaderboardPage() {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [currentUserRank, setCurrentUserRank] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { window.scrollTo(0, 0); fetchLeaderboard(); }, []);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get('/api/leaderboard?limit=100');
      setLeaderboard(data.leaderboard || []);
      setCurrentUserRank(data.currentUserRank || null);
    } catch {}
    finally { setLoading(false); }
  };

  const topThree = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />
      <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.04] blur-[120px] -top-40 -right-40" style={{ background: '#f59e0b' }} />
        <div className="absolute w-[400px] h-[400px] rounded-full opacity-[0.03] blur-[100px] bottom-0 -left-40" style={{ background: '#6366f1' }} />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-24 pb-16">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold text-[#8888a0] tracking-wider uppercase mb-4"
            style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
            <Trophy className="h-3.5 w-3.5 text-[#f59e0b]" />
            Global Leaderboard
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight mb-3">
            <span className="text-[#f0f0f5]">Top </span>
            <span className="gradient-text">Coders</span>
          </h1>
          <p className="text-sm text-[#8888a0]">Ranked by score · Easy ×10 · Medium ×30 · Hard ×70</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-[#f59e0b]" />
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="rounded-2xl py-20 text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Trophy className="w-12 h-12 text-[#555566] mx-auto mb-3 opacity-50" />
            <h3 className="text-base font-semibold text-[#f0f0f5] mb-1">No rankings yet</h3>
            <p className="text-sm text-[#555566]">Be the first to solve a problem and claim #1!</p>
          </div>
        ) : (
          <>
            {/* Podium — top 3 */}
            {topThree.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {topThree.map((u, i) => <PodiumCard key={u._id} user={u} rank={i + 1} onClick={() => navigate(`/profile/${u._id}`)} />)}
              </div>
            )}

            {/* Current user's rank (if not in top 100) */}
            {currentUserRank && currentUserRank.rank > 100 && (
              <div className="rounded-2xl p-4 mb-6 flex items-center gap-4"
                style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.25)' }}>
                <div className="text-lg font-bold text-[#818cf8] w-12 text-center">#{currentUserRank.rank}</div>
                <div className="flex-1 flex items-center gap-3">
                  <img src={currentUserRank.avatar || `https://ui-avatars.com/api/?name=${currentUserRank.firstName}&background=6366f1&color=fff`}
                    alt="" className="w-10 h-10 rounded-lg object-cover" />
                  <div>
                    <span className="text-sm font-medium text-[#f0f0f5]">{currentUserRank.firstName} (You)</span>
                    <div className="text-xs text-[#8888a0]">{currentUserRank.totalSolved} solved</div>
                  </div>
                </div>
                <div className="text-sm font-bold text-[#818cf8]">{currentUserRank.score} pts</div>
              </div>
            )}

            {/* Rest of the list */}
            <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="grid grid-cols-12 gap-4 px-5 py-3 text-[10px] font-bold text-[#555566] uppercase tracking-widest"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="col-span-1">Rank</div>
                <div className="col-span-5">User</div>
                <div className="col-span-2 text-center hidden sm:block">Solved</div>
                <div className="col-span-2 text-center hidden sm:block">Badges</div>
                <div className="col-span-6 sm:col-span-2 text-right">Score</div>
              </div>

              <div>
                {(rest.length > 0 ? rest : leaderboard).map((u) => {
                  if (topThree.includes(u) && rest.length > 0) return null;
                  return <LeaderRow key={u._id} user={u} isCurrent={currentUserRank?._id === u._id} onClick={() => navigate(`/profile/${u._id}`)} />;
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function PodiumCard({ user, rank, onClick }) {
  const configs = {
    1: { icon: Crown, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', glow: 'rgba(245,158,11,0.2)' },
    2: { icon: Trophy, color: '#94a3b8', bg: 'rgba(148,163,184,0.1)', border: 'rgba(148,163,184,0.3)', glow: 'rgba(148,163,184,0.15)' },
    3: { icon: Medal, color: '#b45309', bg: 'rgba(180,83,9,0.1)', border: 'rgba(180,83,9,0.3)', glow: 'rgba(180,83,9,0.15)' }
  };
  const c = configs[rank];
  const Icon = c.icon;

  return (
    <div onClick={onClick}
      className="rounded-2xl p-5 cursor-pointer transition-all hover:scale-[1.02]"
      style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: `0 8px 32px ${c.glow}` }}>
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: c.color }}>
          <Icon size={20} className="text-white" />
        </div>
        <span className="text-3xl font-extrabold" style={{ color: c.color }}>#{rank}</span>
      </div>
      <div className="flex items-center gap-3 mb-3">
        <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.firstName}&background=6366f1&color=fff&size=64`}
          alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-[#f0f0f5] truncate">{user.firstName} {user.lastName || ''}</h3>
          {user.username && <span className="text-xs text-[#8888a0]">@{user.username}</span>}
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="text-xs text-[#8888a0]">{user.totalSolved} solved</div>
        <div className="text-lg font-bold" style={{ color: c.color }}>{user.score} pts</div>
      </div>
    </div>
  );
}

function LeaderRow({ user, isCurrent, onClick }) {
  return (
    <div onClick={onClick}
      className="grid grid-cols-12 gap-4 px-5 py-3.5 items-center cursor-pointer transition-colors hover:bg-white/[0.02]"
      style={{
        borderBottom: '1px solid rgba(255,255,255,0.04)',
        background: isCurrent ? 'rgba(99,102,241,0.06)' : 'transparent'
      }}>
      <div className="col-span-1">
        <span className="text-sm font-bold text-[#8888a0] tabular-nums">#{user.rank}</span>
      </div>
      <div className="col-span-5 flex items-center gap-3 min-w-0">
        <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.firstName}&background=6366f1&color=fff`}
          alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
        <div className="min-w-0">
          <span className="text-sm font-medium text-[#f0f0f5] truncate block">
            {user.firstName} {user.lastName || ''}
            {isCurrent && <span className="ml-2 text-[10px] font-bold text-[#818cf8] uppercase">You</span>}
          </span>
          {user.username && <span className="text-xs text-[#555566] block">@{user.username}</span>}
        </div>
      </div>
      <div className="col-span-2 text-center hidden sm:block">
        <span className="text-sm font-medium text-[#8888a0]">{user.totalSolved}</span>
      </div>
      <div className="col-span-2 text-center hidden sm:block">
        <span className="text-sm font-medium text-[#8888a0]">{user.badges}</span>
      </div>
      <div className="col-span-6 sm:col-span-2 text-right">
        <span className="text-sm font-bold text-[#818cf8]">{user.score}</span>
      </div>
    </div>
  );
}

export default LeaderboardPage;
