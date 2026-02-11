import React, { useState } from 'react';
import { Plus, Edit, Trash2, Home, Video, Shield, Settings, Zap, Sparkles } from "lucide-react";
import { NavLink } from 'react-router';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

function Admin() {
  const [hoveredCard, setHoveredCard] = useState(null);

  const adminOptions = [
    {
      id: 'create',
      title: 'Create Problem',
      description: 'Add new coding problems with test cases and solutions',
      icon: Plus,
      gradient: 'from-emerald-500 to-teal-600',
      bgGradient: 'from-emerald-500/10 to-teal-500/10',
      iconBg: 'bg-gradient-to-br from-emerald-500/20 to-teal-500/20',
      iconColor: 'text-emerald-400',
      route: '/admin/create',
      badge: { text: 'New', gradient: 'from-emerald-500 to-teal-500' }
    },
    {
      id: 'update',
      title: 'Update Problem',
      description: 'Edit existing problems, test cases, and descriptions',
      icon: Edit,
      gradient: 'from-amber-500 to-orange-600',
      bgGradient: 'from-amber-500/10 to-orange-500/10',
      iconBg: 'bg-gradient-to-br from-amber-500/20 to-orange-500/20',
      iconColor: 'text-amber-400',
      route: '/admin/update',
      badge: { text: 'Edit', gradient: 'from-amber-500 to-orange-500' }
    },
    {
      id: 'delete',
      title: 'Delete Problem',
      description: 'Remove problems from the platform safely',
      icon: Trash2,
      gradient: 'from-rose-500 to-red-600',
      bgGradient: 'from-rose-500/10 to-red-500/10',
      iconBg: 'bg-gradient-to-br from-rose-500/20 to-red-500/20',
      iconColor: 'text-rose-400',
      route: '/admin/delete',
      badge: { text: 'Caution', gradient: 'from-rose-500 to-red-500' }
    },
    {
      id: 'video',
      title: 'Video Management',
      description: 'Upload and manage video explanations',
      icon: Video,
      gradient: 'from-purple-500 to-pink-600',
      bgGradient: 'from-purple-500/10 to-pink-500/10',
      iconBg: 'bg-gradient-to-br from-purple-500/20 to-pink-500/20',
      iconColor: 'text-purple-400',
      route: '/admin/video',
      badge: { text: 'Media', gradient: 'from-purple-500 to-pink-500' }
    }
  ];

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
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#121212]/95 border-b border-slate-800/50">
        <div className="container mx-auto px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg sm:rounded-xl blur-lg opacity-50 animate-pulse" />
                <div className="relative p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-gradient-to-r from-purple-500 to-pink-500">
                  <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-base sm:text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  Admin Panel
                </h1>
                <p className="text-xs text-gray-400 font-medium hidden sm:block">
                  Content Management
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-2 sm:gap-3 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-slate-800/50">
                <span className="text-xs sm:text-sm font-medium text-gray-300 hidden sm:inline">Administrator</span>
                <Avatar className="h-7 w-7 sm:h-8 sm:w-8 text-white">
                  <AvatarFallback>A</AvatarFallback>
                </Avatar>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 sm:py-8 lg:py-12 relative pb-24 lg:pb-8">
        {/* Hero Section */}
        <div className="text-center mb-8 sm:mb-12 relative">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 mb-4 sm:mb-6">
            <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-purple-400" />
            <span className="text-xs sm:text-sm font-semibold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Admin Dashboard
            </span>
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4 px-4">
            <span className="bg-gradient-to-r from-white via-purple-200 to-white bg-clip-text text-transparent">
              Powerful Content
            </span>
            <br />
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Management Tools
            </span>
          </h1>
          
          <p className="text-sm sm:text-base lg:text-lg text-gray-400 max-w-2xl mx-auto font-medium px-4">
            Create, update, and manage your coding platform with ease
          </p>
        </div>

        {/* Main Admin Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 max-w-5xl mx-auto mb-8 sm:mb-12">
          {adminOptions.map((option) => {
            const IconComponent = option.icon;
            const isHovered = hoveredCard === option.id;
            
            return (
              <NavLink 
                to={option.route} 
                key={option.id}
                className="block"
              >
                <div
                  onMouseEnter={() => setHoveredCard(option.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                  className="group relative h-full"
                >
                  {/* Glow Effect */}
                  <div className={`absolute -inset-1 bg-gradient-to-r ${option.gradient} rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-all duration-500`} />
                  
                  <Card className="relative overflow-hidden hover:shadow-2xl transition-all duration-500 border-2 border-slate-800/50 group-hover:border-slate-700 h-full bg-slate-900/50 backdrop-blur-sm">
                    {/* Gradient Background on Hover */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${option.bgGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                    
                    <CardHeader className="relative z-10">
                      <div className="flex items-start justify-between mb-3 sm:mb-4">
                        <div className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl ${option.iconBg} group-hover:scale-110 transition-transform duration-500 border border-slate-800`}>
                          <IconComponent className={`h-6 w-6 sm:h-8 sm:w-8 ${option.iconColor}`} />
                        </div>
                        <Badge className={`bg-gradient-to-r ${option.badge.gradient} text-white shadow-lg border-0`}>
                          {option.badge.text}
                        </Badge>
                      </div>
                      
                      <CardTitle className="text-xl sm:text-2xl mb-2 text-white">
                        {option.title}
                      </CardTitle>
                      
                      <CardDescription className="text-gray-400">
                        {option.description}
                      </CardDescription>
                    </CardHeader>
                    
                    <CardFooter className="relative z-10">
                      <Button className={`w-full bg-gradient-to-r ${option.gradient} hover:shadow-xl transition-all duration-300 border-0`}>
                        <span className="hidden sm:inline">Open {option.title}</span>
                        <span className="sm:hidden">Open</span>
                        <IconComponent className="h-4 w-4 sm:h-5 sm:w-5" />
                      </Button>
                    </CardFooter>
                    
                    {/* Animated Border */}
                    <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
                      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500`}>
                        <div className={`absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r ${option.gradient}`} />
                        <div className={`absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r ${option.gradient}`} />
                      </div>
                    </div>
                  </Card>
                </div>
              </NavLink>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="max-w-5xl mx-auto">
          <Card className="overflow-hidden border-2 border-dashed border-slate-700 bg-slate-900/50 backdrop-blur-sm">
            <CardContent className="p-6 sm:p-8">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 mb-3 sm:mb-4">
                  <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-purple-400" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                  Need Quick Access?
                </h3>
                <p className="text-sm sm:text-base text-gray-400 mb-4 sm:mb-6 max-w-md mx-auto">
                  Navigate back to the main platform or adjust your settings
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <NavLink to="/">
                    <Button variant="outline" className="gap-2 w-full sm:w-auto text-white border-slate-700 hover:bg-slate-800 hover:border-slate-600">
                      <Home className="h-4 w-4" />
                      Main Platform
                    </Button>
                  </NavLink>
                  <Button variant="outline" className="gap-2 w-full sm:w-auto text-white border-slate-700 hover:bg-slate-800 hover:border-slate-600">
                    <Settings className="h-4 w-4" />
                    Settings
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        
                {/* Info Badge */}
        <div className="mt-6 sm:mt-8 max-w-5xl mx-auto">
          <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-r from-purple-500/5 via-pink-500/5 to-purple-500/5 border border-purple-500/20 p-4 sm:p-6 backdrop-blur-sm">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 animate-pulse" />
            <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
              <div className="p-2 rounded-lg sm:rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 flex-shrink-0">
                <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-purple-400" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm sm:text-base font-semibold text-white mb-1">
                  Admin Privileges Active
                </h4>
                <p className="text-xs sm:text-sm text-gray-400">
                  You have full access to manage all content. Use these tools responsibly.
                </p>
              </div>
            </div>
          </div>
        </div>
        
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 border-t border-slate-800 bg-[#121212]/95 backdrop-blur-xl py-3 px-4 z-10">
        <div className="flex justify-around items-center max-w-md mx-auto">
          {adminOptions.map((option) => (
            <NavLink
              to={option.route}
              key={option.id}
              className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-slate-800/50 transition-colors min-w-0"
            >
              <option.icon className={`h-5 w-5 ${option.iconColor} flex-shrink-0`} />
              <span className="text-xs font-medium text-gray-400 truncate max-w-full">
                {option.title.split(' ')[0]}
              </span>
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Admin;