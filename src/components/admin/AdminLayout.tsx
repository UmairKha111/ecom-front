import {
  ExternalLink,
  Gem,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BRAND_LOGO_URL } from '../../config/site';
import { useAdminAuth } from '../../context/AdminAuthContext';

const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', to: '/admin/products', icon: Gem },
  { label: 'Add Product', to: '/admin/products/add', icon: PlusCircle },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
];

export function AdminLayout() {
  const { logout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    toast.success('Signed out of Atelier Admin');
    navigate('/admin/login', { replace: true });
  };

  const currentPageTitle = (() => {
    if (location.pathname === '/admin/products/add') return 'Add New Piece';
    if (location.pathname.startsWith('/admin/products/')) return 'Edit Piece';
    if (location.pathname === '/admin/products') return 'Product Catalog';
    if (location.pathname === '/admin/orders') return 'Orders';
    return 'Dashboard Overview';
  })();

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#1A3763] text-[#F7F9FC]">
      <div className="px-5 sm:px-6 py-5 border-b border-[#E1E7F0]/15 flex items-center justify-between gap-2">
        <Link to="/admin/dashboard" className="inline-flex items-center gap-3 leading-none min-w-0">
          <img
            src={BRAND_LOGO_URL}
            alt="Mahek Jewellery Logo"
            className="w-13 h-13 sm:w-14 sm:h-14 object-contain shrink-0"
          />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-xl sm:text-2xl tracking-[0.14em] text-[#F7F9FC]">MAHEK</span>
            <span className="text-[9px] uppercase tracking-[0.28em] text-[#B8C7DC] mt-1">
              ATELIER ADMIN
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close admin menu"
          className="lg:hidden w-9 h-9 flex items-center justify-center text-[#B8C7DC] hover:text-white cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Admin Navigation" className="flex-1 px-4 py-6 space-y-1.5">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.to === '/admin/products'
              ? location.pathname === '/admin/products' ||
                (location.pathname.startsWith('/admin/products/') &&
                  location.pathname !== '/admin/products/add')
              : location.pathname === item.to;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-[0.14em] transition-colors ${
                active
                  ? 'bg-[#F7F9FC] text-[#1A3763] font-medium'
                  : 'text-[#E1E7F0]/80 hover:bg-[#F7F9FC]/10 hover:text-[#F7F9FC]'
              }`}
            >
              <Icon className="w-4 h-4 stroke-[1.5]" />
              <span className="whitespace-nowrap">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="px-4 py-5 border-t border-[#E1E7F0]/15 space-y-2">
        <Link
          to="/"
          className="flex items-center justify-between px-4 py-2.5 text-xs text-[#B8C7DC] hover:text-[#F7F9FC] transition-colors"
        >
          <span>View Storefront</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs uppercase tracking-wider text-[#E1E7F0]/80 hover:text-[#F7F9FC] hover:bg-[#F7F9FC]/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#1A3763] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#E1E7F0]">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-[#1A3763]/50 backdrop-blur-[2px]"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E1E7F0] px-3 sm:px-8 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle admin menu"
              className="lg:hidden w-10 h-10 -ml-1 flex items-center justify-center text-[#1A3763] cursor-pointer shrink-0"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-[#5A6B84] truncate">
              <Package className="w-3.5 h-3.5 hidden sm:inline text-[#1A3763] shrink-0" />
              <span className="hidden xs:inline">Mahek Admin</span>
              <span aria-hidden="true" className="hidden xs:inline">/</span>
              <span className="text-[#1A3763] font-medium truncate">{currentPageTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/admin/products/add"
              className="px-3 sm:px-4 py-2 bg-[#1A3763] text-[#F7F9FC] text-[11px] sm:text-xs uppercase tracking-wider hover:bg-[#1A3763]/90 transition-colors whitespace-nowrap"
            >
              Add Piece
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
