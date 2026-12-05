import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Package, LayoutDashboard, Warehouse, ClipboardList,
  BarChart3, LogOut, Menu, X, ChevronLeft
} from 'lucide-react';

const navItems = {
  admin: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'لوحة التحكم' },
    { to: '/inventory', icon: Warehouse, label: 'العهدة والمخزون' },
    { to: '/requests', icon: ClipboardList, label: 'الطلبات والموافقات' },
    { to: '/reports', icon: BarChart3, label: 'التقارير والمسار' },
  ],
  project_manager: [
    { to: '/inventory', icon: Warehouse, label: 'العهدة والمخزون' },
    { to: '/requests', icon: ClipboardList, label: 'طلباتي' },
  ],
};

export default function AppLayout({ children }) {
  const { user, logout, isAdmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const links = navItems[user?.role] || [];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: '#FDBA12' }}>
            <Package size={18} color="#0A1628" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-bold text-base leading-none" style={{ color: '#0A1628', fontFamily: 'Plus Jakarta Sans' }}>
              Enactus <span style={{ color: '#FDBA12' }}>HTI</span>
            </div>
            <div className="text-xs mt-0.5" style={{ color: '#6C727A' }}>Logistics System</div>
          </div>
        </div>
        {/* Divider with yellow accent */}
        <div className="mt-5 h-px" style={{ background: 'linear-gradient(to left, transparent, #FDBA12, transparent)' }} />
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 pb-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive ? 'active-nav' : ''}`
            }
            style={({ isActive }) => ({
              background: isActive ? '#0A1628' : 'transparent',
              color: isActive ? '#FDBA12' : '#2C2C2C',
              boxShadow: isActive ? '0 4px 12px rgba(10,22,40,0.2)' : 'none',
            })}
            onMouseEnter={e => {
              if (!e.currentTarget.classList.contains('active-nav')) {
                e.currentTarget.style.background = 'rgba(10,22,40,0.06)';
              }
            }}
            onMouseLeave={e => {
              if (!e.currentTarget.style.color.includes('202')) {
                e.currentTarget.style.background = 'transparent';
              }
            }}
          >
            {({ isActive }) => (
              <>
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                <span>{label}</span>
                {isActive && <ChevronLeft size={14} className="mr-auto opacity-60" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="p-4 border-t" style={{ borderColor: '#E2E6EA' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
            style={{ background: '#FDBA12', color: '#0A1628' }}>
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold truncate" style={{ color: '#0A1628' }}>{user?.full_name}</div>
            <div className="text-xs" style={{ color: '#6C727A' }}>
              {isAdmin ? 'مسؤول لوجيستكس' : 'مدير مشروع'}
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all"
          style={{ color: '#EF4444', background: 'transparent' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <LogOut size={16} />
          تسجيل الخروج
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden" dir="rtl" style={{ background: '#F4F6F8' }}>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 shadow-sm"
        style={{ background: '#fff', borderLeft: '1px solid #E2E6EA' }}>
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setSidebarOpen(false)}>
          <div className="absolute inset-0 bg-black/40 animate-fade-in" />
          <aside className="absolute right-0 top-0 bottom-0 w-64 shadow-2xl animate-slide-in"
            style={{ background: '#fff' }}
            onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute left-4 top-4 p-1 rounded-lg transition-colors"
              style={{ color: '#6C727A' }}
            >
              <X size={20} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile topbar */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b" style={{ background: '#fff', borderColor: '#E2E6EA' }}>
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg" style={{ color: '#0A1628' }}>
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <Package size={18} style={{ color: '#FDBA12' }} />
            <span className="font-bold text-sm" style={{ color: '#0A1628' }}>Enactus Logistics</span>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
