import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Upload,
  FilePlus2,
  History,
  ShieldCheck,
  User,
  Info,
  Crown,
  LogOut,
  Menu,
  X,
  Scale,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/upload-fir', label: 'Upload FIR', icon: Upload },
  { to: '/manual-fir', label: 'Manual Entry', icon: FilePlus2 },
  { to: '/history', label: 'My FIR History', icon: History },
  { to: '/your-rights', label: 'Your Rights', icon: ShieldCheck },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/about', label: 'About', icon: Info },
];

export const AppLayout: React.FC = () => {
  const { userEmail, isGuest, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const handleLogout = () => {
    setLogoutConfirmOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  const displayName = isGuest
    ? 'Guest User'
    : profile?.full_name || userEmail || 'User';

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200">
      <div>
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3F51B5] text-white shadow-xs">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-bold text-slate-900 block leading-tight">FIR Clarity</span>
            <span className="text-[11px] font-medium text-slate-500">FIR Simplified</span>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#3F51B5] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="px-3 pt-2">
          <NavLink
            to="/premium"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-[#1A1A2E] text-amber-300'
                  : 'bg-gradient-to-r from-[#1A1A2E] to-[#25254D] text-white hover:opacity-95'
              }`
            }
          >
            <Crown className="h-4.5 w-4.5 text-amber-400 shrink-0" />
            <span>FIR AI Premium</span>
          </NavLink>
        </div>
      </div>

      <div className="p-3 border-t border-slate-100 space-y-2">
        <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
          <p className="text-xs font-semibold text-slate-900 truncate">{displayName}</p>
          <p className="text-[11px] text-slate-500 truncate">
            {isGuest ? 'Guest Session' : userEmail}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setLogoutConfirmOpen(true)}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 w-64 max-w-[80vw] h-full">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-3 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 backdrop-blur-md px-4 sm:px-6 py-3 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-bold text-slate-900">FIR Clarity</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-[#3F51B5]"
            aria-label="Profile"
          >
            <User className="h-4 w-4" />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={logoutConfirmOpen}
        title="Sign out of FIR Clarity?"
        description="You will be returned to the login screen."
        confirmLabel="Logout"
        danger
        onConfirm={handleLogout}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </div>
  );
};
