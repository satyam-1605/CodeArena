import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import {
  Calendar, MapPin, Github, Linkedin, Globe, Trophy, Target, Flame,
  CheckCircle, Code, Edit, ArrowLeft, AlertCircle, BarChart3,
  ListChecks, Activity, Settings, Camera, Save, X, ChevronRight,
  BookOpen, Loader2
} from 'lucide-react';

const RANKS = ['No Rank', 'Newbie', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];
const RANK_COLORS = ['#555566', '#22c55e', '#3b82f6', '#f59e0b', '#f97316', '#ef4444'];
const DIFF_COLORS = { easy: '#22c55e', medium: '#f59e0b', hard: '#ef4444' };

const TabBtn = ({ active, onClick, icon: Icon, label }) => (
  <button onClick={onClick}
    className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap"
    style={active
      ? { background: 'rgba(99,102,241,0.12)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.25)' }
      : { color: '#8888a0', border: '1px solid transparent' }
    }>
    <Icon size={15} /> {label}
  </button>
);

export default function ProfilePage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ firstName: '', lastName: '', bio: '', location: '', website: '', githubUrl: '', linkedinUrl: '' });

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const { data: profileRes } = await axiosClient.get('/profile/me');
      if (profileRes?.success && profileRes.user) {
        const u = profileRes.user;
        setProfile(u);
        const id = u._id;
        const [solvedRes, subRes, actRes] = await Promise.all([
          axiosClient.get(`/profile/${id}/solved-problems?limit=10`).catch(() => ({ data: {} })),
          axiosClient.get(`/profile/${id}/submissions?limit=5`).catch(() => ({ data: {} })),
          axiosClient.get(`/profile/${id}/activity?limit=10`).catch(() => ({ data: {} })),
        ]);
        setSolvedProblems(solvedRes.data?.solvedProblems || []);
        setSubmissions(subRes.data?.submissions || []);
        setActivities(actRes.data?.activities || []);
      } else throw new Error('User not found');
    } catch (e) {
      toast.error('Failed to load profile');
      navigate('/');
    } finally { setIsLoading(false); }
  };

  const handleSaveProfile = async () => {
    try {
      const { data } = await axiosClient.put('/profile/update', editData);
      if (data.success) { toast.success('Profile updated'); setIsEditing(false); fetchProfile(); }
    } catch (e) { toast.error(e.response?.data?.message || 'Update failed'); }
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

  const formatDate = (d) => { try { return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); } catch { return 'N/A'; } };

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center font-inter" style={{ background: '#0a0a0f' }}>
      <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
    </div>
  );

  if (!profile) return (
    <div className="min-h-screen flex items-center justify-center font-inter" style={{ background: '#0a0a0f' }}>
      <div className="glass rounded-2xl p-8 text-center max-w-sm">
        <AlertCircle className="w-12 h-12 text-[#555566] mx-auto mb-3" />
        <h2 className="text-xl font-bold text-[#f0f0f5] mb-2">Profile Not Found</h2>
        <button onClick={() => navigate('/')} className="mt-4 px-5 py-2.5 rounded-xl text-sm font-medium text-white" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
          <ArrowLeft size={16} className="inline mr-1" /> Go Home
        </button>
      </div>
    </div>
  );

  const s = profile.stats || {};

  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-[120px] -top-40 -right-40" style={{ background: '#6366f1' }} />
        <div className="absolute w-[400px] h-[400px] rounded-full opacity-[0.03] blur-[100px] bottom-0 -left-40" style={{ background: '#8b5cf6' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-[#8888a0] hover:text-[#f0f0f5] transition-colors mb-6">
          <ArrowLeft size={16} /> Back
        </button>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* ── LEFT: Profile Card ── */}
          <div className="lg:w-[320px] shrink-0 space-y-5">
            <div className="glass rounded-2xl p-6">
              <div className="flex flex-col items-center">
                {/* Avatar */}
                <div className="relative group mb-4">
                  <div className="w-28 h-28 rounded-full overflow-hidden" style={{ border: '3px solid rgba(99,102,241,0.3)' }}>
                    <img src={profile.avatarUrl || `https://ui-avatars.com/api/?name=${profile.firstName}&background=6366f1&color=fff&size=128`} alt="" className="w-full h-full object-cover" />
                  </div>
                  <label htmlFor="avatar-upload" className="absolute inset-0 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" style={{ background: 'rgba(10,10,15,0.75)' }}>
                    <Camera className="w-6 h-6 text-white" />
                  </label>
                  <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                </div>

                <h1 className="text-xl font-bold text-[#f0f0f5]">{profile.fullName}</h1>
                {profile.username && <span className="text-sm text-[#555566]">@{profile.username}</span>}

                {s.rank > 0 && (
                  <span className="mt-2 text-xs font-bold px-2.5 py-1 rounded-md" style={{ background: `${RANK_COLORS[s.rank]}15`, color: RANK_COLORS[s.rank] }}>
                    {RANKS[s.rank]}
                  </span>
                )}

                {profile.bio && <p className="mt-3 text-sm text-[#8888a0] text-center leading-relaxed">{profile.bio}</p>}

                {!isEditing && (
                  <button onClick={() => { setIsEditing(true); setActiveTab('settings'); setEditData({ firstName: profile.firstName, lastName: profile.lastName || '', bio: profile.bio || '', location: profile.location || '', website: profile.website || '', githubUrl: profile.githubUrl || '', linkedinUrl: profile.linkedinUrl || '' }); }}
                    className="mt-4 flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-[#8888a0] transition-all hover:text-[#f0f0f5]"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <Edit size={14} /> Edit Profile
                  </button>
                )}
              </div>

              {/* Social */}
              {(profile.githubUrl || profile.linkedinUrl || profile.website) && (
                <div className="mt-5 pt-5 flex justify-center gap-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  {profile.githubUrl && <SocialBtn href={profile.githubUrl} icon={Github} />}
                  {profile.linkedinUrl && <SocialBtn href={profile.linkedinUrl} icon={Linkedin} />}
                  {profile.website && <SocialBtn href={profile.website} icon={Globe} />}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="glass rounded-2xl p-5 space-y-3">
              {profile.location && <InfoRow icon={MapPin} text={profile.location} />}
              <InfoRow icon={Calendar} text={`Joined ${formatDate(profile.createdAt)}`} />
            </div>
          </div>

          {/* ── RIGHT: Stats + Tabs ── */}
          <div className="flex-1 min-w-0 space-y-5">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard icon={CheckCircle} label="Solved" value={s.totalSolved || 0} color="#22c55e" sub={`E:${s.easySolved||0} M:${s.mediumSolved||0} H:${s.hardSolved||0}`} />
              <StatCard icon={Target} label="Acceptance" value={`${s.acceptanceRate || 0}%`} color="#3b82f6" sub={`${s.acceptedSubmissions||0}/${s.totalSubmissions||0}`} />
              <StatCard icon={Trophy} label="Rank" value={RANKS[s.rank || 0]} color={RANK_COLORS[s.rank || 0]} sub={`Level ${s.rank || 0}`} />
              <StatCard icon={Flame} label="Streak" value={`${s.streak || 0}d`} color="#ef4444" sub="Keep going!" />
            </div>

            {/* Tabs */}
            <div className="glass rounded-2xl overflow-hidden">
              <div className="flex gap-1 p-3 overflow-x-auto" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <TabBtn active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={BarChart3} label="Overview" />
                <TabBtn active={activeTab === 'solutions'} onClick={() => setActiveTab('solutions')} icon={ListChecks} label="Solutions" />
                <TabBtn active={activeTab === 'activity'} onClick={() => setActiveTab('activity')} icon={Activity} label="Activity" />
                <TabBtn active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={Settings} label="Settings" />
              </div>

              <div className="p-5">
                {/* Overview */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    {profile.bio && <div><h3 className="text-sm font-semibold text-[#8888a0] mb-2">About</h3><p className="text-sm text-[#c8c8d0] leading-relaxed">{profile.bio}</p></div>}
                    <div>
                      <h3 className="text-sm font-semibold text-[#8888a0] mb-3">Recent Submissions</h3>
                      {submissions.length === 0 ? <EmptyMsg icon={Code} text="No submissions yet" /> : (
                        <div className="space-y-2">
                          {submissions.slice(0, 5).map(sub => (
                            <div key={sub._id} className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                              <div>
                                <span className="text-sm font-medium text-[#f0f0f5]">{sub.problemId?.title || 'Unknown'}</span>
                                <span className="text-xs text-[#555566] ml-2">{sub.language}</span>
                              </div>
                              <span className="text-xs font-bold" style={{ color: sub.status === 'accepted' ? '#22c55e' : '#ef4444' }}>
                                {sub.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Solutions */}
                {activeTab === 'solutions' && (
                  <div>
                    <h3 className="text-sm font-semibold text-[#8888a0] mb-3">Solved Problems ({solvedProblems.length})</h3>
                    {solvedProblems.length === 0 ? <EmptyMsg icon={BookOpen} text="No problems solved yet" /> : (
                      <div className="space-y-2">
                        {solvedProblems.map(p => (
                          <div key={p._id} className="flex items-center justify-between p-3 rounded-xl group" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                            <div className="flex items-center gap-2.5">
                              <CheckCircle size={16} className="text-green-400" />
                              <span className="text-sm font-medium text-[#f0f0f5]">{p.title}</span>
                              <span className="text-[10px] font-bold capitalize" style={{ color: DIFF_COLORS[p.difficulty] }}>{p.difficulty}</span>
                            </div>
                            <ChevronRight size={14} className="text-[#555566] group-hover:text-[#8888a0] transition-colors" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Activity */}
                {activeTab === 'activity' && (
                  <div>
                    <h3 className="text-sm font-semibold text-[#8888a0] mb-3">Recent Activity</h3>
                    {activities.length === 0 ? <EmptyMsg icon={Activity} text="No recent activity" /> : (
                      <div className="space-y-2">
                        {activities.map((a, i) => (
                          <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                            <div className="w-2 h-2 rounded-full shrink-0" style={{ background: a.type === 'accepted' ? '#22c55e' : '#8888a0' }} />
                            <div className="flex-1 min-w-0">
                              <span className="text-sm text-[#c8c8d0] truncate block">{a.description || a.title}</span>
                              <span className="text-xs text-[#555566]">{formatDate(a.date || a.createdAt)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Settings */}
                {activeTab === 'settings' && (
                  <div className="space-y-4 max-w-lg">
                    <h3 className="text-sm font-semibold text-[#8888a0] mb-3">Edit Profile</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <FormField label="First Name" value={editData.firstName} onChange={v => setEditData({...editData, firstName: v})} />
                      <FormField label="Last Name" value={editData.lastName} onChange={v => setEditData({...editData, lastName: v})} />
                    </div>
                    <FormField label="Bio" value={editData.bio} onChange={v => setEditData({...editData, bio: v})} textarea />
                    <FormField label="Location" value={editData.location} onChange={v => setEditData({...editData, location: v})} placeholder="City, Country" />
                    <div className="grid grid-cols-2 gap-3">
                      <FormField label="GitHub URL" value={editData.githubUrl} onChange={v => setEditData({...editData, githubUrl: v})} placeholder="https://github.com/..." />
                      <FormField label="LinkedIn URL" value={editData.linkedinUrl} onChange={v => setEditData({...editData, linkedinUrl: v})} placeholder="https://linkedin.com/in/..." />
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button onClick={handleSaveProfile} className="btn-shimmer flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/20" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                        <Save size={16} /> Save Changes
                      </button>
                      <button onClick={() => setIsEditing(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Sub-components ── */

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-[#555566] font-medium">{label}</span>
        <Icon size={16} style={{ color }} />
      </div>
      <p className="text-xl font-bold text-[#f0f0f5]">{value}</p>
      {sub && <p className="text-[10px] text-[#555566] mt-0.5">{sub}</p>}
    </div>
  );
}

function SocialBtn({ href, icon: Icon }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg flex items-center justify-center text-[#8888a0] hover:text-[#f0f0f5] transition-colors" style={{ background: 'rgba(255,255,255,0.04)' }}>
      <Icon size={16} />
    </a>
  );
}

function InfoRow({ icon: Icon, text }) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon size={14} className="text-[#555566]" />
      <span className="text-sm text-[#8888a0]">{text}</span>
    </div>
  );
}

function EmptyMsg({ icon: Icon, text }) {
  return (
    <div className="text-center py-10" style={{ border: '2px dashed rgba(255,255,255,0.06)', borderRadius: '12px' }}>
      <Icon className="w-10 h-10 text-[#555566] mx-auto mb-2" />
      <p className="text-sm text-[#555566]">{text}</p>
    </div>
  );
}

function FormField({ label, value, onChange, placeholder, textarea }) {
  const cls = "w-full px-3 py-2.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none transition-all focus:ring-2 focus:ring-[#6366f1]/40";
  const style = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' };
  return (
    <div>
      <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">{label}</label>
      {textarea
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={`${cls} min-h-[80px] resize-none`} style={style} />
        : <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={cls} style={style} />
      }
    </div>
  );
}
