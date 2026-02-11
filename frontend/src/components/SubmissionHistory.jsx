
import { useState, useEffect } from 'react';
import axiosClient from '../utils/axiosClient';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  Code2, 
  Clock, 
  MemoryStick, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Calendar,
  Cpu,
  FileCode,
  Terminal,
  FileX2,
  Eye,
  Copy,
  Check,
  Download,
  RefreshCw
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const SubmissionHistory = ({ problemId, refreshTrigger }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      setIsRefreshing(true);
      const response = await axiosClient.get(`/problem/submittedProblem/${problemId}`);
      // Sort submissions by date, newest first
      const sortedSubmissions = response.data.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );
      setSubmissions(sortedSubmissions);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch submission history');
      console.error('Fetch submissions error:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [problemId, refreshTrigger]);

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase() || '';
    switch (statusLower) {
      case 'accepted': return 'text-emerald-400 bg-emerald-900/20 border-emerald-800/50';
      case 'wrong answer':
      case 'wrong': return 'text-rose-400 bg-rose-900/20 border-rose-800/50';
      case 'error':
      case 'runtime error':
      case 'compilation error': return 'text-amber-400 bg-amber-900/20 border-amber-800/50';
      case 'pending':
      case 'in progress': return 'text-blue-400 bg-blue-900/20 border-blue-800/50';
      case 'time limit exceeded': return 'text-purple-400 bg-purple-900/20 border-purple-800/50';
      case 'memory limit exceeded': return 'text-cyan-400 bg-cyan-900/20 border-cyan-800/50';
      default: return 'text-slate-400 bg-slate-800/30 border-slate-700';
    }
  };

  const getStatusIcon = (status) => {
    const statusLower = status?.toLowerCase() || '';
    switch (statusLower) {
      case 'accepted': return <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />;
      case 'wrong answer':
      case 'wrong': return <XCircle className="h-3.5 w-3.5 mr-1.5" />;
      case 'error':
      case 'runtime error':
      case 'compilation error': return <AlertTriangle className="h-3.5 w-3.5 mr-1.5" />;
      default: return <Clock className="h-3.5 w-3.5 mr-1.5" />;
    }
  };

  const formatRuntime = (runtime) => {
    if (!runtime && runtime !== 0) return 'N/A';
    
    // Handle string like "0.23399999999918.2799s"
    if (typeof runtime === 'string') {
      // Remove any trailing 's' and clean up the format
      const cleaned = runtime.replace(/[^\d.]/g, '');
      const numbers = cleaned.split('.').filter(n => n);
      
      if (numbers.length >= 2) {
        // If we have something like "0.233999999999" and "2799"
        const firstPart = parseFloat(`${numbers[0]}.${numbers[1].slice(0, 6)}`);
        return `${firstPart.toFixed(3)} s`;
      }
      
      const num = parseFloat(cleaned);
      if (!isNaN(num)) {
        return `${num.toFixed(3)} s`;
      }
    }
    
    // Handle number input
    const num = parseFloat(runtime);
    if (isNaN(num)) return 'N/A';
    
    if (num < 0.001) {
      return `${(num * 1000).toFixed(0)} ms`;
    }
    return `${num.toFixed(3)} s`;
  };

  const formatMemory = (memory) => {
    if (!memory && memory !== 0) return 'N/A';
    const num = parseFloat(memory);
    if (isNaN(num)) return 'N/A';
    
    if (num < 1024) return `${Math.round(num)} kB`;
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(2)} MB`;
    return `${(num / (1024 * 1024)).toFixed(2)} GB`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  const copyCode = async () => {
    if (selectedSubmission?.code) {
      await navigator.clipboard.writeText(selectedSubmission.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const downloadCode = () => {
    if (selectedSubmission?.code) {
      const blob = new Blob([selectedSubmission.code], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `submission-${selectedSubmission._id}.${getFileExtension(selectedSubmission.language)}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const getFileExtension = (language) => {
    const map = {
      'javascript': 'js',
      'python': 'py',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'c',
      'typescript': 'ts',
      'go': 'go',
      'rust': 'rs',
      'php': 'php',
      'ruby': 'rb',
    };
    return map[language?.toLowerCase()] || 'txt';
  };

  if (loading && !isRefreshing) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="relative mb-4">
          <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-xl opacity-20" />
          <Spinner className="h-12 w-12 text-blue-400 relative z-10" />
        </div>
        <p className="text-slate-400">Loading submission history...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30">
                <FileCode className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Submission History</h3>
                <p className="text-sm text-slate-400">Track your previous attempts and solutions</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Badge className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 border-blue-800">
                <Terminal className="h-3 w-3 mr-1" />
                {submissions.length} Submission{submissions.length !== 1 ? 's' : ''}
              </Badge>
              
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={fetchSubmissions}
                      disabled={isRefreshing}
                      className="border-slate-700 hover:bg-slate-800 cursor-pointer"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 bg-emerald-300 ${isRefreshing ? 'animate-spin' : ''}`} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-slate-800/90 text-slate-300 border border-slate-700 z-10 ">
                    <p >Refresh submissions</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert className="bg-gradient-to-r from-rose-900/30 to-red-900/30 border-rose-800/50">
          <AlertTriangle className="h-5 w-5 text-rose-400" />
          <div>
            <h4 className="font-semibold text-rose-300">Error Loading Submissions</h4>
            <p className="text-rose-400 text-sm mt-1">{error}</p>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchSubmissions}
              className="mt-3 border-rose-700 text-rose-400 hover:bg-rose-900/30"
            >
              Try Again
            </Button>
          </div>
        </Alert>
      )}

      {/* Submissions Table */}
      {submissions.length === 0 && !loading ? (
        <Card className="bg-slate-900/50 border-slate-800/50">
          <CardContent className="py-16 text-center">
            <div className="inline-flex p-4 bg-slate-800/50 rounded-full mb-4">
              <FileX2 className="h-12 w-12 text-slate-500" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">No submissions found</h3>
            <p className="text-slate-400 mb-4">
              Submit your solution to see it appear here
            </p>
            <Button 
              variant="outline"
              onClick={fetchSubmissions}
              className="border-slate-700"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-slate-900/50 border-slate-800/50 overflow-hidden">
          <CardHeader className="border-b border-slate-800/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30">
                  <Code2 className="h-5 w-5 text-emerald-400" />
                </div>
                <div>
                  <CardTitle className="text-white">Your Submissions</CardTitle>
                  <CardDescription className="text-slate-400">
                    Recent attempts and performance metrics
                  </CardDescription>
                </div>
              </div>
              <Badge variant="outline" className="border-slate-700 text-slate-300">
                {submissions.length} total
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-slate-800/50 hover:bg-transparent">
                    <TableHead className="text-slate-400 font-semibold py-4 w-16">#</TableHead>
                    <TableHead className="text-slate-400 font-semibold py-4">Status</TableHead>
                    <TableHead className="text-slate-400 font-semibold py-4">Language</TableHead>
                    <TableHead className="text-slate-400 font-semibold py-4">Runtime</TableHead>
                    <TableHead className="text-slate-400 font-semibold py-4">Memory</TableHead>
                    <TableHead className="text-slate-400 font-semibold py-4">Test Cases</TableHead>
                    <TableHead className="text-slate-400 font-semibold py-4">Submitted</TableHead>
                    <TableHead className="text-slate-400 font-semibold py-4 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {submissions.map((sub, index) => (
                    <TableRow 
                      key={sub._id} 
                      className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                    >
                      <TableCell className="py-4 font-mono text-slate-400">
                        {index + 1}
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge 
                          className={`${getStatusColor(sub.status)} font-medium flex items-center w-fit px-3 py-1`}
                        >
                          {getStatusIcon(sub.status)}
                          <span className="truncate max-w-[120px]">
                            {sub.status || 'Pending'}
                          </span>
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge 
                          variant="outline" 
                          className="border-slate-700 text-slate-300 bg-slate-800/30"
                        >
                          {sub.language || 'Unknown'}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-slate-500" />
                          <span className="font-mono text-slate-300">
                            {formatRuntime(sub.runtime)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-2">
                          <MemoryStick className="h-4 w-4 text-slate-500" />
                          <span className="font-mono text-slate-300">
                            {formatMemory(sub.memory)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-2">
                          <Cpu className="h-4 w-4 text-slate-500" />
                          <span className="font-mono text-slate-300">
                            {sub.testCasesPassed || 0}/{sub.testCasesTotal || 0}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-slate-500" />
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="text-sm text-slate-400 cursor-help">
                                  {formatDate(sub.createdAt)}
                                </span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{new Date(sub.createdAt).toLocaleString()}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-right">
                        <Button 
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedSubmission(sub)}
                          className="text-slate-400 hover:text-blue-400 hover:bg-blue-500/10"
                        >
                          <Eye className="h-4 w-4" />
                          <span className="ml-2">View</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            {isRefreshing && (
              <div className="p-4 text-center border-t border-slate-800/50">
                <Spinner className="h-4 w-4 inline mr-2" />
                <span className="text-sm text-slate-400">Refreshing...</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Submission Details Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-800/50 rounded-xl w-full max-w-6xl max-h-[90vh] overflow-hidden shadow-2xl shadow-blue-500/10">
            {/* Modal Header */}
            <div className="border-b border-slate-800/50 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30">
                    <FileCode className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Submission Details</h3>
                    <p className="text-sm text-slate-400">
                      {selectedSubmission.language} • {new Date(selectedSubmission.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={copyCode}
                          className="text-slate-400 hover:text-white hover:bg-slate-800"
                        >
                          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{copied ? 'Copied!' : 'Copy code'}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={downloadCode}
                          className="text-slate-400 hover:text-white hover:bg-slate-800"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Download code</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedSubmission(null)}
                    className="text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </div>

            <div className="overflow-y-auto max-h-[calc(90vh-140px)]">
              {/* Stats */}
              <div className="p-6 border-b border-slate-800/50">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card className="bg-slate-800/30 border-slate-800/50">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-slate-400 mb-1">Status</p>
                        <Badge className={`${getStatusColor(selectedSubmission.status)} font-medium`}>
                          {getStatusIcon(selectedSubmission.status)}
                          {selectedSubmission.status || 'Pending'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-slate-800/30 border-slate-800/50">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-slate-400 mb-1">Runtime</p>
                        <p className="text-lg font-bold text-emerald-400">
                          {formatRuntime(selectedSubmission.runtime)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-slate-800/30 border-slate-800/50">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-slate-400 mb-1">Memory</p>
                        <p className="text-lg font-bold text-blue-400">
                          {formatMemory(selectedSubmission.memory)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-slate-800/30 border-slate-800/50">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-slate-400 mb-1">Test Cases</p>
                        <p className="text-lg font-bold text-amber-400">
                          {selectedSubmission.testCasesPassed || 0}/{selectedSubmission.testCasesTotal || 0}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Error Message */}
                {selectedSubmission.errorMessage && (
                  <Alert className="mt-4 bg-gradient-to-r from-rose-900/30 to-red-900/30 border-rose-800/50">
                    <AlertTriangle className="h-5 w-5 text-rose-400" />
                    <div>
                      <h4 className="font-semibold text-rose-300">Error Message</h4>
                      <p className="text-rose-400 text-sm mt-1 font-mono">
                        {selectedSubmission.errorMessage}
                      </p>
                    </div>
                  </Alert>
                )}
              </div>

              {/* Code View */}
              <div className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="font-semibold text-white">Source Code</h4>
                  <Badge variant="outline" className="border-slate-700 text-slate-300">
                    {selectedSubmission.language}
                  </Badge>
                </div>
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
                  <pre className="p-6 overflow-x-auto text-sm text-slate-200">
                    <code>{selectedSubmission.code || 'No code available'}</code>
                  </pre>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-800/50 bg-slate-900/30 flex justify-between items-center">
              <div className="text-sm text-slate-400">
                Submission ID: {selectedSubmission._id}
              </div>
              <Button 
                onClick={() => setSelectedSubmission(null)}
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
              >
                Close Details
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionHistory;