import { useEffect, useState } from 'react';
import axiosClient from '../utils/axiosClient'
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
import Navbar from '../components/Navbar';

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
        for (let i = 1; i <= maxPagesToShow; i++) {
          pageNumbers.push(i);
        }
        if (maxPagesToShow < totalPages) {
          pageNumbers.push('...');
          pageNumbers.push(totalPages);
        }
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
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
    if (difficulty === 'easy') return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    if (difficulty === 'medium') return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    if (difficulty === 'hard') return 'bg-red-500/10 text-red-400 border border-red-500/20';
    return 'text-[#8888a0]';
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
            <div className="absolute -inset-4 rounded-full blur-xl opacity-20 animate-pulse" style={{ background: 'linear-gradient(135deg, #6366f1, #3b82f6)' }} />
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-[#6366f1] border-t-transparent relative z-10" />
          </div>
          <p className="mt-6 text-[#8888a0] text-lg">Loading problem management...</p>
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
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-red-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-[#6366f1]/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full backdrop-blur-xl" style={{ background: 'rgba(10,10,15,0.95)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="container mx-auto px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl" style={{ background: 'linear-gradient(135deg, #ef4444, #f97316)' }}>
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-red-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                  Problem Management
                </h1>
                <p className="text-sm text-[#8888a0]">
                  Manage and delete problems from the platform
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="px-3 py-1.5 rounded-lg text-sm text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <Terminal className="h-3 w-3 mr-1 inline" />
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
                  <div className="p-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                    <AlertTriangle className="h-5 w-5 text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#f0f0f5]">Danger Zone</h3>
                    <p className="text-sm text-[#8888a0]">Delete problems permanently from the platform</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#555566]" />
                  <input
                    type="text"
                    placeholder="Search problems by title or tags..."
                    className="w-full pl-10 pr-4 px-3 py-2.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <button
                  className="flex items-center gap-2 px-4 py-2.5 text-[#8888a0] rounded-xl transition-colors hover:text-[#f0f0f5]"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  onClick={fetchProblems}
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh
                </button>
              </div>
            </div>

            {/* Stats Row */}
            <div className="flex flex-wrap gap-4 mt-6 pt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <span className="px-3 py-1.5 rounded-lg text-sm text-emerald-400" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                Easy: {problems.filter(p => p.difficulty === 'easy').length}
              </span>
              <span className="px-3 py-1.5 rounded-lg text-sm text-amber-400" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
                Medium: {problems.filter(p => p.difficulty === 'medium').length}
              </span>
              <span className="px-3 py-1.5 rounded-lg text-sm text-red-400" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                Hard: {problems.filter(p => p.difficulty === 'hard').length}
              </span>
            </div>

            {/* Pagination Controls - Top */}
            {filteredProblems.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="text-sm text-[#8888a0]">
                  Showing <span className="font-semibold text-[#f0f0f5]">{indexOfFirstItem + 1}</span> -{" "}
                  <span className="font-semibold text-[#f0f0f5]">{Math.min(indexOfLastItem, filteredProblems.length)}</span> of{" "}
                  <span className="font-semibold text-[#f0f0f5]">{filteredProblems.length}</span> problems
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[#8888a0] font-medium">Show</span>
                    <div className="relative">
                      <select
                        value={itemsPerPage}
                        onChange={handleItemsPerPageChange}
                        className="appearance-none text-sm text-[#f0f0f5] rounded-lg pl-3 pr-8 py-2 outline-none focus:ring-2 focus:ring-[#6366f1]/40 cursor-pointer"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                      >
                        <option value={5} style={{ background: '#0a0a0f' }}>5</option>
                        <option value={10} style={{ background: '#0a0a0f' }}>10</option>
                        <option value={20} style={{ background: '#0a0a0f' }}>20</option>
                        <option value={50} style={{ background: '#0a0a0f' }}>50</option>
                      </select>
                      <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <svg className="w-4 h-4 text-[#8888a0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    <span className="text-sm text-[#8888a0] font-medium">problems</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 rounded-xl p-4 flex items-start gap-3" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-red-300">Error Loading Problems</h4>
              <p className="text-red-400 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Problems Table */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.1)' }}>
                <Terminal className="h-5 w-5 text-red-400" />
              </div>
              <div>
                <h3 className="text-[#f0f0f5] font-semibold">Available Problems</h3>
                <p className="text-sm text-[#8888a0]">Select a problem to delete permanently</p>
              </div>
            </div>
            {filteredProblems.length > 0 && (
              <span className="px-3 py-1.5 rounded-lg text-xs text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                Page {currentPage} of {totalPages}
              </span>
            )}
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
                    <th className="text-right text-[#555566] font-semibold py-4 px-6 w-48">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentProblems.length === 0 ? (
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      <td colSpan={5} className="py-12 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="p-4 rounded-full mb-4" style={{ background: 'rgba(255,255,255,0.04)' }}>
                            <FileX2 className="h-8 w-8 text-[#555566]" />
                          </div>
                          <h3 className="text-lg font-semibold text-[#f0f0f5] mb-2">No problems found</h3>
                          <p className="text-[#8888a0]">
                            {searchQuery ? `No results for "${searchQuery}"` : 'No problems available'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentProblems.map((problem, index) => (
                      <tr
                        key={problem._id}
                        className="group transition-colors hover:bg-white/[0.02]"
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center">
                            <div className="w-8 h-8 flex items-center justify-center rounded-lg text-[#555566] font-mono" style={{ background: 'rgba(255,255,255,0.04)' }}>
                              {indexOfFirstItem + index + 1}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="space-y-1">
                            <div className="text-[#f0f0f5] font-medium group-hover:text-red-300 transition-colors">
                              {problem.title}
                            </div>
                            <div className="text-xs text-[#555566] truncate max-w-md">
                              ID: {problem._id.substring(0, 8)}...
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${getDifficultyColor(problem.difficulty)}`}>
                            {problem.difficulty ? problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1) : 'N/A'}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="px-2.5 py-1 rounded-lg text-xs text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                            {problem.tags || 'N/A'}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleDelete(problem._id)}
                              disabled={deletingId === problem._id}
                              className="flex items-center gap-2 px-3 py-1.5 text-red-400 rounded-xl text-sm transition-colors disabled:opacity-50"
                              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
                            >
                              {deletingId === problem._id ? (
                                <>
                                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-red-400 border-t-transparent" />
                                  Deleting...
                                </>
                              ) : (
                                <>
                                  <Trash2 className="h-4 w-4" />
                                  Delete
                                </>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls - Bottom */}
            {filteredProblems.length > itemsPerPage && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 px-6 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="text-sm text-[#8888a0]">
                  Showing <span className="font-semibold text-[#f0f0f5]">{indexOfFirstItem + 1}</span> -{" "}
                  <span className="font-semibold text-[#f0f0f5]">{Math.min(indexOfLastItem, filteredProblems.length)}</span> of{" "}
                  <span className="font-semibold text-[#f0f0f5]">{filteredProblems.length}</span> problems
                </div>

                <div className="flex items-center gap-2">
                  {/* Previous Button */}
                  <button
                    onClick={goToPrevPage}
                    disabled={currentPage === 1}
                    className="flex items-center gap-2 px-3 py-2 text-[#8888a0] rounded-xl text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">Previous</span>
                  </button>

                  {/* Page Numbers */}
                  <div className="flex items-center gap-1">
                    {getPageNumbers().map((pageNumber, index) => (
                      pageNumber === '...' ? (
                        <div key={`ellipsis-${index}`} className="px-3 py-1">
                          <MoreHorizontal className="h-4 w-4 text-[#555566]" />
                        </div>
                      ) : (
                        <button
                          key={pageNumber}
                          onClick={() => goToPage(pageNumber)}
                          className={`h-10 min-w-[40px] px-3 rounded-xl text-sm ${
                            currentPage === pageNumber
                              ? 'text-white'
                              : 'text-[#8888a0]'
                          }`}
                          style={currentPage === pageNumber
                            ? { background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }
                            : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }
                          }
                        >
                          {pageNumber}
                        </button>
                      )
                    ))}
                  </div>

                  {/* Next Button */}
                  <button
                    onClick={goToNextPage}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-2 px-3 py-2 text-[#8888a0] rounded-xl text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="text-sm text-[#555566] hidden sm:block">
                  Page {currentPage} of {totalPages}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Warning Card */}
        <div className="mt-8">
          <div className="glass rounded-2xl p-6" style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)' }}>
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg flex-shrink-0" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                <AlertTriangle className="h-6 w-6 text-red-400" />
              </div>
              <div>
                <h4 className="text-lg font-semibold text-[#f0f0f5] mb-2">Warning: Irreversible Action</h4>
                <p className="text-sm text-[#8888a0]">
                  Deleting a problem will permanently remove it from the database. This action cannot be undone.
                  All related submissions, test cases, and code templates will also be deleted.
                </p>
              </div>
            </div>
          </div>
        </div>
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

export default AdminDelete;
