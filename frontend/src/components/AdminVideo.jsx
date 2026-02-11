
import { useEffect, useState } from 'react';
import axiosClient from '../utils/axiosClient'
import { NavLink } from 'react-router';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { 
  Video, 
  Upload, 
  Trash2, 
  AlertCircle, 
  Shield, 
  Search, 
  Filter,
  Eye,
  Plus,
  ChevronRight,
  Sparkles,
  Terminal,
  CloudUpload,
  Film
} from "lucide-react";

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
      case 'easy': return 'text-emerald-400 bg-emerald-900/30 border-emerald-800';
      case 'medium': return 'text-amber-400 bg-amber-900/30 border-amber-800';
      case 'hard': return 'text-rose-400 bg-rose-900/30 border-rose-800';
      default: return 'text-slate-400 bg-slate-800/50 border-slate-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121212] relative overflow-hidden">
        <div className="fixed inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0" style={{
            backgroundImage: `linear-gradient(to right, rgba(120, 119, 198, 0.1) 1px, transparent 1px),
                             linear-gradient(to bottom, rgba(120, 119, 198, 0.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }} />
        </div>
        
        <div className="container mx-auto px-6 py-8 flex flex-col items-center justify-center min-h-screen">
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-xl opacity-20 animate-pulse" />
            <Spinner className="h-16 w-16 text-purple-400 relative z-10" />
          </div>
          <p className="mt-6 text-slate-400 text-lg">Loading video management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(to right, rgba(120, 119, 198, 0.1) 1px, transparent 1px),
                           linear-gradient(to bottom, rgba(120, 119, 198, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-purple-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-800/50 bg-[#121212]/95 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 shadow-lg shadow-purple-500/20">
                <Film className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                  Video Management
                </h1>
                <p className="text-sm text-slate-400">
                  Upload and manage video explanations
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Badge className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-800">
                <Video className="h-3 w-3 mr-1" />
                {problems.length} Problems
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-7xl relative z-10">
        {/* Stats and Search Card */}
        <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-purple-500/5 backdrop-blur-sm mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                    <CloudUpload className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Video Content Management</h3>
                    <p className="text-sm text-slate-400">Upload video explanations for coding problems</p>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search problems..."
                    className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500/50"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <Button 
                  variant="outline" 
                  className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                  onClick={fetchProblems}
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 bg-gradient-to-r from-rose-900/30 to-red-900/30 border-rose-800/50 backdrop-blur-sm">
            <AlertCircle className="h-5 w-5 text-rose-400" />
            <div>
              <h4 className="font-semibold text-rose-300">Error Loading Problems</h4>
              <p className="text-rose-400 text-sm mt-1">{error.response?.data?.error || error}</p>
            </div>
          </Alert>
        )}

        {/* Problems Table */}
        <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-purple-500/5 backdrop-blur-sm overflow-hidden">
          <CardHeader className="border-b border-slate-800/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                  <Terminal className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <CardTitle className="text-white">Available Problems</CardTitle>
                  <CardDescription className="text-slate-400">
                    Select a problem to upload or manage video content
                  </CardDescription>
                </div>
              </div>
              <Badge variant="outline" className="border-purple-800 text-purple-300">
                {filteredProblems.length} of {problems.length} shown
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-slate-800/50 hover:bg-transparent">
                    <TableHead className="text-slate-400 font-semibold py-4 w-16">#</TableHead>
                    <TableHead className="text-slate-400 font-semibold py-4 min-w-[300px]">Problem Title</TableHead>
                    <TableHead className="text-slate-400 font-semibold py-4 w-32">Difficulty</TableHead>
                    <TableHead className="text-slate-400 font-semibold py-4 w-40">Category</TableHead>
                    <TableHead className="text-slate-400 font-semibold py-4 w-48 text-right">Video Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProblems.length === 0 ? (
                    <TableRow className="border-b border-slate-800/50 hover:bg-slate-800/30">
                      <TableCell colSpan={5} className="py-12 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="p-4 rounded-full bg-slate-800/50 mb-4">
                            <Search className="h-8 w-8 text-slate-500" />
                          </div>
                          <h3 className="text-lg font-semibold text-white mb-2">No problems found</h3>
                          <p className="text-slate-400">
                            {searchTerm ? `No results for "${searchTerm}"` : 'No problems available'}
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProblems.map((problem, index) => (
                      <TableRow 
                        key={problem._id} 
                        className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors group"
                      >
                        <TableCell className="py-4">
                          <div className="flex items-center">
                            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800/50 text-slate-400 font-mono">
                              {index + 1}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="space-y-1">
                            <div className="text-white font-medium group-hover:text-purple-300 transition-colors">
                              {problem.title}
                            </div>
                            <div className="text-xs text-slate-500 truncate max-w-md">
                              ID: {problem._id}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge className={`${getDifficultyColor(problem.difficulty)} font-medium`}>
                            {problem.difficulty || 'N/A'}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge variant="outline" className="border-slate-700 text-slate-300 bg-slate-800/30">
                            {problem.tags || 'N/A'}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="flex items-center justify-end gap-2">
                            <NavLink to={`/admin/upload/${problem._id}`}>
                              <Button 
                                className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white shadow-lg shadow-blue-500/25"
                                size="sm"
                              >
                                <Upload className="h-3.5 w-3.5 mr-2" />
                                Upload Video
                              </Button>
                            </NavLink>
                            <Button 
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(problem._id)}
                              className="text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Help Card */}
        {filteredProblems.length > 0 && (
          <div className="mt-8">
            <Card className="bg-gradient-to-r from-purple-500/5 via-pink-500/5 to-purple-500/5 border-purple-500/20 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 flex-shrink-0">
                    <Shield className="h-6 w-6 text-purple-400" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-white mb-2">Video Management Guidelines</h4>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full bg-blue-500" />
                          <span className="text-sm font-medium text-blue-400">Upload Video</span>
                        </div>
                        <p className="text-sm text-slate-400">Upload video explanations for each problem. Supported formats: MP4, WebM</p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full bg-emerald-500" />
                          <span className="text-sm font-medium text-emerald-400">Preview Content</span>
                        </div>
                        <p className="text-sm text-slate-400">Always preview videos before publishing to ensure quality</p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full bg-rose-500" />
                          <span className="text-sm font-medium text-rose-400">Delete Carefully</span>
                        </div>
                        <p className="text-sm text-slate-400">Deleted videos cannot be recovered. Confirm before deletion</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminVideo;


