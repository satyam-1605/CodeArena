import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import axiosClient from '../utils/axiosClient';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { 
  Input 
} from "@/components/ui/input";
import { 
  Button 
} from "@/components/ui/button";
import { 
  Badge 
} from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import { 
  Search, 
  RefreshCw, 
  Loader2, 
  Edit,
  Hash,
  Tag,
  ChevronRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  Filter,
  Grid,
  List,
  Terminal,
  AlertCircle,
  Layers,
  Brain,
  Calendar,
  FileText
} from 'lucide-react';

function AdminUpdateList() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('title');
  const [sortOrder, setSortOrder] = useState('asc');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(9); // Default for grid view
  
  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const response = await axiosClient.get('/problem/getAllProblem');
      setProblems(response.data);
      setCurrentPage(1); // Reset to first page when data changes
    } catch (error) {
      console.error('Error fetching problems:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort problems
  const filteredProblems = problems
    .filter(problem => {
      const matchesSearch = 
        problem.title.toLowerCase().includes(search.toLowerCase()) ||
        (problem.tags && problem.tags.toLowerCase().includes(search.toLowerCase()));
      
      const matchesDifficulty = 
        difficultyFilter === 'all' || problem.difficulty === difficultyFilter;
      
      const matchesCategory = 
        categoryFilter === 'all' || problem.tags === categoryFilter;
      
      return matchesSearch && matchesDifficulty && matchesCategory;
    })
    .sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'difficulty':
          // Custom difficulty order
          const difficultyOrder = { 'easy': 1, 'medium': 2, 'hard': 3 };
          aValue = difficultyOrder[a.difficulty] || 0;
          bValue = difficultyOrder[b.difficulty] || 0;
          break;
        case 'date':
          // Assuming createdAt field exists, fallback to _id timestamp
          aValue = new Date(a.createdAt || a._id).getTime();
          bValue = new Date(b.createdAt || b._id).getTime();
          break;
        default:
          aValue = a[sortBy];
          bValue = b[sortBy];
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  // Calculate pagination
  const totalPages = Math.ceil(filteredProblems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProblems = filteredProblems.slice(startIndex, endIndex);

  // Pagination controls
  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'text-emerald-400 bg-emerald-900/30 border-emerald-800/50';
      case 'medium': return 'text-amber-400 bg-amber-900/30 border-amber-800/50';
      case 'hard': return 'text-rose-400 bg-rose-900/30 border-rose-800/50';
      default: return 'text-slate-400 bg-slate-800/50 border-slate-700';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'array': return 'text-blue-400 bg-blue-900/20';
      case 'linkedList': return 'text-purple-400 bg-purple-900/20';
      case 'graph': return 'text-emerald-400 bg-emerald-900/20';
      case 'dp': return 'text-orange-400 bg-orange-900/20';
      default: return 'text-slate-400 bg-slate-800/50';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-[#121212] relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(to right, rgba(120, 119, 198, 0.1) 1px, transparent 1px),
                           linear-gradient(to bottom, rgba(120, 119, 198, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-amber-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-800/50 bg-[#121212]/95 backdrop-blur-xl">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/20">
                <Layers className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                  Select Problem to Edit
                </h1>
                <p className="text-xs sm:text-sm text-slate-400">
                  Choose a problem from the list to update
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-3">
              <Badge className="bg-slate-800/50 text-slate-300 text-xs sm:text-sm">
                {filteredProblems.length} problem{filteredProblems.length !== 1 ? 's' : ''}
              </Badge>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => window.history.back()}
                className="gap-1 sm:gap-2 text-slate-300 hover:text-white hover:bg-slate-800/50 text-xs sm:text-sm"
              >
                <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 rotate-180" />
                <span className="hidden sm:inline">Back</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-7xl relative z-10">
        {/* Controls Bar */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
            <Input
              placeholder="Search problems by title or category..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1); // Reset to first page when searching
              }}
              className="pl-10 bg-slate-900 border-2 border-slate-700 text-white placeholder:text-slate-500 h-12 rounded-xl focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          {/* View Toggle */}
          <div className="flex gap-2">
            <div className="flex bg-slate-900 border-2 border-slate-700 rounded-xl p-1">
              <Button
                type="button"
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => {
                  setViewMode('grid');
                  setItemsPerPage(9);
                  setCurrentPage(1);
                }}
                className={`px-3 ${viewMode === 'grid' ? 'bg-amber-900/30 text-amber-300' : 'text-slate-400'}`}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => {
                  setViewMode('list');
                  setItemsPerPage(10);
                  setCurrentPage(1);
                }}
                className={`px-3 ${viewMode === 'list' ? 'bg-amber-900/30 text-amber-300' : 'text-slate-400'}`}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
            
            <Button
              onClick={fetchProblems}
              variant="outline"
              className="h-12 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <RefreshCw className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </div>
        </div>

        {/* Filters and Sort Row */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex flex-wrap gap-3 flex-1">
            {/* Difficulty Filter */}
            <div className="space-y-1.5 min-w-[150px] flex-1 sm:flex-none">
              <label className="text-xs text-slate-400 flex items-center gap-1.5">
                <Brain className="h-3 w-3" />
                Difficulty
              </label>
              <Select value={difficultyFilter} onValueChange={(value) => {
                setDifficultyFilter(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="bg-slate-900 border-2 border-slate-700 text-white h-10 text-sm">
                  <SelectValue placeholder="All difficulties" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700 text-white">
                  <SelectItem value="all">All Difficulties</SelectItem>
                  <SelectItem value="easy">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-emerald-500" />
                      <span>Easy</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="medium">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-amber-500" />
                      <span>Medium</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="hard">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-rose-500" />
                      <span>Hard</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Category Filter */}
            <div className="space-y-1.5 min-w-[150px] flex-1 sm:flex-none">
              <label className="text-xs text-slate-400 flex items-center gap-1.5">
                <Tag className="h-3 w-3" />
                Category
              </label>
              <Select value={categoryFilter} onValueChange={(value) => {
                setCategoryFilter(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="bg-slate-900 border-2 border-slate-700 text-white h-10 text-sm">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700 text-white">
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="array">Array</SelectItem>
                  <SelectItem value="linkedList">Linked List</SelectItem>
                  <SelectItem value="graph">Graph</SelectItem>
                  <SelectItem value="dp">Dynamic Programming</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sort By */}
            <div className="space-y-1.5 min-w-[150px] flex-1 sm:flex-none">
              <label className="text-xs text-slate-400 flex items-center gap-1.5">
                <Filter className="h-3 w-3" />
                Sort By
              </label>
              <Select value={sortBy} onValueChange={(value) => {
                setSortBy(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="bg-slate-900 border-2 border-slate-700 text-white h-10 text-sm">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700 text-white">
                  <SelectItem value="title">Title</SelectItem>
                  <SelectItem value="difficulty">Difficulty</SelectItem>
                  <SelectItem value="date">Date Created</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sort Order */}
            <div className="space-y-1.5 min-w-[120px] flex-1 sm:flex-none">
              <label className="text-xs text-slate-400">Order</label>
              <Select value={sortOrder} onValueChange={(value) => {
                setSortOrder(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="bg-slate-900 border-2 border-slate-700 text-white h-10 text-sm">
                  <SelectValue placeholder="Order" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700 text-white">
                  <SelectItem value="asc">Ascending</SelectItem>
                  <SelectItem value="desc">Descending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Items Per Page */}
          <div className="space-y-1.5 min-w-[120px]">
            <label className="text-xs text-slate-400">Show</label>
            <Select 
              value={itemsPerPage.toString()} 
              onValueChange={(value) => {
                setItemsPerPage(parseInt(value));
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="bg-slate-900 border-2 border-slate-700 text-white h-10 text-sm">
                <SelectValue placeholder="Per page" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700 text-white">
                <SelectItem value="6">6 per page</SelectItem>
                <SelectItem value="9">9 per page</SelectItem>
                <SelectItem value="12">12 per page</SelectItem>
                <SelectItem value="15">15 per page</SelectItem>
                <SelectItem value="20">20 per page</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800/50 backdrop-blur-sm">
              <div className="h-12 w-12 mx-auto mb-6 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                <Terminal className="h-6 w-6 text-white animate-pulse" />
              </div>
              <div className="space-y-4">
                <div className="h-3 w-48 bg-slate-800 rounded-full animate-pulse mx-auto" />
                <div className="h-3 w-32 bg-slate-800 rounded-full animate-pulse mx-auto" />
                <div className="pt-6">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-amber-500 border-t-transparent mx-auto" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Results Summary */}
            <div className="mb-4 text-sm text-slate-400">
              Showing {startIndex + 1}-{Math.min(endIndex, filteredProblems.length)} of {filteredProblems.length} problems
            </div>

            {/* Problems Display - Grid or List View */}
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {currentProblems.map((problem) => (
                  <ProblemGridCard 
                    key={problem._id} 
                    problem={problem} 
                    getDifficultyColor={getDifficultyColor}
                    getCategoryColor={getCategoryColor}
                    formatDate={formatDate}
                  />
                ))}
              </div>
            ) : (
              <div className="mb-8">
                <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-800/50">
                          <th className="text-left p-4 text-slate-400 text-sm font-medium">Problem</th>
                          <th className="text-left p-4 text-slate-400 text-sm font-medium">Category</th>
                          <th className="text-left p-4 text-slate-400 text-sm font-medium">Difficulty</th>
                          <th className="text-left p-4 text-slate-400 text-sm font-medium">Created</th>
                          <th className="text-left p-4 text-slate-400 text-sm font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentProblems.map((problem) => (
                          <ProblemListItem 
                            key={problem._id} 
                            problem={problem} 
                            getDifficultyColor={getDifficultyColor}
                            getCategoryColor={getCategoryColor}
                            formatDate={formatDate}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-6 border-t border-slate-800/50">
                <div className="text-sm text-slate-400">
                  Page {currentPage} of {totalPages}
                </div>
                
                <div className="flex items-center gap-2">
                  {/* First Page */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(1)}
                    disabled={currentPage === 1}
                    className="h-9 w-9 p-0 border-slate-700 disabled:opacity-50"
                  >
                    <ChevronsLeft className="h-4 w-4" />
                  </Button>
                  
                  {/* Previous Page */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="h-9 w-9 p-0 border-slate-700 disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  
                  {/* Page Numbers */}
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "outline"}
                          size="sm"
                          onClick={() => goToPage(pageNum)}
                          className={`h-9 min-w-9 px-3 ${
                            currentPage === pageNum
                              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
                              : 'border-slate-700 text-slate-300'
                          }`}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                    
                    {totalPages > 5 && currentPage < totalPages - 2 && (
                      <>
                        <span className="flex items-center px-2 text-slate-500">...</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => goToPage(totalPages)}
                          className="h-9 min-w-9 px-3 border-slate-700 text-slate-300"
                        >
                          {totalPages}
                        </Button>
                      </>
                    )}
                  </div>
                  
                  {/* Next Page */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="h-9 w-9 p-0 border-slate-700 disabled:opacity-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  
                  {/* Last Page */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="h-9 w-9 p-0 border-slate-700 disabled:opacity-50"
                  >
                    <ChevronsRight className="h-4 w-4" />
                  </Button>
                </div>
                
                {/* Items per page info */}
                <div className="text-sm text-slate-400 hidden sm:block">
                  {itemsPerPage} per page
                </div>
              </div>
            )}

            {/* Empty State */}
            {!loading && filteredProblems.length === 0 && (
              <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl backdrop-blur-sm">
                <CardContent className="p-8 sm:p-12 text-center">
                  <div className="p-4 rounded-full bg-slate-800/50 w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-6 flex items-center justify-center">
                    <AlertCircle className="h-8 w-8 sm:h-10 sm:w-10 text-slate-500" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                    No problems found
                  </h3>
                  <p className="text-slate-400 mb-6 max-w-md mx-auto text-sm sm:text-base">
                    {search || difficultyFilter !== 'all' || categoryFilter !== 'all'
                      ? 'Try changing your search or filter criteria'
                      : 'No problems available to edit'}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button
                      onClick={() => {
                        setSearch('');
                        setDifficultyFilter('all');
                        setCategoryFilter('all');
                        setSortBy('title');
                        setSortOrder('asc');
                      }}
                      variant="outline"
                      className="border-slate-700 text-slate-300"
                    >
                      Clear All Filters
                    </Button>
                    <Button
                      onClick={fetchProblems}
                      className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh List
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// Grid View Card Component
function ProblemGridCard({ problem, getDifficultyColor, getCategoryColor, formatDate }) {
  return (
    <Link to={`/admin/update/${problem._id}`} className="group">
      <Card className="bg-slate-900/50 border-2 border-slate-800/50 hover:border-amber-500/50 hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-300 cursor-pointer backdrop-blur-sm h-full flex flex-col">
        <CardContent className="p-4 sm:p-6 flex-1 flex flex-col">
          {/* Problem Header */}
          <div className="flex justify-between items-start mb-3 sm:mb-4">
            <div className="flex-1 min-w-0">
              <h3 className="text-base sm:text-lg font-semibold text-white truncate group-hover:text-amber-300 transition-colors">
                {problem.title}
              </h3>
            </div>
            <Badge className={`ml-2 text-xs ${getDifficultyColor(problem.difficulty)}`}>
              {problem.difficulty}
            </Badge>
          </div>

          {/* Problem ID */}
          {/* <div className="flex items-center gap-2 mb-3 text-xs sm:text-sm">
            <Hash className="h-3 w-3 text-slate-500" />
            <code className="text-slate-400 font-mono truncate">
              {problem._id.slice(-8)}
            </code>
          </div> */}

          {/* Category */}
          <div className="mb-4">
            <Badge className={`text-xs ${getCategoryColor(problem.tags)}`}>
              <Tag className="h-2.5 w-2.5 mr-1.5" />
              {problem.tags}
            </Badge>
          </div>

          {/* Date if available */}
          {problem.createdAt && (
            <div className="flex items-center gap-2 mb-4 text-xs text-slate-500">
              <Calendar className="h-3 w-3" />
              {formatDate(problem.createdAt)}
            </div>
          )}

          {/* Edit Button */}
          <div className="mt-auto pt-3 sm:pt-4 border-t border-slate-800/50">
            <Button
              size="sm"
              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg shadow-amber-500/25 text-sm"
            >
              <Edit className="h-3.5 w-3.5 mr-2" />
              Edit Problem
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

// List View Row Component
function ProblemListItem({ problem, getDifficultyColor, getCategoryColor, formatDate }) {
  return (
    <tr className="border-b border-slate-800/30 hover:bg-slate-800/30 transition-colors">
      <td className="p-4">
        <Link to={`/admin/update/${problem._id}`} className="group block">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-800/50 group-hover:bg-amber-900/20 transition-colors">
              <FileText className="h-4 w-4 text-slate-400 group-hover:text-amber-400" />
            </div>
            <div>
              <div className="font-medium text-white group-hover:text-amber-300 transition-colors">
                {problem.title}
              </div>
              <div className="text-xs text-slate-500 font-mono mt-0.5">
                ID: {problem._id.slice(-8)}
              </div>
            </div>
          </div>
        </Link>
      </td>
      <td className="p-4">
        <Badge className={getCategoryColor(problem.tags)}>
          {problem.tags}
        </Badge>
      </td>
      <td className="p-4">
        <Badge className={getDifficultyColor(problem.difficulty)}>
          {problem.difficulty}
        </Badge>
      </td>
      <td className="p-4 text-sm text-slate-400">
        {formatDate(problem.createdAt)}
      </td>
      <td className="p-4">
        <Link to={`/admin/update/${problem._id}`}>
          <Button
            size="sm"
            className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg shadow-amber-500/25"
          >
            <Edit className="h-3.5 w-3.5 mr-2" />
            Edit
          </Button>
        </Link>
      </td>
    </tr>
  );
}

export default AdminUpdateList;