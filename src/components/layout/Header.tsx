import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu, X, Heart, LogOut, Package } from 'lucide-react';
import { useCartStore } from '../../store/cart';
import { useAuthStore } from '../../store/auth';


const NAV = [
  { label: 'خانه', to: '/' },
  { label: 'فروشگاه', to: '/shop' },
  { label: 'دسته‌بندی‌ها', to: '/shop' },
  { label: 'درباره ما', to: '/' },
  { label: 'تماس با ما', to: '/' },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenu, setUserMenu] = useState(false);
  const navigate = useNavigate();
  const totalItems = useCartStore((s) => s.totalItems());
  const openCart = useCartStore((s) => s.openCart);
  const { user, profile, isAdmin, signOut } = useAuthStore();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-surface/95 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4">
        {/* Top bar */}
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-light flex items-center justify-center text-white font-bold text-lg shadow-md">
              A
            </div>
            <div className="hidden sm:block">
              <div className="text-xl font-bold text-primary leading-none">ARTAN</div>
              <div className="text-[10px] text-text-muted leading-none mt-0.5">فروشگاه اینترنتی آرتان</div>
            </div>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xl hidden md:flex">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جست‌وجوی محصولات..."
                className="w-full pr-4 pl-10 py-2.5 rounded-xl border border-border bg-bg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
              />
              <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary">
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button onClick={openCart} className="relative p-2.5 rounded-xl hover:bg-bg transition-colors">
              <ShoppingCart className="w-5 h-5 text-primary" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -left-0.5 w-5 h-5 bg-accent text-primary-dark text-[10px] font-bold rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            {user ? (
              <div className="relative">
                <button onClick={() => setUserMenu(!userMenu)} className="flex items-center gap-2 p-2 rounded-xl hover:bg-bg transition-colors">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                    {(profile?.full_name || profile?.name || user.email)[0].toUpperCase()}
                  </div>
                </button>
                {userMenu && (
                  <div className="absolute left-0 top-full mt-2 w-56 bg-surface rounded-xl shadow-xl border border-border py-2 z-50">
                    <div className="px-4 py-2 border-b border-border">
                      <div className="font-medium text-sm">{profile?.full_name || profile?.name}</div>
                      <div className="text-xs text-text-muted">{user.email}</div>
                    </div>
                    <Link to="/profile" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-bg">
                      <User className="w-4 h-4" /> پروفایل
                    </Link>
                    <Link to="/orders" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-bg">
                      <Package className="w-4 h-4" /> سفارش‌های من
                    </Link>
                    <Link to="/favorites" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-bg">
                      <Heart className="w-4 h-4" /> علاقه‌مندی‌ها
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-bg text-accent-dark font-medium">
                        پنل مدیریت
                      </Link>
                    )}
                    <button onClick={() => { signOut(); setUserMenu(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-bg text-error">
                      <LogOut className="w-4 h-4" /> خروج
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/auth" className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary-light transition-colors">
                <User className="w-4 h-4" /> ورود
              </Link>
            )}

            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-xl hover:bg-bg">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Nav bar */}
        <nav className="hidden md:flex items-center gap-1 pb-2 border-t border-border/50 pt-2">
          {NAV.map((n) => (
            <Link key={n.label} to={n.to} className="px-3 py-1.5 text-sm text-text-muted hover:text-primary hover:bg-primary/5 rounded-lg transition-colors">
              {n.label}
            </Link>
          ))}
          <div className="mr-auto flex items-center gap-2 text-xs text-text-muted">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            ارسال به سراسر کشور
          </div>
        </nav>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-surface border-t border-border">
          <form onSubmit={handleSearch} className="p-4">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جست‌وجو..."
                className="w-full pr-4 pl-10 py-2.5 rounded-xl border border-border bg-bg focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            </div>
          </form>
          <nav className="px-4 pb-4 flex flex-col gap-1">
            {NAV.map((n) => (
              <Link key={n.label} to={n.to} onClick={() => setMobileOpen(false)} className="px-3 py-2.5 text-sm rounded-lg hover:bg-bg">
                {n.label}
              </Link>
            ))}
            {!user && (
              <Link to="/auth" onClick={() => setMobileOpen(false)} className="mt-2 px-3 py-2.5 text-sm rounded-lg bg-primary text-white text-center">
                ورود / ثبت‌نام
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
