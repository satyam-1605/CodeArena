import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import axiosClient from '../utils/axiosClient';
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
  Edit,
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
import Navbar from '../components/Navbar';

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
          const difficultyOrder = { 'easy': 1, 'medium': 2, 'hard': 3 };
          aValue = difficultyOrder[a.difficulty] || 0;
          bValue = difficultyOrder[b.difficulty] || 0;
          break;
        case 'date':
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
      case 'easy': return 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20';
      case 'medium': return 'text-amber-400 bg-amber-500/10 border border-amber-500/20';
      case 'hard': return 'text-rose-400 bg-rose-500/10 border border-rose-500/20';
      default: return 'text-[#8888a0]';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'array': return 'text-blue-400 bg-blue-500/10';
      case 'linkedList': return 'text-purple-400 bg-purple-500/10';
      case 'graph': return 'text-emerald-400 bg-emerald-500/10';
      case 'dp': return 'text-orange-400 bg-orange-500/10';
      default: return 'text-[#8888a0] bg-white/[0.04]';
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
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                <Layers className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-[#6366f1] via-[#818cf8] to-[#3b82f6] bg-clip-text text-transparent">
                  Select Problem to Edit
                </h1>
                <p className="text-xs sm:text-sm text-[#8888a0]">
                  Choose a problem from the list to update
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <span className="px-3 py-1.5 rounded-lg text-xs sm:text-sm text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                {filteredProblems.length} problem{filteredProblems.length !== 1 ? 's' : ''}
              </span>
              <button
                type="button"
                onClick={() => window.history.back()}
                className="flex items-center gap-1 sm:gap-2 px-3 py-1.5 text-[#8888a0] hover:text-[#f0f0f5] rounded-xl text-xs sm:text-sm transition-colors"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 rotate-180" />
                <span className="hidden sm:inline">Back</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-7xl relative z-10">
        {/* Controls Bar */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#555566]" />
            <input
              placeholder="Search problems by title or category..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 px-3 py-2.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40 h-12"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            />
          </div>

          {/* View Toggle */}
          <div className="flex gap-2">
            <div className="flex rounded-xl p-1" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <button
                type="button"
                onClick={() => {
                  setViewMode('grid');
                  setItemsPerPage(9);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'text-[#6366f1]' : 'text-[#555566]'}`}
                style={viewMode === 'grid' ? { background: 'rgba(99,102,241,0.15)' } : {}}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('list');
                  setItemsPerPage(10);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg transition-colors ${viewMode === 'list' ? 'text-[#6366f1]' : 'text-[#555566]'}`}
                style={viewMode === 'list' ? { background: 'rgba(99,102,241,0.15)' } : {}}
              >
                <List className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={fetchProblems}
              className="flex items-center gap-2 h-12 px-4 text-[#8888a0] rounded-xl transition-colors hover:text-[#f0f0f5]"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <RefreshCw className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        {/* Filters and Sort Row */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex flex-wrap gap-3 flex-1">
            {/* Difficulty Filter */}
            <div className="space-y-1.5 min-w-[150px] flex-1 sm:flex-none">
              <label className="text-xs text-[#8888a0] flex items-center gap-1.5">
                <Brain className="h-3 w-3" />
                Difficulty
              </label>
              <Select value={difficultyFilter} onValueChange={(value) => {
                setDifficultyFilter(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="bg-white/[0.04] border-white/[0.08] text-[#f0f0f5] h-10 text-sm rounded-xl">
                  <SelectValue placeholder="All difficulties" />
                </SelectTrigger>
                <SelectContent className="bg-[#16161e] border-white/[0.08] text-[#f0f0f5]">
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
              <label className="text-xs text-[#8888a0] flex items-center gap-1.5">
                <Tag className="h-3 w-3" />
                Category
              </label>
              <Select value={categoryFilter} onValueChange={(value) => {
                setCategoryFilter(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="bg-white/[0.04] border-white/[0.08] text-[#f0f0f5] h-10 text-sm rounded-xl">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent className="bg-[#16161e] border-white/[0.08] text-[#f0f0f5]">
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
              <label className="text-xs text-[#8888a0] flex items-center gap-1.5">
                <Filter className="h-3 w-3" />
                Sort By
              </label>
              <Select value={sortBy} onValueChange={(value) => {
                setSortBy(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="bg-white/[0.04] border-white/[0.08] text-[#f0f0f5] h-10 text-sm rounded-xl">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="bg-[#16161e] border-white/[0.08] text-[#f0f0f5]">
                  <SelectItem value="title">Title</SelectItem>
                  <SelectItem value="difficulty">Difficulty</SelectItem>
                  <SelectItem value="date">Date Created</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sort Order */}
            <div className="space-y-1.5 min-w-[120px] flex-1 sm:flex-none">
              <label className="text-xs text-[#8888a0]">Order</label>
              <Select value={sortOrder} onValueChange={(value) => {
                setSortOrder(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="bg-white/[0.04] border-white/[0.08] text-[#f0f0f5] h-10 text-sm rounded-xl">
                  <SelectValue placeholder="Order" />
                </SelectTrigger>
                <SelectContent className="bg-[#16161e] border-white/[0.08] text-[#f0f0f5]">
                  <SelectItem value="asc">Ascending</SelectItem>
                  <SelectItem value="desc">Descending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Items Per Page */}
          <div className="space-y-1.5 min-w-[120px]">
            <label className="text-xs text-[#8888a0]">Show</label>
            <Select
              value={itemsPerPage.toString()}
              onValueChange={(value) => {
                setItemsPerPage(parseInt(value));
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="bg-white/[0.04] border-white/[0.08] text-[#f0f0f5] h-10 text-sm rounded-xl">
                <SelectValue placeholder="Per page" />
              </SelectTrigger>
              <SelectContent className="bg-[#16161e] border-white/[0.08] text-[#f0f0f5]">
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
            <div className="p-6 rounded-2xl glass">
              <div className="h-12 w-12 mx-auto mb-6 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                <Terminal className="h-6 w-6 text-white animate-pulse" />
              </div>
              <div className="space-y-4">
                <div className="h-3 w-48 rounded-full animate-pulse mx-auto" style={{ background: 'rgba(255,255,255,0.06)' }} />
                <div className="h-3 w-32 rounded-full animate-pulse mx-auto" style={{ background: 'rgba(255,255,255,0.06)' }} />
                <div className="pt-6">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#6366f1] border-t-transparent mx-auto" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Results Summary */}
            <div className="mb-4 text-sm text-[#8888a0]">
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
                <div className="glass rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                          <th className="text-left p-4 text-[#555566] text-sm font-medium">Problem</th>
                          <th className="text-left p-4 text-[#555566] text-sm font-medium">Category</th>
                          <th className="text-left p-4 text-[#555566] text-sm font-medium">Difficulty</th>
                          <th className="text-left p-4 text-[#555566] text-sm font-medium">Created</th>
                          <th className="text-left p-4 text-[#555566] text-sm font-medium">Actions</th>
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
                </div>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="text-sm text-[#8888a0]">
                  Page {currentPage} of {totalPages}
                </div>

                <div className="flex items-center gap-2">
                  {/* First Page */}
                  <button
                    onClick={() => goToPage(1)}
                    disabled={currentPage === 1}
                    className="h-9 w-9 flex items-center justify-center rounded-xl text-[#8888a0] disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <ChevronsLeft className="h-4 w-4" />
                  </button>

                  {/* Previous Page */}
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="h-9 w-9 flex items-center justify-center rounded-xl text-[#8888a0] disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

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
                        <button
                          key={pageNum}
                          onClick={() => goToPage(pageNum)}
                          className={`h-9 min-w-[36px] px-3 rounded-xl text-sm ${
                            currentPage === pageNum
                              ? 'text-white'
                              : 'text-[#8888a0]'
                          }`}
                          style={currentPage === pageNum
                            ? { background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }
                            : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }
                          }
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    {totalPages > 5 && currentPage < totalPages - 2 && (
                      <>
                        <span className="flex items-center px-2 text-[#555566]">...</span>
                        <button
                          onClick={() => goToPage(totalPages)}
                          className="h-9 min-w-[36px] px-3 rounded-xl text-sm text-[#8888a0]"
                          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                        >
                          {totalPages}
                        </button>
                      </>
                    )}
                  </div>

                  {/* Next Page */}
                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="h-9 w-9 flex items-center justify-center rounded-xl text-[#8888a0] disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>

                  {/* Last Page */}
                  <button
                    onClick={() => goToPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="h-9 w-9 flex items-center justify-center rounded-xl text-[#8888a0] disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <ChevronsRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Items per page info */}
                <div className="text-sm text-[#555566] hidden sm:block">
                  {itemsPerPage} per page
                </div>
              </div>
            )}

            {/* Empty State */}
            {!loading && filteredProblems.length === 0 && (
              <div className="glass rounded-2xl">
                <div className="p-8 sm:p-12 text-center">
                  <div className="p-4 rounded-full w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-6 flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <AlertCircle className="h-8 w-8 sm:h-10 sm:w-10 text-[#555566]" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-[#f0f0f5] mb-2">
                    No problems found
                  </h3>
                  <p className="text-[#8888a0] mb-6 max-w-md mx-auto text-sm sm:text-base">
                    {search || difficultyFilter !== 'all' || categoryFilter !== 'all'
                      ? 'Try changing your search or filter criteria'
                      : 'No problems available to edit'}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button
                      onClick={() => {
                        setSearch('');
                        setDifficultyFilter('all');
                        setCategoryFilter('all');
                        setSortBy('title');
                        setSortOrder('asc');
                      }}
                      className="px-4 py-2.5 text-[#8888a0] rounded-xl transition-colors"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                    >
                      Clear All Filters
                    </button>
                    <button
                      onClick={fetchProblems}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 text-white rounded-xl"
                      style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
                    >
                      <RefreshCw className="h-4 w-4" />
                      Refresh List
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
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
}

// Grid View Card Component
function ProblemGridCard({ problem, getDifficultyColor, getCategoryColor, formatDate }) {
  return (
    <Link to={`/admin/update/${problem._id}`} className="group">
      <div className="glass rounded-2xl h-full flex flex-col cursor-pointer transition-all duration-300 hover:border-[#6366f1]/30" style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="p-4 sm:p-6 flex-1 flex flex-col">
          {/* Problem Header */}
          <div className="flex justify-between items-start mb-3 sm:mb-4">
            <div className="flex-1 min-w-0">
              <h3 className="text-base sm:text-lg font-semibold text-[#f0f0f5] truncate group-hover:text-[#818cf8] transition-colors">
                {problem.title}
              </h3>
            </div>
            <span className={`ml-2 px-2.5 py-1 rounded-lg text-xs font-medium ${getDifficultyColor(problem.difficulty)}`}>
              {problem.difficulty}
            </span>
          </div>

          {/* Category */}
          <div className="mb-4">
            <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${getCategoryColor(problem.tags)}`}>
              <Tag className="h-2.5 w-2.5 mr-1.5 inline" />
              {problem.tags}
            </span>
          </div>

          {/* Date if available */}
          {problem.createdAt && (
            <div className="flex items-center gap-2 mb-4 text-xs text-[#555566]">
              <Calendar className="h-3 w-3" />
              {formatDate(problem.createdAt)}
            </div>
          )}

          {/* Edit Button */}
          <div className="mt-auto pt-3 sm:pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <button
              className="w-full flex items-center justify-center gap-2 px-4 py-2 text-white rounded-xl text-sm"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
            >
              <Edit className="h-3.5 w-3.5" />
              Edit Problem
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}

// List View Row Component
function ProblemListItem({ problem, getDifficultyColor, getCategoryColor, formatDate }) {
  return (
    <tr className="transition-colors hover:bg-white/[0.02]" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <td className="p-4">
        <Link to={`/admin/update/${problem._id}`} className="group block">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg group-hover:bg-[#6366f1]/10 transition-colors" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <FileText className="h-4 w-4 text-[#555566] group-hover:text-[#6366f1]" />
            </div>
            <div>
              <div className="font-medium text-[#f0f0f5] group-hover:text-[#818cf8] transition-colors">
                {problem.title}
              </div>
              <div className="text-xs text-[#555566] font-mono mt-0.5">
                ID: {problem._id.slice(-8)}
              </div>
            </div>
          </div>
        </Link>
      </td>
      <td className="p-4">
        <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${getCategoryColor(problem.tags)}`}>
          {problem.tags}
        </span>
      </td>
      <td className="p-4">
        <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${getDifficultyColor(problem.difficulty)}`}>
          {problem.difficulty}
        </span>
      </td>
      <td className="p-4 text-sm text-[#8888a0]">
        {formatDate(problem.createdAt)}
      </td>
      <td className="p-4">
        <Link to={`/admin/update/${problem._id}`}>
          <button
            className="flex items-center gap-2 px-3 py-1.5 text-white rounded-xl text-sm"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
          >
            <Edit className="h-3.5 w-3.5" />
            Edit
          </button>
        </Link>
      </td>
    </tr>
  );
}

export default AdminUpdateList;
