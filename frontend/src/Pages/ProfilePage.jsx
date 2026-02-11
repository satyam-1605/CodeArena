import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import axiosClient from '../utils/axiosClient';
import { 
  Calendar, 
  MapPin, 
  Github, 
  Linkedin, 
  Globe,
  Trophy,
  Target,
  Flame,
  CheckCircle,
  Code,
  Edit,
  ArrowLeft,
  AlertCircle,
  BarChart3,
  ListChecks,
  Activity,
  Settings,
  Camera,
  Save,
  X,
  ChevronRight,
  BookOpen
} from 'lucide-react';

// Toast Component
const Toast = ({ title, description, variant = 'default', onClose }) => {
  const variantClasses = {
    default: 'bg-slate-900 border border-slate-800 text-white',
    destructive: 'bg-rose-900 border border-rose-800 text-white',
  };

  return (
    <div className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${variantClasses[variant]} max-w-md`}>
      <div className="flex justify-between items-start">
        <div>
          <h4 className="font-semibold">{title}</h4>
          <p className="text-sm opacity-90 mt-1">{description}</p>
        </div>
        <button onClick={onClose} className="ml-4 text-slate-400 hover:text-white">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

// Loading Skeleton
const ProfileSkeleton = () => (
  <div className="min-h-screen bg-[#121212]">
    <div className="container mx-auto px-6 py-8 max-w-7xl">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-1/3 space-y-6">
          <Card className="bg-slate-900/50 border-slate-800/50">
            <CardContent className="p-6">
              <Skeleton className="h-32 w-32 rounded-full mx-auto mb-4" />
              <Skeleton className="h-6 w-48 mx-auto mb-2" />
              <Skeleton className="h-4 w-32 mx-auto" />
            </CardContent>
          </Card>
        </div>
        <div className="lg:w-2/3 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    </div>
  </div>
);

export default function ProfilePage() {
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    location: '',
    website: '',
    githubUrl: '',
    linkedinUrl: '',
  });
  const [toast, setToast] = useState(null);

  // Auto remove toast after 5 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (title, description, variant = 'default') => {
    setToast({ title, description, variant });
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      
      // Fetch YOUR profile
      const profileRes = await axiosClient.get(`/profile/me`);
      
      if (profileRes.data?.success && profileRes.data.user) {
        const userData = profileRes.data.user;
        setProfile(userData);
        
        // Stats are already in userData.stats
        setStats(userData.stats);
        
        // Use userId to fetch solved problems, submissions, and activities
        const userId = userData._id;
        
        try {
          const [solvedRes, submissionsRes, activityRes] = await Promise.all([
            axiosClient.get(`/profile/${userId}/solved-problems?limit=5`),
            axiosClient.get(`/profile/${userId}/submissions?limit=5`),
            axiosClient.get(`/profile/${userId}/activity?limit=10`),
          ]);
          
          if (solvedRes.data?.success) setSolvedProblems(solvedRes.data.solvedProblems || []);
          if (submissionsRes.data?.success) setSubmissions(submissionsRes.data.submissions || []);
          if (activityRes.data?.success) setActivities(activityRes.data.activities || []);
          
        } catch (subError) {
          console.log('Could not fetch all data:', subError);
          showToast('Warning', 'Some profile data could not be loaded.', 'default');
        }
        
      } else {
        throw new Error(profileRes.data?.message || 'User not found');
      }
      
    } catch (error) {
      console.error('Error fetching profile:', error);
      showToast('Error', error.response?.data?.message || 'Failed to load profile', 'destructive');
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const response = await axiosClient.put('/profile/update', editData);
      
      if (response.data.success) {
        showToast('Success', 'Profile updated successfully', 'default');
        setIsEditing(false);
        fetchProfile();
      }
    } catch (error) {
      showToast('Error', error.response?.data?.message || 'Failed to update profile', 'destructive');
    }
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file
    if (file.size > 3 * 1024 * 1024) {
      showToast('File too large', 'File size must be less than 3MB', 'destructive');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await axiosClient.post('/profile/upload-avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        showToast('Success', 'Profile picture updated successfully', 'default');
        fetchProfile();
      }
    } catch (error) {
      showToast('Upload failed', error.response?.data?.message || 'Failed to upload avatar', 'destructive');
    }
  };

  const getRankLabel = (rank) => {
    const ranks = ['No Rank', 'Newbie', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];
    return ranks[rank] || 'No Rank';
  };

  const getRankColor = (rank) => {
    const colors = ['text-slate-400', 'text-emerald-400', 'text-blue-400', 'text-amber-400', 'text-orange-400', 'text-rose-400'];
    return colors[rank] || 'text-slate-400';
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'bg-emerald-500';
      case 'medium': return 'bg-amber-500';
      case 'hard': return 'bg-rose-500';
      default: return 'bg-slate-500';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Invalid date';
    }
  };

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <Card className="bg-slate-900/50 border-slate-800/50">
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-16 w-16 text-slate-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Profile Not Found</h2>
            <p className="text-slate-400 mb-6">Unable to load your profile.</p>
            <Button
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212]">
      {/* Toast Notification */}
      {toast && (
        <Toast 
          title={toast.title} 
          description={toast.description} 
          variant={toast.variant}
          onClose={() => setToast(null)}
        />
      )}

      {/* Animated Background */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-purple-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Back Button */}
      <div className="container mx-auto px-6 pt-6 max-w-7xl relative">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="text-slate-400 hover:text-white hover:bg-slate-800/50 mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      <div className="container mx-auto px-6 py-8 max-w-7xl relative">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Sidebar - Profile Info */}
          <div className="lg:w-1/3 space-y-6">
            {/* Profile Card */}
            <Card className="bg-slate-900/50 border-slate-800/50">
              <CardContent className="p-6">
                <div className="flex flex-col items-center space-y-4">
                  {/* Avatar */}
                  <div className="relative group">
                    <Avatar className="h-32 w-32 border-4 border-slate-800">
                      <AvatarImage 
                        src={profile.avatarUrl} 
                        alt={profile.fullName}
                      />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-2xl">
                        {profile.firstName?.[0]}{profile.lastName?.[0] || ''}
                      </AvatarFallback>
                    </Avatar>
                    
                    {/* Always show upload option since it's YOUR profile */}
                    <>
                      <label
                        htmlFor="avatar-upload"
                        className="absolute inset-0 bg-slate-900/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Camera className="h-8 w-8 text-white" />
                      </label>
                      <input
                        id="avatar-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                      />
                    </>
                  </div>

                  {/* Name and Username */}
                  <div className="text-center space-y-2">
                    <h1 className="text-2xl font-bold text-white">{profile.fullName}</h1>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-slate-400">@{profile.username}</span>
                      {profile.stats?.rank > 0 && (
                        <Badge className={`${getRankColor(profile.stats.rank)} bg-slate-800/50 border-slate-700`}>
                          {getRankLabel(profile.stats.rank)}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Bio */}
                  {profile.bio && (
                    <p className="text-slate-300 text-center leading-relaxed">
                      {profile.bio}
                    </p>
                  )}

                  {/* Edit Button */}
                  {!isEditing && (
                    <Button
                      onClick={() => {
                        setIsEditing(true);
                        setEditData({
                          firstName: profile.firstName,
                          lastName: profile.lastName || '',
                          bio: profile.bio || '',
                          location: profile.location || '',
                          website: profile.website || '',
                          githubUrl: profile.githubUrl || '',
                          linkedinUrl: profile.linkedinUrl || '',
                        });
                      }}
                      variant="outline"
                      className="border-slate-700 text-slate-300 hover:bg-slate-800/50"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                  )}
                </div>

                {/* Social Links */}
                {(profile.githubUrl || profile.linkedinUrl || profile.website) && (
                  <div className="mt-6 pt-6 border-t border-slate-800">
                    <h3 className="text-sm font-semibold text-slate-400 mb-3">Connect</h3>
                    <div className="flex justify-center gap-3">
                      {profile.githubUrl && (
                        <a
                          href={profile.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors"
                        >
                          <Github className="h-5 w-5 text-slate-300" />
                        </a>
                      )}
                      {profile.linkedinUrl && (
                        <a
                          href={profile.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors"
                        >
                          <Linkedin className="h-5 w-5 text-slate-300" />
                        </a>
                      )}
                      {profile.website && (
                        <a
                          href={profile.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors"
                        >
                          <Globe className="h-5 w-5 text-slate-300" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Info Card */}
            <Card className="bg-slate-900/50 border-slate-800/50">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-blue-400" />
                  Information
                </h3>
                
                <div className="space-y-4">
                  {profile.location && (
                    <div className="flex items-center gap-3">
                      <MapPin className="h-4 w-4 text-slate-500" />
                      <span className="text-slate-300">{profile.location}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-slate-500" />
                    <div>
                      <p className="text-slate-300">Joined {formatDate(profile.createdAt)}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:w-2/3 space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Problems Solved */}
              <Card className="bg-slate-900/50 border-slate-800/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-400">Problems Solved</p>
                      <p className="text-2xl font-bold text-white">{profile.stats?.totalSolved || 0}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="text-xs text-emerald-400">E: {profile.stats?.easySolved || 0}</span>
                        <span className="text-xs text-amber-400">M: {profile.stats?.mediumSolved || 0}</span>
                        <span className="text-xs text-rose-400">H: {profile.stats?.hardSolved || 0}</span>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                      <CheckCircle className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Acceptance Rate */}
              <Card className="bg-slate-900/50 border-slate-800/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-400">Acceptance Rate</p>
                      <p className="text-2xl font-bold text-white">{profile.stats?.acceptanceRate || 0}%</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {profile.stats?.acceptedSubmissions || 0}/{profile.stats?.totalSubmissions || 0} submissions
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                      <Target className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <Progress 
                    value={profile.stats?.acceptanceRate || 0} 
                    className="mt-4 bg-slate-800"
                  />
                </CardContent>
              </Card>

              {/* Rank */}
              <Card className="bg-slate-900/50 border-slate-800/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-400">Rank</p>
                      <p className={`text-2xl font-bold ${getRankColor(profile.stats?.rank || 0)}`}>
                        {getRankLabel(profile.stats?.rank || 0)}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Level {profile.stats?.rank || 0}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <Trophy className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Streak */}
              <Card className="bg-slate-900/50 border-slate-800/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-400">Current Streak</p>
                      <p className="text-2xl font-bold text-white">{profile.stats?.streak || 0} days</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Keep solving daily!
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
                      <Flame className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs */}
            <Card className="bg-slate-900/50 border-slate-800/50 text-white">
              <CardContent className="p-6">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid grid-cols-4 mb-6 bg-slate-900/50 border border-slate-800">
                    <TabsTrigger value="overview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500/20 data-[state=active]:to-purple-500/20">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Overview
                    </TabsTrigger>
                    <TabsTrigger value="solutions" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500/20 data-[state=active]:to-teal-500/20">
                      <ListChecks className="h-4 w-4 mr-2" />
                      Solutions
                    </TabsTrigger>
                    <TabsTrigger value="activity" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-500/20 data-[state=active]:to-orange-500/20">
                      <Activity className="h-4 w-4 mr-2" />
                      Activity
                    </TabsTrigger>
                    <TabsTrigger value="settings" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-500/20 data-[state=active]:to-pink-500/20">
                      <Settings className="h-4 w-4 mr-2" />
                      Settings
                    </TabsTrigger>
                  </TabsList>

                  {/* Overview Tab */}
                  <TabsContent value="overview" className="space-y-6">
                    {/* Bio Section */}
                    {profile.bio && (
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-3">About</h3>
                        <p className="text-slate-300 leading-relaxed">{profile.bio}</p>
                      </div>
                    )}

                    {/* Recent Submissions */}
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-4">Recent Submissions</h3>
                      {submissions.length === 0 ? (
                        <div className="text-center py-8 border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/30">
                          <Code className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                          <p className="text-slate-400">No submissions yet</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {submissions.slice(0, 3).map((submission) => (
                            <div
                              key={submission._id}
                              className="p-4 rounded-lg bg-slate-900/30 border border-slate-800/50"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="text-white font-medium">
                                  {submission.problemId?.title || 'Unknown Problem'}
                                </h4>
                                <Badge className={
                                  submission.status === 'accepted' 
                                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' 
                                    : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                                }>
                                  {submission.status}
                                </Badge>
                              </div>
                              <div className="flex items-center justify-between text-sm text-slate-400">
                                <span>{submission.language}</span>
                                <span>{formatDate(submission.createdAt)}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  {/* Solutions Tab */}
                  <TabsContent value="solutions" className="space-y-4">
  <h3 className="text-lg font-semibold text-white mb-4">
    Solved Problems ({solvedProblems.length})
  </h3>
  
  {solvedProblems.length === 0 ? (
    <div className="text-center py-8 border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/30">
      <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-4" />
      <p className="text-slate-400">No problems solved yet</p>
    </div>
  ) : (
    <div className="space-y-3">
      {solvedProblems.map((problem) => (
        <div
          key={problem._id}
          className="flex items-center justify-between p-4 rounded-lg bg-slate-900/30 border border-slate-800/50 hover:border-slate-700/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20">
              <CheckCircle className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <h4 className="text-white font-medium hover:text-blue-300 cursor-pointer">
                {problem.title}
              </h4>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={`${getDifficultyColor(problem.difficulty)} text-white`}>
                  {problem.difficulty}
                </Badge>
                {/* FIXED: Split comma-separated tags string into array */}
                {problem.tags && problem.tags.split(',').map((tag, index) => (
                  <Badge 
                    key={index} 
                    variant="outline" 
                    className="text-xs bg-slate-800/50 border-slate-700"
                  >
                    {tag.trim()}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
            View
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      ))}
    </div>
  )}
</TabsContent>

                  {/* Settings Tab */}
                  <TabsContent value="settings" className="space-y-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Edit Profile</h3>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstName" className="text-slate-300">First Name</Label>
                          <Input
                            id="firstName"
                            value={editData.firstName}
                            onChange={(e) => setEditData({...editData, firstName: e.target.value})}
                            className="bg-slate-900 border-slate-800 text-white"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName" className="text-slate-300">Last Name</Label>
                          <Input
                            id="lastName"
                            value={editData.lastName}
                            onChange={(e) => setEditData({...editData, lastName: e.target.value})}
                            className="bg-slate-900 border-slate-800 text-white"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="bio" className="text-slate-300">Bio</Label>
                        <Textarea
                          id="bio"
                          value={editData.bio}
                          onChange={(e) => setEditData({...editData, bio: e.target.value})}
                          className="bg-slate-900 border-slate-800 text-white min-h-[100px]"
                          placeholder="Tell us about yourself..."
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="location" className="text-slate-300">Location</Label>
                        <Input
                          id="location"
                          value={editData.location}
                          onChange={(e) => setEditData({...editData, location: e.target.value})}
                          className="bg-slate-900 border-slate-800 text-white"
                          placeholder="City, Country"
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="githubUrl" className="text-slate-300">GitHub URL</Label>
                          <Input
                            id="githubUrl"
                            value={editData.githubUrl}
                            onChange={(e) => setEditData({...editData, githubUrl: e.target.value})}
                            className="bg-slate-900 border-slate-800 text-white"
                            placeholder="https://github.com/username"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="linkedinUrl" className="text-slate-300">LinkedIn URL</Label>
                          <Input
                            id="linkedinUrl"
                            value={editData.linkedinUrl}
                            onChange={(e) => setEditData({...editData, linkedinUrl: e.target.value})}
                            className="bg-slate-900 border-slate-800 text-white"
                            placeholder="https://linkedin.com/in/username"
                          />
                        </div>
                      </div>
                      
                      <div className="flex gap-3 pt-4">
                        <Button
                          onClick={handleSaveProfile}
                          className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                        >
                          <Save className="h-4 w-4 mr-2" />
                          Save Changes
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setIsEditing(false)}
                          className="border-slate-700 text-slate-300 hover:bg-slate-800/50"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}