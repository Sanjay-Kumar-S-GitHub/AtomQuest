import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Target, LayoutDashboard, ClipboardCheck, Users, Settings,
  FileBarChart, Shield, ChevronDown, Menu, X, RotateCcw
} from 'lucide-react';
import { resetData } from '../data/mockData';

const NAV_ITEMS = {
  employee: [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/my-goals', label: 'My Goals', icon: Target },
    { path: '/check-in', label: 'Check-in', icon: ClipboardCheck },
  ],
  manager: [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/team-goals', label: 'Team Goals', icon: Users },
    { path: '/check-in-review', label: 'Check-in Review', icon: ClipboardCheck },
  ],
  admin: [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/cycle-management', label: 'Cycles', icon: Settings },
    { path: '/audit-trail', label: 'Audit Trail', icon: Shield },
    { path: '/reports', label: 'Reports', icon: FileBarChart },
  ],
};

const ROLE_COLORS = {
  employee: 'from-indigo-500 to-cyan-500',
  manager: 'from-emerald-500 to-cyan-500',
  admin: 'from-purple-500 to-pink-500',
};

const ROLE_LABELS = {
  employee: 'Employee',
  manager: 'Manager (L1)',
  admin: 'Admin / HR',
};

export default function Navbar() {
  const { currentUser, switchRole } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [roleDropdown, setRoleDropdown] = useState(false);
  const role = currentUser.role;
  const items = NAV_ITEMS[role] || NAV_ITEMS.employee;

  const handleReset = () => {
    if (window.confirm('Reset all data to defaults? This will clear any changes you made.')) {
      resetData();
      window.location.reload();
    }
  };

  return (
    <nav className="sticky top-0 z-50" style={{
      background: 'rgba(11, 17, 32, 0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(99, 102, 241, 0.15)',
    }}>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 no-underline">
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${ROLE_COLORS[role]} flex items-center justify-center`}>
              <Target className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-white font-bold text-lg tracking-tight">AtomQuest</span>
              <span className="hidden sm:inline text-xs text-slate-400 ml-2">Goal Portal</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {items.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all no-underline ${
                    isActive
                      ? 'bg-gradient-to-r ' + ROLE_COLORS[role] + ' text-white shadow-lg'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}>
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Right side: role switcher + user */}
          <div className="flex items-center gap-3">
            {/* Reset Button */}
            <button onClick={handleReset} className="btn-icon" title="Reset Demo Data">
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdown(!roleDropdown)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all"
                style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)' }}
                id="role-switcher-btn"
              >
                <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${ROLE_COLORS[role]} flex items-center justify-center text-white text-xs font-bold`}>
                  {currentUser.avatar}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-white text-xs font-semibold">{currentUser.name}</div>
                  <div className="text-slate-400 text-[10px]">{ROLE_LABELS[role]}</div>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {roleDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setRoleDropdown(false)} />
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-xl z-50 overflow-hidden"
                    style={{ background: 'rgba(17, 24, 39, 0.95)', border: '1px solid rgba(99, 102, 241, 0.2)', backdropFilter: 'blur(20px)' }}>
                    <div className="p-2 text-xs text-slate-500 font-medium uppercase tracking-wider px-3 pt-3">Switch Role</div>
                    {Object.entries(ROLE_LABELS).map(([r, label]) => (
                      <button key={r}
                        onClick={() => { switchRole(r); setRoleDropdown(false); }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-all ${
                          role === r ? 'bg-indigo-500/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                        id={`role-switch-${r}`}
                      >
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${ROLE_COLORS[r]} flex items-center justify-center text-white text-xs font-bold`}>
                          {r === 'employee' ? 'PS' : r === 'manager' ? 'SM' : 'KN'}
                        </div>
                        <div className="text-left">
                          <div className="font-medium">{label}</div>
                          <div className="text-xs text-slate-500">
                            {r === 'employee' ? 'Priya Sharma' : r === 'manager' ? 'Sanjay Mehta' : 'Kavita Nair'}
                          </div>
                        </div>
                        {role === r && <div className="ml-auto w-2 h-2 rounded-full bg-indigo-400" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button className="md:hidden btn-icon" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-white/5 pt-3 mt-1">
            {items.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all no-underline ${
                    isActive
                      ? 'bg-gradient-to-r ' + ROLE_COLORS[role] + ' text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}>
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
