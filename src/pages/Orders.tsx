import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { useNavigate } from 'react-router-dom';
import { getOrders } from '../lib/api';
import { formatPrice, toJalali } from '../lib/utils';
import type { Order } from '../types';

const STATUS_LABELS: Record<string, string> = {
  pending: 'در انتظار پرداخت',
  paid: 'پرداخت شده',
  processing: 'در حال پردازش',
  shipped: 'ارسال شده',
  delivered: 'تحویل داده شده',
  cancelled: 'لغو شده',
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'neutral',
  paid: 'success',
  processing: 'primary',
  shipped: 'primary',
  delivered: 'success',
  cancelled: 'error',
};

export function Orders() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    getOrders(user.id).then((o) => { setOrders(o); setLoading(false); });
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-text-muted mb-4">برای مشاهده سفارش‌ها وارد شوید</p>
        <button onClick={() => navigate('/auth')} className="bg-primary text-white px-6 py-3 rounded-xl font-medium">ورود</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl md:text-3xl font-bold text-primary mb-6">سفارش‌های من</h1>
      {loading ? (
        <div className="py-20 text-center text-text-muted">در حال بارگذاری...</div>
      ) : orders.length === 0 ? (
        <div className="py-20 text-center">
          <Package className="w-16 h-16 text-text-muted/30 mx-auto mb-4" />
          <p className="text-text-muted mb-4">هنوز سفارشی ثبت نکرده‌اید</p>
          <Link to="/shop" className="bg-primary text-white px-6 py-3 rounded-xl font-medium inline-block">شروع خرید</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="bg-surface rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div>
                  <div className="font-bold">سفارش #{o.order_number}</div>
                  <div className="text-sm text-text-muted">{toJalali(o.created_at)}</div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium bg-${STATUS_COLORS[o.status] === 'success' ? 'success/10 text-success' : STATUS_COLORS[o.status] === 'error' ? 'error/10 text-error' : 'primary/10 text-primary'}`}>
                  {STATUS_LABELS[o.status]}
                </span>
              </div>
              <div className="text-sm text-text-muted mb-3">
                {o.items?.length || 0} کالا — مبلغ: <span className="font-bold text-primary">{formatPrice(o.total)}</span>
              </div>
              {o.items && o.items.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {o.items.map((it) => (
                    <div key={it.id} className="shrink-0 w-16 h-16 rounded-lg bg-bg overflow-hidden border border-border">
                      {it.product_image && <img src={it.product_image} alt={it.product_name} className="w-full h-full object-cover" />}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
