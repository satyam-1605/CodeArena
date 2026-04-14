import React from 'react';
import { Plus, Edit, Trash2, Video, Shield, Home, Settings, Zap, Code2, Trophy } from "lucide-react";
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const adminOptions = [
  {
    id: 'create', title: 'Create Problem',
    description: 'Add new coding problems with test cases and solutions',
    icon: Plus, color: '#22c55e', route: '/admin/create', badge: 'New'
  },
  {
    id: 'update', title: 'Update Problem',
    description: 'Edit existing problems, test cases, and descriptions',
    icon: Edit, color: '#f59e0b', route: '/admin/update', badge: 'Edit'
  },
  {
    id: 'delete', title: 'Delete Problem',
    description: 'Remove problems from the platform safely',
    icon: Trash2, color: '#ef4444', route: '/admin/delete', badge: 'Caution'
  },
  {
    id: 'video', title: 'Video Management',
    description: 'Upload and manage video explanations for problems',
    icon: Video, color: '#8b5cf6', route: '/admin/video', badge: 'Media'
  },
  {
    id: 'contests', title: 'Contest Management',
    description: 'Create, edit, and manage coding competitions',
    icon: Trophy, color: '#f59e0b', route: '/admin/contests', badge: 'Compete'
  }
];

function Admin() {
  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />

      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.04] blur-[120px] -top-40 -right-40" style={{ background: '#8b5cf6' }} />
        <div className="absolute w-[400px] h-[400px] rounded-full opacity-[0.03] blur-[100px] bottom-0 -left-40" style={{ background: '#6366f1' }} />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs font-semibold text-[#8888a0] tracking-wider uppercase mb-4">
            <Shield className="h-3.5 w-3.5 text-[#8b5cf6]" />
            Admin Dashboard
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight mb-3">
            <span className="text-[#f0f0f5]">Content </span>
            <span className="gradient-text">Management</span>
          </h1>
          <p className="text-[#8888a0] text-base sm:text-lg max-w-xl mx-auto">
            Create, update, and manage your coding platform with ease.
          </p>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">
          {adminOptions.map((option) => (
            <Link to={option.route} key={option.id} className="group block">
              <div className="glass rounded-2xl p-6 transition-all duration-300 hover:bg-white/[0.04] hover:border-white/[0.1] hover:shadow-[0_0_40px_rgba(99,102,241,0.06)] h-full">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                    style={{ background: `${option.color}15` }}>
                    <option.icon size={24} style={{ color: option.color }} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md"
                    style={{ background: `${option.color}15`, color: option.color }}>
                    {option.badge}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-[#f0f0f5] mb-1.5 group-hover:text-white transition-colors">{option.title}</h3>
                <p className="text-sm text-[#555566] leading-relaxed mb-5">{option.description}</p>
                <div className="flex items-center gap-1.5 text-sm font-medium transition-all duration-200 group-hover:gap-2.5" style={{ color: option.color }}>
                  Open <span className="text-lg">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="glass rounded-2xl p-6 sm:p-8 text-center" style={{ borderStyle: 'dashed' }}>
          <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.1)' }}>
            <Zap className="w-7 h-7 text-[#6366f1]" />
          </div>
          <h3 className="text-lg font-bold text-[#f0f0f5] mb-2">Quick Actions</h3>
          <p className="text-sm text-[#555566] mb-5 max-w-md mx-auto">Navigate back to the main platform or adjust settings.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-[#f0f0f5] glass transition-all hover:bg-white/[0.06]">
              <Home size={16} /> Main Platform
            </Link>
            <Link to="/home" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-[#f0f0f5] glass transition-all hover:bg-white/[0.06]">
              <Code2 size={16} /> Problems
            </Link>
          </div>
        </div>

        {/* Info Banner */}
        <div className="mt-6 glass rounded-xl p-4 sm:p-5 flex items-start sm:items-center gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(139,92,246,0.1)' }}>
            <Shield className="w-5 h-5 text-[#8b5cf6]" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#f0f0f5] mb-0.5">Admin Privileges Active</h4>
            <p className="text-xs text-[#555566]">You have full access to manage all content. Use these tools responsibly.</p>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 py-3 px-4" style={{ background: 'rgba(10,10,15,0.95)', backdropFilter: 'blur(20px)', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex justify-around items-center max-w-md mx-auto">
          {adminOptions.map((option) => (
            <Link to={option.route} key={option.id} className="flex flex-col items-center gap-1 p-2 rounded-xl transition-colors">
              <option.icon className="h-5 w-5" style={{ color: option.color }} />
              <span className="text-[10px] font-medium text-[#555566]">{option.title.split(' ')[0]}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Admin;
