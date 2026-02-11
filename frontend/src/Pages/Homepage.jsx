
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import { logoutUser } from '../authSlice';

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { 
  Search, 
  X, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  MoreHorizontal,
  User,
  Shield,
  LogOut,
  Filter,
  Eye,
  CheckCircle,
  Code2,
  Zap,
  BarChart3,
  Target,
  Sparkles,
  Cpu,
  Terminal,
  TrendingUp,
  BookOpen
} from "lucide-react";

function Homepage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [problemsPerPage] = useState(10); // Number of problems to show per page

  useEffect(() => {
    const fetchProblems = async () => {
      const { data } = await axiosClient.get('/problem/getAllProblem');
      setProblems(data);
    };

    const fetchSolvedProblems = async () => {
      const { data } = await axiosClient.get('/problem/problemSolvedByUser');
      setSolvedProblems(data);
    };

    fetchProblems();
    if (user) fetchSolvedProblems();
  }, [user]);

  const handleLogout = () => {
    dispatch(logoutUser());
    setSolvedProblems([]);
  };

  const filteredProblems = problems.filter(problem => {
    const difficultyMatch =
      filters.difficulty === 'all' || problem.difficulty === filters.difficulty;

    const tagMatch =
      filters.tag === 'all' || problem.tags === filters.tag;

    const statusMatch =
      filters.status === 'all' ||
      (filters.status === 'solved' && solvedProblems.some(sp => sp._id === problem._id));

    // Search filter - check title or tags
    const searchMatch = searchQuery === '' || 
      problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      problem.tags.toLowerCase().includes(searchQuery.toLowerCase());

    return difficultyMatch && tagMatch && statusMatch && searchMatch;
  });

  // Calculate pagination
  const indexOfLastProblem = currentPage * problemsPerPage;
  const indexOfFirstProblem = indexOfLastProblem - problemsPerPage;
  const currentProblems = filteredProblems.slice(indexOfFirstProblem, indexOfLastProblem);
  const totalPages = Math.ceil(filteredProblems.length / problemsPerPage);

  // Reset to page 1 when filters or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, searchQuery]);

  const clearSearch = () => {
    setSearchQuery('');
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

  const goToPage = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  // Generate page numbers to show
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

  const getDifficultyGradient = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'from-emerald-500 to-teal-500';
      case 'medium': return 'from-amber-500 to-orange-500';
      case 'hard': return 'from-rose-500 to-red-500';
      default: return 'from-slate-500 to-slate-600';
    }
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
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-purple-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-[#121212]/95 border-b border-slate-800/50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/20">
                <Terminal className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  CodeArena
                </h1>
                <p className="text-xs text-slate-400">Master algorithms, one problem at a time</p>
              </div>
            </div>

            {/* User Profile Dropdown */}
            <div className="relative group">
              <Button variant="ghost" className="gap-2 text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20">
                    <User className="h-4 w-4 text-blue-400" />
                  </div>
                  <div className="text-left hidden sm:block">
                    <div className="font-medium text-white">{user?.firstName}</div>
                    <div className="text-xs text-slate-400 capitalize">{user?.role}</div>
                  </div>
                  <ChevronDown className="h-4 w-4 text-slate-500" />
                </div>
              </Button>

              <div className="absolute right-0 mt-2 w-56 bg-slate-900/95 backdrop-blur-xl rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 border border-slate-800/50">
                {/* Profile */}
                <NavLink
                  to={`/profile/:${user?._id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800/50 rounded-t-xl transition-colors"
                >
                  <User className="h-4 w-4 text-blue-400" />
                  <span className="text-white">Profile</span>
                </NavLink>

                {/* Admin (only for admin role) */}
                {user?.role === "admin" && (
                  <NavLink
                    to="/admin"
                    className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800/50 transition-colors"
                  >
                    <Shield className="h-4 w-4 text-purple-400" />
                    <span className="text-white">Admin Panel</span>
                  </NavLink>
                )}

                {/* Divider */}
                <div className="h-px bg-slate-800/50 mx-2" />

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-rose-500/10 rounded-b-xl transition-colors text-left"
                >
                  <LogOut className="h-4 w-4 text-rose-400" />
                  <span className="text-rose-400">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* CONTENT */}
      <div className="container mx-auto px-6 py-8 max-w-7xl relative z-10">
        {/* Header Section */}
        <div className="mb-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 mb-4">
                <Zap className="h-3.5 w-3.5 text-blue-400" />
                <span className="text-sm font-semibold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Practice Arena
                </span>
              </div>
              
              <h1 className="text-4xl lg:text-5xl font-bold mb-3">
                <span className="bg-gradient-to-r from-white via-blue-200 to-white bg-clip-text text-transparent">
                  Algorithm
                </span>
                <br />
                <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Challenges
                </span>
              </h1>
              
              <p className="text-lg text-slate-400 max-w-3xl">
                Sharpen your problem-solving skills with our curated collection of coding challenges
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
              <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-white mb-1">{problems.length}</div>
                <div className="text-xs text-slate-400">Total Problems</div>
              </div>
              <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-white mb-1">{solvedProblems.length}</div>
                <div className="text-xs text-slate-400">Solved</div>
              </div>
              <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-white mb-1">
                  {problems.filter(p => p.difficulty?.toLowerCase() === 'easy').length}
                </div>
                <div className="text-xs text-emerald-400">Easy</div>
              </div>
              <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-white mb-1">
                  {problems.filter(p => p.difficulty?.toLowerCase() === 'medium').length}
                </div>
                <div className="text-xs text-amber-400">Medium</div>
              </div>
              <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-white mb-1">
                  {problems.filter(p => p.difficulty?.toLowerCase() === 'hard').length}
                </div>
                <div className="text-xs text-rose-400">Hard</div>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-500" />
              <Input
                type="text"
                placeholder="Search problems by title, category, or difficulty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-12 bg-slate-900/50 border-2 border-slate-800 text-white placeholder:text-slate-500 h-14 rounded-xl text-lg focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 hover:bg-slate-800/50 rounded-lg transition-colors"
                >
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              )}
            </div>
            {searchQuery && (
              <div className="mt-3 flex items-center justify-between">
                <p className="text-sm text-slate-400">
                  Searching for: <span className="text-blue-400 font-medium">"{searchQuery}"</span>
                </p>
                <button
                  onClick={clearSearch}
                  className="text-sm text-blue-400 hover:text-blue-300 hover:underline transition-colors"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Filters Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Filter className="h-5 w-5 text-slate-400" />
            <h2 className="text-lg font-semibold text-white">Filter Problems</h2>
            <Badge className="bg-slate-800/50 text-slate-300 border-slate-700">
              {filteredProblems.length} results
            </Badge>
          </div>
          
          <div className="flex flex-wrap gap-4">
            {/* Status Filter */}
            <div className="min-w-[200px]">
              <Select
                value={filters.status}
                onValueChange={(value) =>
                  setFilters({ ...filters, status: value })
                }
              >
                <SelectTrigger className="bg-slate-900 border-2 border-slate-800 text-white h-12 rounded-xl">
                  <SelectValue placeholder="All Problems" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                  <SelectItem value="all" className="hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-slate-400" />
                      All Problems
                    </div>
                  </SelectItem>
                  <SelectItem value="solved" className="hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-400" />
                      Solved Problems
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Difficulty Filter */}
            <div className="min-w-[200px]">
              <Select
                value={filters.difficulty}
                onValueChange={(value) =>
                  setFilters({ ...filters, difficulty: value })
                }
              >
                <SelectTrigger className="bg-slate-900 border-2 border-slate-800 text-white h-12 rounded-xl">
                  <SelectValue placeholder="All Difficulties" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                  <SelectItem value="all" className="hover:bg-slate-800">
                    All Difficulties
                  </SelectItem>
                  <SelectItem value="easy" className="hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-emerald-500" />
                      <span className="text-emerald-400">Easy</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="medium" className="hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-amber-500" />
                      <span className="text-amber-400">Medium</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="hard" className="hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-rose-500" />
                      <span className="text-rose-400">Hard</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Tag Filter */}
            <div className="min-w-[200px]">
              <Select
                value={filters.tag}
                onValueChange={(value) =>
                  setFilters({ ...filters, tag: value })
                }
              >
                <SelectTrigger className="bg-slate-900 border-2 border-slate-800 text-white h-12 rounded-xl">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                  <SelectItem value="all" className="hover:bg-slate-800">
                    All Categories
                  </SelectItem>
                  <SelectItem value="array" className="hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <Cpu className="h-4 w-4 text-blue-400" />
                      Array
                    </div>
                  </SelectItem>
                  <SelectItem value="linkedList" className="hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-purple-400" />
                      Linked List
                    </div>
                  </SelectItem>
                  <SelectItem value="graph" className="hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-emerald-400" />
                      Graph
                    </div>
                  </SelectItem>
                  <SelectItem value="dp" className="hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-orange-400" />
                      Dynamic Programming
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reset Filters */}
            {(filters.difficulty !== 'all' || filters.tag !== 'all' || filters.status !== 'all') && (
              <Button
                variant="outline"
                onClick={() => setFilters({ difficulty: 'all', tag: 'all', status: 'all' })}
                className="border-slate-700 text-slate-300 hover:bg-slate-800 h-12"
              >
                <X className="h-4 w-4 mr-2" />
                Reset Filters
              </Button>
            )}
          </div>
        </div>

        {/* Problems Grid */}
        <div className="space-y-4 mb-10">
          {currentProblems.length === 0 ? (
            <div className="text-center py-16 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
              <Search className="h-16 w-16 text-slate-600 mx-auto mb-6" />
              <h3 className="text-xl font-semibold text-white mb-2">
                {searchQuery ? 'No matching problems found' : 'No problems available yet'}
              </h3>
              <p className="text-slate-400 mb-6 max-w-md mx-auto">
                {searchQuery ? 'Try adjusting your search or filters to find what you\'re looking for' : 'Check back soon for new challenges'}
              </p>
              {searchQuery && (
                <Button
                  onClick={clearSearch}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
                >
                  <Search className="h-4 w-4 mr-2" />
                  Clear Search
                </Button>
              )}
            </div>
          ) : (
            currentProblems.map(problem => {
              const solved = solvedProblems.some(sp => sp._id === problem._id);
              
              return (
                <Card
                  key={problem._id}
                  className="group relative overflow-hidden bg-slate-900/50 border-2 border-slate-800/50 hover:border-slate-700/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/5"
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${getDifficultyGradient(problem.difficulty)} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                  
                  <CardContent className="p-6 relative">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="flex-1 space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <NavLink
                              to={`/problem/${problem._id}`}
                              className="text-xl lg:text-2xl font-bold text-white hover:text-blue-300 transition-colors group-hover:translate-x-1 inline-block"
                            >
                              {problem.title}
                              <ChevronRight className="h-4 w-4 ml-2 inline opacity-0 group-hover:opacity-100 transition-all" />
                            </NavLink>
                            
                            <div className="flex flex-wrap gap-2">
                              <Badge className={`bg-gradient-to-r ${getDifficultyGradient(problem.difficulty)} text-white border-0`}>
                                {problem.difficulty}
                              </Badge>
                              <Badge variant="outline" className="border-slate-700 text-slate-300 bg-slate-800/50">
                                {problem.tags}
                              </Badge>
                              {solved && (
                                <Badge className="bg-emerald-900/50 text-emerald-300 border-emerald-800 flex items-center gap-1.5">
                                  <CheckCircle className="h-3.5 w-3.5" />
                                  Solved
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          {/* Stats for mobile */}
                          <div className="lg:hidden flex flex-col items-end gap-1">
                            {/* {solved && (
                              <Badge className="bg-emerald-900/50 text-emerald-300 border-emerald-800 text-xs">
                                Solved
                              </Badge>
                            )} */}
                            <Badge variant="outline" className="border-slate-700 text-slate-400 text-xs">
                              {problem.difficulty}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {/* {solved && (
                          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-900/30 border border-emerald-800/50">
                            <CheckCircle className="h-4 w-4 text-emerald-400" />
                            <span className="text-sm font-medium text-emerald-300">Solved</span>
                          </div>
                        )} */}
                        
                        <Button
                          asChild
                          className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-lg shadow-blue-500/25 px-6 py-6"
                        >
                          <NavLink to={`/problem/${problem._id}`}>
                            <Code2 className="h-4 w-4 mr-2" />
                            Solve Challenge
                          </NavLink>
                        </Button>
                      </div>
                    </div>
                    
                    {/* Hover effect line */}
                    <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 group-hover:w-full transition-all duration-500" />
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* PAGINATION */}
        {filteredProblems.length > problemsPerPage && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-slate-800/50 pt-8">
            <div className="text-sm text-slate-400">
              Showing <span className="font-semibold text-white">{indexOfFirstProblem + 1}</span> -{" "}
              <span className="font-semibold text-white">{Math.min(indexOfLastProblem, filteredProblems.length)}</span> of{" "}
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
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg' 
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
      </div>
    </div>
  );
}

export default Homepage;



