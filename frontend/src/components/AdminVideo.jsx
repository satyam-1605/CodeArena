
import { useEffect, useState } from 'react';
import axiosClient from '../utils/axiosClient'
import { NavLink } from 'react-router';
import {
  Video,
  Upload,
  Trash2,
  AlertCircle,
  Shield,
  Search,
  Filter,
  Terminal,
  CloudUpload,
  Film
} from "lucide-react";
import Navbar from '../components/Navbar';

const AdminVideo = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get('/problem/getAllProblem');
      setProblems(data);
    } catch (err) {
      setError('Failed to fetch problems');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this video?')) return;

    try {
      await axiosClient.delete(`/video/delete/${id}`);
      setProblems(problems.filter(problem => problem._id !== id));
    } catch (err) {
      setError(err);
      console.log(err);
    }
  };

  const filteredProblems = problems.filter(problem =>
    problem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    problem.tags.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20';
      case 'medium': return 'text-amber-400 bg-amber-500/10 border border-amber-500/20';
      case 'hard': return 'text-rose-400 bg-rose-500/10 border border-rose-500/20';
      default: return 'text-[#8888a0]';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen font-inter relative overflow-hidden" style={{ background: '#0a0a0f' }}>
        <Navbar className="font-inter" />
        <div className="fixed inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0" style={{
            backgroundImage: `linear-gradient(to right, rgba(99, 102, 241, 0.07) 1px, transparent 1px),
                             linear-gradient(to bottom, rgba(99, 102, 241, 0.07) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }} />
        </div>

        <div className="container mx-auto px-6 py-8 flex flex-col items-center justify-center min-h-screen">
          <div className="relative">
            <div className="absolute -inset-4 rounded-full blur-xl opacity-20 animate-pulse" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }} />
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-[#6366f1] border-t-transparent relative z-10" />
          </div>
          <p className="mt-6 text-[#8888a0] text-lg">Loading video management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-inter relative overflow-hidden" style={{ background: '#0a0a0f' }}>
      <Navbar className="font-inter" />
      {/* Animated Background */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(to right, rgba(99, 102, 241, 0.07) 1px, transparent 1px),
                           linear-gradient(to bottom, rgba(99, 102, 241, 0.07) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-[#6366f1]/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-[#3b82f6]/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full backdrop-blur-xl" style={{ background: 'rgba(10,10,15,0.95)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="container mx-auto px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                <Film className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6366f1] via-[#a855f7] to-[#6366f1] bg-clip-text text-transparent">
                  Video Management
                </h1>
                <p className="text-sm text-[#8888a0]">
                  Upload and manage video explanations
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="px-3 py-1.5 rounded-lg text-sm text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <Video className="h-3 w-3 mr-1 inline" />
                {problems.length} Problems
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-7xl relative z-10">
        {/* Stats and Search Card */}
        <div className="glass rounded-2xl mb-8">
          <div className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                    <CloudUpload className="h-5 w-5 text-[#6366f1]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#f0f0f5]">Video Content Management</h3>
                    <p className="text-sm text-[#8888a0]">Upload video explanations for coding problems</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#555566]" />
                  <input
                    type="text"
                    placeholder="Search problems..."
                    className="w-full pl-10 pr-4 px-3 py-2.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <button
                  className="flex items-center gap-2 px-4 py-2.5 text-[#8888a0] rounded-xl transition-colors hover:text-[#f0f0f5]"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  onClick={fetchProblems}
                >
                  <Filter className="h-4 w-4" />
                  Refresh
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 rounded-xl p-4 flex items-start gap-3" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-red-300">Error Loading Problems</h4>
              <p className="text-red-400 text-sm mt-1">{error.response?.data?.error || error}</p>
            </div>
          </div>
        )}

        {/* Problems Table */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg" style={{ background: 'rgba(99,102,241,0.1)' }}>
                <Terminal className="h-5 w-5 text-[#6366f1]" />
              </div>
              <div>
                <h3 className="text-[#f0f0f5] font-semibold">Available Problems</h3>
                <p className="text-sm text-[#8888a0]">Select a problem to upload or manage video content</p>
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-lg text-xs text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              {filteredProblems.length} of {problems.length} shown
            </span>
          </div>
          <div className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <th className="text-left text-[#555566] font-semibold py-4 px-6 w-16">#</th>
                    <th className="text-left text-[#555566] font-semibold py-4 px-6 min-w-[300px]">Problem Title</th>
                    <th className="text-left text-[#555566] font-semibold py-4 px-6 w-32">Difficulty</th>
                    <th className="text-left text-[#555566] font-semibold py-4 px-6 w-40">Category</th>
                    <th className="text-right text-[#555566] font-semibold py-4 px-6 w-48">Video Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProblems.length === 0 ? (
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      <td colSpan={5} className="py-12 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="p-4 rounded-full mb-4" style={{ background: 'rgba(255,255,255,0.04)' }}>
                            <Search className="h-8 w-8 text-[#555566]" />
                          </div>
                          <h3 className="text-lg font-semibold text-[#f0f0f5] mb-2">No problems found</h3>
                          <p className="text-[#8888a0]">
                            {searchTerm ? `No results for "${searchTerm}"` : 'No problems available'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredProblems.map((problem, index) => (
                      <tr
                        key={problem._id}
                        className="group transition-colors hover:bg-white/[0.02]"
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center">
                            <div className="w-8 h-8 flex items-center justify-center rounded-lg text-[#555566] font-mono" style={{ background: 'rgba(255,255,255,0.04)' }}>
                              {index + 1}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="space-y-1">
                            <div className="text-[#f0f0f5] font-medium group-hover:text-[#818cf8] transition-colors">
                              {problem.title}
                            </div>
                            <div className="text-xs text-[#555566] truncate max-w-md">
                              ID: {problem._id}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${getDifficultyColor(problem.difficulty)}`}>
                            {problem.difficulty || 'N/A'}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="px-2.5 py-1 rounded-lg text-xs text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                            {problem.tags || 'N/A'}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-end gap-2">
                            <NavLink to={`/admin/upload/${problem._id}`}>
                              <button
                                className="flex items-center gap-2 px-3 py-1.5 text-white rounded-xl text-sm"
                                style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
                              >
                                <Upload className="h-3.5 w-3.5" />
                                Upload Video
                              </button>
                            </NavLink>
                            <button
                              onClick={() => handleDelete(problem._id)}
                              className="p-1.5 text-[#555566] hover:text-red-400 rounded-lg transition-colors"
                              style={{ background: 'rgba(255,255,255,0.02)' }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Help Card */}
        {filteredProblems.length > 0 && (
          <div className="mt-8">
            <div className="glass rounded-2xl p-6" style={{ background: 'rgba(99,102,241,0.03)', border: '1px solid rgba(99,102,241,0.12)' }}>
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg flex-shrink-0" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                  <Shield className="h-6 w-6 text-[#6366f1]" />
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-[#f0f0f5] mb-2">Video Management Guidelines</h4>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                        <span className="text-sm font-medium text-blue-400">Upload Video</span>
                      </div>
                      <p className="text-sm text-[#8888a0]">Upload video explanations for each problem. Supported formats: MP4, WebM</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-sm font-medium text-emerald-400">Preview Content</span>
                      </div>
                      <p className="text-sm text-[#8888a0]">Always preview videos before publishing to ensure quality</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-rose-500" />
                        <span className="text-sm font-medium text-rose-400">Delete Carefully</span>
                      </div>
                      <p className="text-sm text-[#8888a0]">Deleted videos cannot be recovered. Confirm before deletion</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        .glass {
          background: rgba(255,255,255,0.03);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,0.06);
        }
      `}</style>
    </div>
  );
};

export default AdminVideo;
