import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Code2, Menu, X, ChevronDown, User, Shield, LogOut } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../authSlice';

const Navbar = () => {
    const dispatch = useDispatch();
    const { isAuthenticated, user } = useSelector((state) => state.auth);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();

    const handleLogout = () => { dispatch(logoutUser()); };

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 10);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { name: 'Home', path: '/home' },
        { name: 'Leaderboard', path: '/leaderboard' },
        { name: 'Contests', path: '/contests' },
        { name: 'Multiplayer', path: '/multiplayer' },
        { name: 'Visualizer', path: '/visualizer' },
        { name: 'AI Interview', path: '/interview' },
    ];

    const isActive = (path) => {
        if (path === '/home' && location.pathname !== '/home') return false;
        return location.pathname.startsWith(path);
    };

    return (
        <nav
            className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 font-inter"
            style={{
                background: 'rgba(10,10,15,0.95)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderBottom: isScrolled ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent'
            }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <Code2 size={24} className="text-[#6366f1] group-hover:scale-110 transition-transform" />
                        <span className="text-xl font-bold gradient-text">CodeArena</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                className="px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                                style={isActive(link.path) ? {
                                    background: 'rgba(99,102,241,0.12)',
                                    color: '#818cf8'
                                } : {
                                    color: '#8888a0'
                                }}
                                onMouseEnter={(e) => { if (!isActive(link.path)) e.target.style.color = '#f0f0f5'; }}
                                onMouseLeave={(e) => { if (!isActive(link.path)) e.target.style.color = '#8888a0'; }}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    {/* Desktop Auth */}
                    <div className="hidden md:flex items-center gap-3">
                        {!isAuthenticated ? (
                            <>
                                <Link to="/login" className="text-sm font-medium text-[#8888a0] hover:text-[#f0f0f5] transition-colors">
                                    Login
                                </Link>
                                <Link
                                    to="/signup"
                                    className="btn-shimmer px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all hover:scale-[1.02] shadow-md shadow-indigo-500/20"
                                    style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1, #8b5cf6)' }}
                                >
                                    Get Started
                                </Link>
                            </>
                        ) : (
                            <div className="relative group">
                                <button className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors" style={{ color: '#8888a0' }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.15)' }}>
                                        <User size={16} className="text-[#6366f1]" />
                                    </div>
                                    <span className="text-sm font-medium text-[#f0f0f5] hidden sm:block">{user?.firstName || 'User'}</span>
                                    <ChevronDown size={14} />
                                </button>

                                <div
                                    className="absolute right-0 mt-2 w-48 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 overflow-hidden"
                                    style={{ background: '#121218', border: '1px solid rgba(255,255,255,0.08)' }}
                                >
                                    <Link
                                        to={`/profile/${user?._id}`}
                                        className="flex items-center gap-3 px-4 py-3 text-sm text-[#8888a0] hover:text-[#f0f0f5] transition-colors"
                                        style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <User size={16} /> Profile
                                    </Link>

                                    {user?.role === "admin" && (
                                        <Link
                                            to="/admin"
                                            className="flex items-center gap-3 px-4 py-3 text-sm text-[#8888a0] hover:text-[#f0f0f5] transition-colors"
                                            style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <Shield size={16} /> Admin Panel
                                        </Link>
                                    )}

                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:text-red-300 transition-colors text-left"
                                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239,68,68,0.06)'}
                                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <LogOut size={16} /> Logout
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden p-2 rounded-lg transition-colors text-[#8888a0] hover:text-[#f0f0f5]"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        style={{ background: isMobileMenuOpen ? 'rgba(255,255,255,0.04)' : 'transparent' }}
                    >
                        {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <div
                className="md:hidden overflow-hidden transition-all duration-300 ease-in-out"
                style={{
                    maxHeight: isMobileMenuOpen ? '400px' : '0',
                    opacity: isMobileMenuOpen ? 1 : 0,
                    background: 'rgba(10,10,15,0.95)',
                    backdropFilter: 'blur(24px)',
                    borderBottom: isMobileMenuOpen ? '1px solid rgba(255,255,255,0.06)' : 'none'
                }}
            >
                <div className="px-4 py-4 space-y-1">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block px-4 py-3 rounded-lg text-base font-medium transition-colors"
                            style={isActive(link.path) ? { background: 'rgba(99,102,241,0.12)', color: '#818cf8' } : { color: '#8888a0' }}
                        >
                            {link.name}
                        </Link>
                    ))}
                    <div className="pt-4 mt-2 space-y-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        {!isAuthenticated ? (
                            <>
                                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center px-4 py-3 text-base font-medium rounded-lg text-[#8888a0]" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                                    Login
                                </Link>
                                <Link to="/signup" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center px-4 py-3 text-base font-semibold text-white rounded-lg" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                                    Get Started
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link to={`/profile/${user?._id}`} onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-base font-medium rounded-lg text-[#8888a0] hover:text-[#f0f0f5]">
                                    <User size={20} /> Profile
                                </Link>
                                {user?.role === "admin" && (
                                    <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-base font-medium rounded-lg text-[#8888a0] hover:text-[#f0f0f5]">
                                        <Shield size={20} /> Admin Panel
                                    </Link>
                                )}
                                <button onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 text-base font-medium rounded-lg text-red-400 hover:text-red-300 text-left">
                                    <LogOut size={20} /> Logout
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
