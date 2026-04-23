import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import {
  Calendar, MapPin, Github, Linkedin, Globe, Trophy, Target, Flame,
  CheckCircle, Code, Edit, ArrowLeft, AlertCircle, BarChart3,
  ListChecks, Activity, Settings, Camera, Save, X, ChevronRight,
  BookOpen, Loader2, Award, Zap, Clock, TrendingUp, Hash, Mail, Crown
} from 'lucide-react';

const RANKS = ['No Rank', 'Newbie', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];
const RANK_COLORS = ['#555566', '#22c55e', '#3b82f6', '#f59e0b', '#f97316', '#ef4444'];
const RANK_ICONS = [Hash, Zap, Target, Award, Trophy, Crown];
const DIFF_COLORS = {
  easy: { text: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)' },
  medium: { text: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
  hard: { text: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)' }
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [activities, setActivities] = useState([]);
  const [badges, setBadges] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [saving, setSaving] = useState(false);
  const [editData, setEditData] = useState({ firstName: '', lastName: '', bio: '', location: '', website: '', githubUrl: '', linkedinUrl: '' });

  useEffect(() => { window.scrollTo(0, 0); fetchProfile(); }, []);

  // Keep editData in sync with profile whenever profile loads/updates
  useEffect(() => {
    if (profile) {
      setEditData({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        bio: profile.bio || '',
        location: profile.location || '',
        website: profile.website || '',
        githubUrl: profile.githubUrl || '',
        linkedinUrl: profile.linkedinUrl || ''
      });
    }
  }, [profile]);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const { data: profileRes } = await axiosClient.get('/profile/me');
      if (profileRes?.success && profileRes.user) {
        const u = profileRes.user;
        setProfile(u);
        const id = u._id;
        const [solvedRes, subRes, actRes, badgesRes] = await Promise.all([
          axiosClient.get(`/profile/${id}/solved-problems?limit=20`).catch(() => ({ data: {} })),
          axiosClient.get(`/profile/${id}/submissions?limit=10`).catch(() => ({ data: {} })),
          axiosClient.get(`/profile/${id}/activity?limit=15`).catch(() => ({ data: {} })),
          axiosClient.get(`/profile/${id}/achievements`).catch(() => ({ data: {} })),
        ]);
        setSolvedProblems(solvedRes.data?.solvedProblems || []);
        setSubmissions(subRes.data?.submissions || []);
        setActivities(actRes.data?.activities || []);
        setBadges(badgesRes.data?.badges || []);
      } else throw new Error('User not found');
    } catch {
      toast.error('Failed to load profile');
      navigate('/');
    } finally { setIsLoading(false); }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await axiosClient.put('/profile/update', editData);
      if (data.success) { toast.success('Profile updated'); fetchProfile(); setActiveTab('overview'); }
    } catch (e) { toast.error(e.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) return toast.error('File must be less than 3MB');
    try {
      const fd = new FormData(); fd.append('avatar', file);
      const { data } = await axiosClient.post('/profile/upload-avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (data.success) { toast.success('Avatar updated'); fetchProfile(); }
    } catch { toast.error('Upload failed'); }
  };

  const startEdit = () => setActiveTab('settings');

  const formatDate = (d) => {
    try { return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); }
    catch { return 'N/A'; }
  };

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center font-inter" style={{ background: '#0a0a0f' }}>
      <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
    </div>
  );

  if (!profile) return (
    <div className="min-h-screen flex items-center justify-center font-inter" style={{ background: '#0a0a0f' }}>
      <div className="rounded-2xl p-8 text-center max-w-sm" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <AlertCircle className="w-12 h-12 text-[#555566] mx-auto mb-3" />
        <h2 className="text-xl font-bold text-[#f0f0f5] mb-2">Profile Not Found</h2>
        <button onClick={() => navigate('/')} className="mt-4 px-5 py-2.5 rounded-xl text-sm font-medium text-white" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
          <ArrowLeft size={16} className="inline mr-1" /> Go Home
        </button>
      </div>
    </div>
  );

  const s = profile.stats || {};
  const RankIcon = RANK_ICONS[s.rank || 0];

  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />
      <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
        <div className="absolute w-[600px] h-[600px] rounded-full opacity-[0.04] blur-[150px] -top-40 -right-40" style={{ background: '#6366f1' }} />
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-[120px] bottom-0 -left-40" style={{ background: '#8b5cf6' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16">

        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-[#8888a0] hover:text-[#f0f0f5] transition-colors mb-6">
          <ArrowLeft size={16} /> Back
        </button>

        {/* ═══ HERO CARD ═══ */}
        <div className="rounded-3xl overflow-hidden mb-6 relative"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>

          {/* Gradient banner */}
          <div className="h-32 sm:h-40 relative"
            style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(99,102,241,0.15), rgba(139,92,246,0.15))' }}>
            <div className="absolute inset-0" style={{
              backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(99,102,241,0.2) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(139,92,246,0.15) 0%, transparent 50%)'
            }} />
          </div>

          <div className="px-6 sm:px-8 pb-6 -mt-16 sm:-mt-20 relative">
            <div className="flex flex-col sm:flex-row sm:items-end gap-5 mb-6">
              {/* Avatar */}
              <div className="relative group shrink-0">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden ring-4"
                  style={{ ringColor: '#0a0a0f', boxShadow: '0 10px 40px rgba(99,102,241,0.25)' }}>
                  <img src={profile.avatarUrl || `https://ui-avatars.com/api/?name=${profile.firstName}&background=6366f1&color=fff&size=256`}
                    alt="" className="w-full h-full object-cover" style={{ border: '4px solid #0a0a0f' }} />
                </div>
                <label htmlFor="avatar-upload" className="absolute inset-0 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  style={{ background: 'rgba(10,10,15,0.75)', border: '4px solid #0a0a0f' }}>
                  <Camera className="w-6 h-6 text-white" />
                </label>
                <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />

                {/* Rank badge on avatar */}
                {s.rank > 0 && (
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
                    style={{ background: RANK_COLORS[s.rank], border: '3px solid #0a0a0f' }}>
                    <RankIcon size={18} className="text-white" />
                  </div>
                )}
              </div>

              {/* Name + actions */}
              <div className="flex-1 min-w-0 sm:pb-2">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f0f0f5] truncate">{profile.fullName}</h1>
                  {profile.role === 'admin' && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider"
                      style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>
                      Admin
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  {profile.username && <span className="text-sm text-[#8888a0]">@{profile.username}</span>}
                  {s.rank > 0 && (
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider"
                      style={{ background: `${RANK_COLORS[s.rank]}15`, color: RANK_COLORS[s.rank], border: `1px solid ${RANK_COLORS[s.rank]}35` }}>
                      <RankIcon size={11} /> {RANKS[s.rank]}
                    </span>
                  )}
                </div>
              </div>

              <button onClick={startEdit}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#f0f0f5] transition-all hover:scale-[1.02] shrink-0"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <Edit size={14} /> Edit Profile
              </button>
            </div>

            {/* Bio + meta */}
            {profile.bio && <p className="text-sm text-[#c8c8d0] leading-relaxed mb-4 max-w-2xl">{profile.bio}</p>}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#8888a0]">
              {profile.emailId && (
                <span className="flex items-center gap-1.5"><Mail size={12} className="text-[#555566]" /> {profile.emailId}</span>
              )}
              {profile.location && (
                <span className="flex items-center gap-1.5"><MapPin size={12} className="text-[#555566]" /> {profile.location}</span>
              )}
              <span className="flex items-center gap-1.5"><Calendar size={12} className="text-[#555566]" /> Joined {formatDate(profile.createdAt)}</span>
            </div>

            {/* Social links */}
            {(profile.githubUrl || profile.linkedinUrl || profile.website) && (
              <div className="flex items-center gap-2 mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                {profile.githubUrl && <SocialBtn href={profile.githubUrl} icon={Github} label="GitHub" />}
                {profile.linkedinUrl && <SocialBtn href={profile.linkedinUrl} icon={Linkedin} label="LinkedIn" />}
                {profile.website && <SocialBtn href={profile.website} icon={Globe} label="Website" />}
              </div>
            )}
          </div>
        </div>

        {/* ═══ STATS GRID ═══ */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <StatCard icon={CheckCircle} label="Solved" value={s.totalSolved || 0} sub={`${s.acceptedSubmissions || 0} accepted`} color="#22c55e" />
          <StatCard icon={Target} label="Acceptance" value={`${s.acceptanceRate || 0}%`} sub={`${s.totalSubmissions || 0} total`} color="#3b82f6" />
          <StatCard icon={Flame} label="Streak" value={`${s.streak || 0}d`} sub="Keep it up!" color="#ef4444" />
          <StatCard icon={Trophy} label="Rank" value={RANKS[s.rank || 0]} sub={`Level ${s.rank || 0}`} color={RANK_COLORS[s.rank || 0]} />
        </div>

        {/* ═══ DIFFICULTY BREAKDOWN ═══ */}
        <div className="rounded-2xl p-5 mb-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg" style={{ background: 'rgba(99,102,241,0.15)' }}>
                <BarChart3 size={14} className="text-[#6366f1]" />
              </div>
              <h3 className="text-sm font-semibold text-[#f0f0f5]">Problems by Difficulty</h3>
            </div>
            <span className="text-xs text-[#555566]">Total: <strong className="text-[#8888a0]">{s.totalSolved || 0}</strong></span>
          </div>
          <div className="space-y-3">
            <DifficultyProgress label="Easy" solved={s.easySolved || 0} total={(s.easySolved || 0) + 30} color="#22c55e" />
            <DifficultyProgress label="Medium" solved={s.mediumSolved || 0} total={(s.mediumSolved || 0) + 50} color="#f59e0b" />
            <DifficultyProgress label="Hard" solved={s.hardSolved || 0} total={(s.hardSolved || 0) + 20} color="#ef4444" />
          </div>
        </div>

        {/* ═══ TABS + CONTENT ═══ */}
        <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex gap-1 p-3 overflow-x-auto" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <TabBtn active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={TrendingUp} label="Overview" />
            <TabBtn active={activeTab === 'achievements'} onClick={() => setActiveTab('achievements')} icon={Award} label="Achievements" />
            <TabBtn active={activeTab === 'solutions'} onClick={() => setActiveTab('solutions')} icon={ListChecks} label="Solutions" />
            <TabBtn active={activeTab === 'activity'} onClick={() => setActiveTab('activity')} icon={Activity} label="Activity" />
            <TabBtn active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={Settings} label="Settings" />
          </div>

          <div className="p-5">
            {/* Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-bold text-[#555566] uppercase tracking-widest mb-3">Recent Submissions</h3>
                  {submissions.length === 0 ? (
                    <EmptyMsg icon={Code} text="No submissions yet" sub="Solve your first problem to see it here" />
                  ) : (
                    <div className="space-y-2">
                      {submissions.slice(0, 5).map(sub => (
                        <div key={sub._id} className="flex items-center justify-between p-3 rounded-xl"
                          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                              style={{ background: sub.status === 'accepted' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)' }}>
                              {sub.status === 'accepted'
                                ? <CheckCircle size={14} className="text-[#22c55e]" />
                                : <X size={14} className="text-[#ef4444]" />}
                            </div>
                            <div className="min-w-0">
                              <span className="text-sm font-medium text-[#f0f0f5] block truncate">{sub.problemId?.title || 'Unknown Problem'}</span>
                              <span className="text-xs text-[#555566]">{sub.language} · {formatDate(sub.createdAt)}</span>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider shrink-0"
                            style={{ color: sub.status === 'accepted' ? '#22c55e' : '#ef4444' }}>
                            {sub.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Achievements */}
            {activeTab === 'achievements' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-bold text-[#555566] uppercase tracking-widest">
                    Badges ({badges.filter(b => b.earned).length}/{badges.length})
                  </h3>
                </div>
                {badges.length === 0 ? (
                  <EmptyMsg icon={Award} text="No achievements available" sub="Check back later" />
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {badges.map(b => (
                      <div key={b.id} className="rounded-xl p-4 text-center transition-all"
                        style={{
                          background: b.earned ? `${b.color}12` : 'rgba(255,255,255,0.015)',
                          border: `1px solid ${b.earned ? `${b.color}35` : 'rgba(255,255,255,0.05)'}`,
                          opacity: b.earned ? 1 : 0.4
                        }}>
                        <div className="text-3xl mb-2">{b.icon}</div>
                        <h4 className="text-sm font-bold text-[#f0f0f5] mb-1">{b.title}</h4>
                        <p className="text-[10px] text-[#555566] leading-tight">{b.description}</p>
                        {b.earned && (
                          <div className="mt-2 inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider"
                            style={{ background: `${b.color}20`, color: b.color }}>
                            Earned
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Solutions */}
            {activeTab === 'solutions' && (
              <div>
                <h3 className="text-xs font-bold text-[#555566] uppercase tracking-widest mb-3">Solved Problems ({solvedProblems.length})</h3>
                {solvedProblems.length === 0 ? (
                  <EmptyMsg icon={BookOpen} text="No problems solved yet" sub="Start solving to see them here" />
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2">
                    {solvedProblems.map(p => {
                      const dc = DIFF_COLORS[p.difficulty] || DIFF_COLORS.easy;
                      return (
                        <div key={p._id} onClick={() => navigate(`/problem/${p._id}`)}
                          className="group flex items-center justify-between gap-3 p-3 rounded-xl cursor-pointer transition-all hover:bg-white/[0.02]"
                          style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <CheckCircle size={14} className="text-[#22c55e] shrink-0" />
                            <span className="text-sm font-medium text-[#f0f0f5] truncate group-hover:text-[#818cf8] transition-colors">{p.title}</span>
                          </div>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0"
                            style={{ background: dc.bg, color: dc.text }}>{p.difficulty}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Activity */}
            {activeTab === 'activity' && (
              <div>
                <h3 className="text-xs font-bold text-[#555566] uppercase tracking-widest mb-3">Recent Activity</h3>
                {activities.length === 0 ? (
                  <EmptyMsg icon={Activity} text="No recent activity" sub="Your submissions will appear here" />
                ) : (
                  <div className="space-y-0">
                    {activities.map((a, i) => (
                      <div key={i} className="flex items-start gap-3 py-3" style={{ borderBottom: i < activities.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                          style={{ background: a.status === 'accepted' ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.04)' }}>
                          {a.status === 'accepted' ? <CheckCircle size={13} className="text-[#22c55e]" /> : <Clock size={13} className="text-[#8888a0]" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-sm text-[#f0f0f5] block">{a.message || a.description || a.title}</span>
                          <div className="flex items-center gap-3 text-[10px] text-[#555566] mt-0.5">
                            {a.language && <span>{a.language}</span>}
                            {a.runtime && <span>{a.runtime.toFixed(2)}s</span>}
                            <span>{formatDate(a.time || a.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Settings */}
            {activeTab === 'settings' && (
              <div className="max-w-xl">
                <h3 className="text-xs font-bold text-[#555566] uppercase tracking-widest mb-4">Edit Profile</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <FormField label="First Name" value={editData.firstName} onChange={v => setEditData({ ...editData, firstName: v })} />
                    <FormField label="Last Name" value={editData.lastName} onChange={v => setEditData({ ...editData, lastName: v })} />
                  </div>
                  <FormField label="Bio" value={editData.bio} onChange={v => setEditData({ ...editData, bio: v })} textarea placeholder="Tell us about yourself..." />
                  <FormField label="Location" value={editData.location} onChange={v => setEditData({ ...editData, location: v })} placeholder="City, Country" />
                  <FormField label="Website" value={editData.website} onChange={v => setEditData({ ...editData, website: v })} placeholder="https://yourwebsite.com" />
                  <div className="grid grid-cols-2 gap-3">
                    <FormField label="GitHub" value={editData.githubUrl} onChange={v => setEditData({ ...editData, githubUrl: v })} placeholder="https://github.com/..." />
                    <FormField label="LinkedIn" value={editData.linkedinUrl} onChange={v => setEditData({ ...editData, linkedinUrl: v })} placeholder="https://linkedin.com/in/..." />
                  </div>
                  <div className="flex gap-3 pt-3">
                    <button onClick={handleSaveProfile} disabled={saving}
                      className="btn-shimmer flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 disabled:opacity-40"
                      style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                      {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save Changes
                    </button>
                    <button onClick={() => setActiveTab('overview')} disabled={saving}
                      className="px-5 py-2.5 rounded-xl text-sm font-medium text-[#8888a0] disabled:opacity-40"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Sub-components ── */

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="rounded-2xl p-4 relative overflow-hidden group" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full opacity-0 group-hover:opacity-20 blur-2xl transition-opacity" style={{ background: color }} />
      <div className="relative">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] text-[#555566] uppercase tracking-widest font-semibold">{label}</span>
          <div className="p-1.5 rounded-lg" style={{ background: `${color}15` }}>
            <Icon size={13} style={{ color }} />
          </div>
        </div>
        <p className="text-xl sm:text-2xl font-bold text-[#f0f0f5] mb-0.5">{value}</p>
        {sub && <p className="text-[10px] text-[#555566]">{sub}</p>}
      </div>
    </div>
  );
}

function DifficultyProgress({ label, solved, total, color }) {
  const percent = total > 0 ? (solved / total) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs font-semibold w-14 shrink-0" style={{ color }}>{label}</span>
      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${percent}%`, background: `linear-gradient(90deg, ${color}, ${color}cc)` }} />
      </div>
      <span className="text-xs font-bold text-[#8888a0] w-16 text-right tabular-nums">{solved} <span className="text-[#555566]">/ {total}</span></span>
    </div>
  );
}

function TabBtn({ active, onClick, icon: Icon, label }) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap"
      style={active ? {
        background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)'
      } : {
        color: '#8888a0', border: '1px solid transparent'
      }}>
      <Icon size={14} /> {label}
    </button>
  );
}

function SocialBtn({ href, icon: Icon, label }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#8888a0] hover:text-[#f0f0f5] transition-colors"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <Icon size={12} /> {label}
    </a>
  );
}

function EmptyMsg({ icon: Icon, text, sub }) {
  return (
    <div className="text-center py-12 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '2px dashed rgba(255,255,255,0.06)' }}>
      <Icon className="w-10 h-10 text-[#555566] mx-auto mb-3 opacity-50" />
      <p className="text-sm font-medium text-[#8888a0] mb-1">{text}</p>
      {sub && <p className="text-xs text-[#555566]">{sub}</p>}
    </div>
  );
}

function FormField({ label, value, onChange, placeholder, textarea }) {
  const cls = "w-full px-4 py-3 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none transition-all focus:ring-2 focus:ring-[#6366f1]/40";
  const style = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' };
  return (
    <div>
      <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">{label}</label>
      {textarea
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={`${cls} min-h-[100px] resize-none`} style={style} />
        : <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={cls} style={style} />}
    </div>
  );
}
