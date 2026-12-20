import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/auth';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, BarChart3, Plus, Trash2, Edit, Save, X } from 'lucide-react';
import { adminGetProducts, adminDeleteProduct, adminUpsertProduct, adminGetOrders, adminUpdateOrderStatus, adminGetUsers } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { formatPrice } from '../../lib/utils';
import type { Product, Order } from '../../types';

const TABS = [
  { key: 'overview', label: 'نمای کلی', icon: LayoutDashboard },
  { key: 'products', label: 'محصولات', icon: Package },
  { key: 'orders', label: 'سفارش‌ها', icon: ShoppingCart },
  { key: 'users', label: 'کاربران', icon: Users },
];

export function Admin() {
  const { user, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    if (!isAdmin && import.meta.env.VITE_SUPABASE_URL) { navigate('/'); return; }
    // allow demo mode
    loadData();
  }, [user, isAdmin]);

  const loadData = async () => {
    const [p, o, u] = await Promise.all([adminGetProducts(), adminGetOrders(), adminGetUsers()]);
    setProducts(p);
    setOrders(o);
    setUsers(u);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('آیا از حذف این محصول مطمئن هستید؟')) return;
    await adminDeleteProduct(id);
    setProducts((p) => p.filter((x) => x.id !== id));
  };

  const handleSaveProduct = async () => {
    if (!editingProduct) return;
    await adminUpsertProduct(editingProduct);
    setEditingProduct(null);
    const p = await adminGetProducts();
    setProducts(p);
  };

  const stats = {
    products: products.length,
    orders: orders.length,
    users: users.length,
    revenue: orders.reduce((s, o) => s + (o.total || 0), 0),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-primary">پنل مدیریت</h1>
        <span className="text-sm text-text-muted">آرتان</span>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <aside className="md:w-56 shrink-0">
          <nav className="bg-surface rounded-2xl border border-border p-2 space-y-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${tab === t.key ? 'bg-primary text-white' : 'text-text-muted hover:bg-bg hover:text-text'}`}
              >
                <t.icon className="w-4 h-4" /> {t.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'محصولات', value: stats.products, icon: Package },
                  { label: 'سفارش‌ها', value: stats.orders, icon: ShoppingCart },
                  { label: 'کاربران', value: stats.users, icon: Users },
                  { label: 'فروش کل', value: formatPrice(stats.revenue), icon: BarChart3 },
                ].map((s, i) => (
                  <div key={i} className="bg-surface rounded-2xl border border-border p-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-text-muted">{s.label}</span>
                      <s.icon className="w-5 h-5 text-primary/60" />
                    </div>
                    <div className="text-2xl font-bold text-primary">{s.value}</div>
                  </div>
                ))}
              </div>

              <div className="bg-surface rounded-2xl border border-border p-6">
                <h3 className="font-bold mb-4">آخرین سفارش‌ها</h3>
                {orders.slice(0, 5).map((o) => (
                  <div key={o.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div>
                      <div className="font-medium text-sm">#{o.order_number}</div>
                      <div className="text-xs text-text-muted">{o.user_id?.slice(0, 8)}</div>
                    </div>
                    <div className="text-sm font-bold text-primary">{formatPrice(o.total)}</div>
                  </div>
                ))}
                {orders.length === 0 && <p className="text-text-muted text-sm">سفارشی وجود ندارد</p>}
              </div>
            </div>
          )}

          {tab === 'products' && (
            <div className="bg-surface rounded-2xl border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">مدیریت محصولات</h3>
                <Button size="sm" onClick={() => setEditingProduct({ name: '', slug: '', price: 0, stock: 0, is_active: true })}>
                  <Plus className="w-4 h-4" /> افزودن محصول
                </Button>
              </div>

              {editingProduct && (
                <div className="mb-6 p-4 bg-bg rounded-xl space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="نام" value={editingProduct.name || ''} onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })} />
                    <Input label="اسلاگ" value={editingProduct.slug || ''} onChange={(e) => setEditingProduct({ ...editingProduct, slug: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <Input label="قیمت" type="number" value={editingProduct.price || ''} onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })} />
                    <Input label="موجودی" type="number" value={editingProduct.stock || ''} onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })} />
                    <Input label="برند" value={editingProduct.brand || ''} onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })} />
                  </div>
                  <Input label="توضیحات" value={editingProduct.description || ''} onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })} />
                  <div className="flex gap-2">
                    <Button onClick={handleSaveProduct}><Save className="w-4 h-4" /> ذخیره</Button>
                    <Button variant="ghost" onClick={() => setEditingProduct(null)}><X className="w-4 h-4" /> لغو</Button>
                  </div>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-text-muted">
                      <th className="text-right py-3 px-2">محصول</th>
                      <th className="text-right py-3 px-2">برند</th>
                      <th className="text-right py-3 px-2">قیمت</th>
                      <th className="text-right py-3 px-2">موجودی</th>
                      <th className="text-right py-3 px-2">عملیات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id} className="border-b border-border last:border-0">
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-3">
                            <img src={p.images?.[0]?.url} alt="" className="w-10 h-10 rounded-lg object-cover bg-bg" />
                            <span className="font-medium line-clamp-1">{p.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-2">{p.brand}</td>
                        <td className="py-3 px-2">{formatPrice(p.price)}</td>
                        <td className="py-3 px-2">{p.stock}</td>
                        <td className="py-3 px-2">
                          <div className="flex gap-1">
                            <button onClick={() => setEditingProduct(p)} className="p-2 hover:bg-bg rounded-lg"><Edit className="w-4 h-4" /></button>
                            <button onClick={() => handleDeleteProduct(p.id)} className="p-2 hover:bg-error/10 text-error rounded-lg"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="bg-surface rounded-2xl border border-border p-6">
              <h3 className="font-bold mb-4">مدیریت سفارش‌ها</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-text-muted">
                      <th className="text-right py-3 px-2">شماره</th>
                      <th className="text-right py-3 px-2">مبلغ</th>
                      <th className="text-right py-3 px-2">وضعیت</th>
                      <th className="text-right py-3 px-2">عملیات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="border-b border-border last:border-0">
                        <td className="py-3 px-2 font-medium">#{o.order_number}</td>
                        <td className="py-3 px-2">{formatPrice(o.total)}</td>
                        <td className="py-3 px-2">
                          <select
                            value={o.status}
                            onChange={async (e) => {
                              await adminUpdateOrderStatus(o.id, e.target.value as any);
                              setOrders((prev) => prev.map((x) => x.id === o.id ? { ...x, status: e.target.value as any } : x));
                            }}
                            className="px-2 py-1 rounded-lg border border-border text-xs"
                          >
                            <option value="pending">در انتظار</option>
                            <option value="paid">پرداخت شده</option>
                            <option value="processing">پردازش</option>
                            <option value="shipped">ارسال شده</option>
                            <option value="delivered">تحویل داده</option>
                            <option value="cancelled">لغو شده</option>
                          </select>
                        </td>
                        <td className="py-3 px-2 text-text-muted text-xs">{o.items?.length} کالا</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {orders.length === 0 && <p className="text-text-muted text-sm py-4">سفارشی وجود ندارد</p>}
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="bg-surface rounded-2xl border border-border p-6">
              <h3 className="font-bold mb-4">مدیریت کاربران</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-text-muted">
                      <th className="text-right py-3 px-2">نام</th>
                      <th className="text-right py-3 px-2">ایمیل</th>
                      <th className="text-right py-3 px-2">نقش</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-border last:border-0">
                        <td className="py-3 px-2">{u.full_name || u.name || '-'}</td>
                        <td className="py-3 px-2">{u.email}</td>
                        <td className="py-3 px-2">
                          <span className={`px-2 py-1 rounded-full text-xs ${u.role === 'admin' ? 'bg-accent/20 text-accent-dark' : 'bg-bg text-text-muted'}`}>
                            {u.role === 'admin' ? 'مدیر' : 'کاربر'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {users.length === 0 && <p className="text-text-muted text-sm py-4">کاربری یافت نشد (Supabase را تنظیم کنید)</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
