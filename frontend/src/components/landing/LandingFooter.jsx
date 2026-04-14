import React from 'react';
import { Link } from 'react-router-dom';
import { Code2, Github } from 'lucide-react';

const LandingFooter = () => {
    return (
        <footer className="py-16 px-4 border-t" style={{ background: '#0a0a0f', borderColor: '#1e1e2e' }}>
            <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
                    {/* Brand */}
                    <div>
                        <Link to="/" className="flex items-center gap-2 mb-4">
                            <Code2 className="w-7 h-7 text-[#6366f1]" />
                            <span className="font-inter text-xl font-bold gradient-text">CodeArena</span>
                        </Link>
                        <p className="font-inter text-sm text-[#555566] leading-relaxed max-w-xs">
                            The ultimate platform to practice algorithms, battle friends, and ace your tech interviews.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="font-inter text-sm font-semibold text-[#8888a0] uppercase tracking-wider mb-4">Features</h4>
                        <ul className="space-y-3">
                            {[
                                { label: 'Problems', to: '/signup' },
                                { label: 'AI Interviews', to: '/signup' },
                                { label: 'Multiplayer', to: '/signup' },
                                { label: 'Contests', to: '/signup' },
                                { label: 'Visualizer', to: '/signup' }
                            ].map(link => (
                                <li key={link.label}>
                                    <Link to={link.to} className="font-inter text-sm text-[#555566] hover:text-[#f0f0f5] transition-colors duration-200">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Connect */}
                    <div>
                        <h4 className="font-inter text-sm font-semibold text-[#8888a0] uppercase tracking-wider mb-4">Connect</h4>
                        <ul className="space-y-3">
                            <li>
                                <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-inter text-sm text-[#555566] hover:text-[#f0f0f5] transition-colors duration-200">
                                    <Github size={16} /> GitHub
                                </a>
                            </li>
                            <li>
                                <Link to="/signup" className="font-inter text-sm text-[#555566] hover:text-[#f0f0f5] transition-colors duration-200">
                                    Sign Up
                                </Link>
                            </li>
                            <li>
                                <Link to="/login" className="font-inter text-sm text-[#555566] hover:text-[#f0f0f5] transition-colors duration-200">
                                    Sign In
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom */}
                <div className="pt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4" style={{ borderColor: '#1e1e2e' }}>
                    <p className="font-inter text-xs text-[#555566]">
                        &copy; {new Date().getFullYear()} CodeArena. All rights reserved.
                    </p>
                    <p className="font-inter text-xs text-[#555566]">
                        Built with React, Three.js & Gemini AI
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default LandingFooter;
