import { useEffect, useState } from 'react';
import axiosClient from '../utils/axiosClient'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { 
  Trash2, 
  AlertTriangle, 
  RefreshCw, 
  Search,
  Shield,
  FileX2,
  Terminal,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";

const AdminDelete = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosClient.get('/problem/getAllProblem');
      setProblems(data);
      setCurrentPage(1); // Reset to first page on refresh
    } catch (err) {
      setError('Failed to fetch problems. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this problem? This action cannot be undone.')) return;
    
    try {
      setDeletingId(id);
      await axiosClient.delete(`/problem/delete/${id}`);
      setProblems(problems.filter(problem => problem._id !== id));
      
      // Adjust pagination if we delete the last item on the current page
      const filtered = problems.filter(problem => 
        problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        problem.tags.toLowerCase().includes(searchQuery.toLowerCase())
      );
      
      const totalPages = Math.ceil((filtered.length - 1) / itemsPerPage);
      if (currentPage > totalPages && totalPages > 0) {
        setCurrentPage(totalPages);
      }
    } catch (err) {
      setError('Failed to delete problem. Please try again.');
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProblems = problems.filter(problem => 
    problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    problem.tags.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination calculations
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProblems = filteredProblems.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProblems.length / itemsPerPage);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Pagination handlers
  const goToPage = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleItemsPerPageChange = (e) => {
    const value = parseInt(e.target.value);
    setItemsPerPage(value);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  // Generate page numbers to show (matching homepage logic)
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxPagesToShow = 5;
    
    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        // Show first 5 pages
        for (let i = 1; i <= maxPagesToShow; i++) {
          pageNumbers.push(i);
        }
        if (maxPagesToShow < totalPages) {
          pageNumbers.push('...');
          pageNumbers.push(totalPages);
        }
      } else if (currentPage >= totalPages - 2) {
        // Show last 5 pages
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        // Show pages around current page
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      }
    }
    
    return pageNumbers;
  };

  // Keep the original logic for difficulty colors
  const getDifficultyColor = (difficulty) => {
    if (difficulty === 'easy') return 'bg-green-900/30 text-green-400 border border-green-800/50';
    if (difficulty === 'medium') return 'bg-yellow-900/30 text-yellow-400 border border-yellow-800/50';
    if (difficulty === 'hard') return 'bg-red-900/30 text-red-400 border border-red-800/50';
    return 'bg-slate-800/50 text-slate-300 border border-slate-700';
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
            <div className="absolute -inset-4 bg-gradient-to-r from-red-500 to-orange-500 rounded-full blur-xl opacity-20 animate-pulse" />
            <Spinner className="h-16 w-16 text-red-400 relative z-10" />
          </div>
          <p className="mt-6 text-slate-400 text-lg">Loading problem management...</p>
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
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-red-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-orange-500/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-800/50 bg-[#121212]/95 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-red-500 to-orange-600 shadow-lg shadow-red-500/20">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-red-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                  Problem Management
                </h1>
                <p className="text-sm text-slate-400">
                  Manage and delete problems from the platform
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Badge className="bg-gradient-to-r from-red-500/20 to-orange-500/20 text-red-300 border-red-800">
                <Terminal className="h-3 w-3 mr-1" />
                {problems.length} Problems
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-7xl relative z-10">
        {/* Stats and Search Card */}
        <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-red-500/5 backdrop-blur-sm mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/30">
                    <AlertTriangle className="h-5 w-5 text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Danger Zone</h3>
                    <p className="text-sm text-slate-400">Delete problems permanently from the platform</p>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search problems by title or tags..."
                    className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500/50"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <Button 
                  variant="outline" 
                  className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                  onClick={fetchProblems}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>
            </div>
            
            {/* Stats Row - Keeping original badge colors */}
            <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-slate-800/50">
              <Badge className="bg-green-900/30 text-green-400 border border-green-800/50">
                Easy: {problems.filter(p => p.difficulty === 'easy').length}
              </Badge>
              <Badge className="bg-yellow-900/30 text-yellow-400 border border-yellow-800/50">
                Medium: {problems.filter(p => p.difficulty === 'medium').length}
              </Badge>
              <Badge className="bg-red-900/30 text-red-400 border border-red-800/50">
                Hard: {problems.filter(p => p.difficulty === 'hard').length}
              </Badge>
            </div>

            {/* Pagination Controls - Top */}
            {filteredProblems.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-6 border-t border-slate-800/50">
                <div className="text-sm text-slate-400">
                  Showing <span className="font-semibold text-white">{indexOfFirstItem + 1}</span> -{" "}
                  <span className="font-semibold text-white">{Math.min(indexOfLastItem, filteredProblems.length)}</span> of{" "}
                  <span className="font-semibold text-white">{filteredProblems.length}</span> problems
                </div>
                
                {/* <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-400">Show</span>
                    <select
                      value={itemsPerPage}
                      onChange={handleItemsPerPageChange}
                      className="bg-slate-800/50 border border-slate-700 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-red-500/30"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                    </select>
                    <span className="text-sm text-slate-400">Problems</span>
                  </div>
                </div> */}
                <div className="flex items-center gap-4">
  <div className="flex items-center gap-2">
    <span className="text-sm text-slate-300 font-medium">Show</span>
    <div className="relative">
      <select
        value={itemsPerPage}
        onChange={handleItemsPerPageChange}
        className="appearance-none bg-slate-800 border border-slate-600 text-white text-sm rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-500/30 cursor-pointer hover:bg-slate-700/50 transition-colors"
      >
        <option value={5} className="bg-slate-900 text-white">5</option>
        <option value={10} className="bg-slate-900 text-white">10</option>
        <option value={20} className="bg-slate-900 text-white">20</option>
        <option value={50} className="bg-slate-900 text-white">50</option>
      </select>
      {/* Custom dropdown arrow - this will show instead of default */}
      <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
        <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
    <span className="text-sm text-slate-300 font-medium">problems</span>
  </div>
</div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 bg-gradient-to-r from-rose-900/30 to-red-900/30 border-rose-800/50 backdrop-blur-sm">
            <AlertCircle className="h-5 w-5 text-rose-400" />
            <div>
              <h4 className="font-semibold text-rose-300">Error Loading Problems</h4>
              <p className="text-rose-400 text-sm mt-1">{error}</p>
            </div>
          </Alert>
        )}

        {/* Problems Table */}
        <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-red-500/5 backdrop-blur-sm overflow-hidden">
          <CardHeader className="border-b border-slate-800/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-red-500/20 to-orange-500/20">
                  <Terminal className="h-5 w-5 text-red-400" />
                </div>
                <div>
                  <CardTitle className="text-white">Available Problems</CardTitle>
                  <CardDescription className="text-slate-400">
                    Select a problem to delete permanently
                  </CardDescription>
                </div>
              </div>
              {filteredProblems.length > 0 && (
                <Badge variant="outline" className="border-red-800 text-red-300">
                  Page {currentPage} of {totalPages}
                </Badge>
              )}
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
                    <TableHead className="text-slate-400 font-semibold py-4 w-48 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentProblems.length === 0 ? (
                    <TableRow className="border-b border-slate-800/50 hover:bg-slate-800/30">
                      <TableCell colSpan={5} className="py-12 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="p-4 rounded-full bg-slate-800/50 mb-4">
                            <FileX2 className="h-8 w-8 text-slate-500" />
                          </div>
                          <h3 className="text-lg font-semibold text-white mb-2">No problems found</h3>
                          <p className="text-slate-400">
                            {searchQuery ? `No results for "${searchQuery}"` : 'No problems available'}
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    currentProblems.map((problem, index) => (
                      <TableRow 
                        key={problem._id} 
                        className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors group"
                      >
                        <TableCell className="py-4">
                          <div className="flex items-center">
                            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800/50 text-slate-400 font-mono">
                              {indexOfFirstItem + index + 1}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="space-y-1">
                            <div className="text-white font-medium group-hover:text-red-300 transition-colors">
                              {problem.title}
                            </div>
                            <div className="text-xs text-slate-500 truncate max-w-md">
                              ID: {problem._id.substring(0, 8)}...
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge className={`${getDifficultyColor(problem.difficulty)} font-medium`}>
                            {problem.difficulty ? problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1) : 'N/A'}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge variant="outline" className="border-slate-700 text-slate-300 bg-slate-800/30">
                            {problem.tags || 'N/A'}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDelete(problem._id)}
                              disabled={deletingId === problem._id}
                              className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 border-0 shadow-lg shadow-red-500/25"
                            >
                              {deletingId === problem._id ? (
                                <>
                                  <Spinner size="sm" className="mr-2" />
                                  Deleting...
                                </>
                              ) : (
                                <>
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </>
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            
            {/* Pagination Controls - Bottom (Homepage Style) */}
            {filteredProblems.length > itemsPerPage && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-slate-800/50 px-6 py-4">
                <div className="text-sm text-slate-400">
                  Showing <span className="font-semibold text-white">{indexOfFirstItem + 1}</span> -{" "}
                  <span className="font-semibold text-white">{Math.min(indexOfLastItem, filteredProblems.length)}</span> of{" "}
                  <span className="font-semibold text-white">{filteredProblems.length}</span> problems
                </div>
                
                <div className="flex items-center gap-2">
                  {/* Previous Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={goToPrevPage}
                    disabled={currentPage === 1}
                    className="gap-2 border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed h-10"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">Previous</span>
                  </Button>

                  {/* Page Numbers */}
                  <div className="flex items-center gap-1">
                    {getPageNumbers().map((pageNumber, index) => (
                      pageNumber === '...' ? (
                        <div key={`ellipsis-${index}`} className="px-3 py-1">
                          <MoreHorizontal className="h-4 w-4 text-slate-600" />
                        </div>
                      ) : (
                        <Button
                          key={pageNumber}
                          variant={currentPage === pageNumber ? "default" : "outline"}
                          size="sm"
                          onClick={() => goToPage(pageNumber)}
                          className={`h-10 min-w-10 ${
                            currentPage === pageNumber 
                              ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg' 
                              : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {pageNumber}
                        </Button>
                      )
                    ))}
                  </div>

                  {/* Next Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={goToNextPage}
                    disabled={currentPage === totalPages}
                    className="gap-2 border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed h-10"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                <div className="text-sm text-slate-500 hidden sm:block">
                  Page {currentPage} of {totalPages}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Warning Card */}
        <div className="mt-8">
          <Card className="bg-gradient-to-r from-red-500/10 via-orange-500/10 to-red-500/10 border-red-500/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/30 flex-shrink-0">
                  <AlertTriangle className="h-6 w-6 text-red-400" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">Warning: Irreversible Action</h4>
                  <p className="text-sm text-slate-400">
                    Deleting a problem will permanently remove it from the database. This action cannot be undone.
                    All related submissions, test cases, and code templates will also be deleted.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDelete;