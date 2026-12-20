import { Link } from 'react-router-dom';
import { Trash2, ShoppingCart, Minus, Plus } from 'lucide-react';
import { useCartStore } from '../store/cart';
import { formatPrice } from '../lib/utils';

export function Cart() {
  const { items, removeItem, updateQuantity, subtotal, clear } = useCartStore();
  const sub = subtotal();
  const shipping = sub > 5000000 ? 0 : sub === 0 ? 0 : 150000;
  const total = sub + shipping;

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <ShoppingCart className="w-20 h-20 text-text-muted/30 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-primary mb-2">سبد خرید خالی است</h2>
        <p className="text-text-muted mb-6">محصولی به سبد خرید اضافه نکرده‌اید</p>
        <Link to="/shop" className="inline-block bg-primary text-white px-6 py-3 rounded-xl font-medium hover:bg-primary-light">
          شروع خرید
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl md:text-3xl font-bold text-primary mb-6">سبد خرید</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="flex gap-4 bg-surface rounded-2xl border border-border p-4">
              <img src={item.product.images?.[0]?.url} alt={item.product.name} className="w-24 h-24 object-cover rounded-xl bg-bg" />
              <div className="flex-1">
                <Link to={`/product/${item.product.slug}`} className="font-medium hover:text-primary">{item.product.name}</Link>
                <div className="text-sm text-text-muted mt-1">{item.product.brand}</div>
                <div className="text-primary font-bold mt-2">{formatPrice(item.product.price)}</div>
              </div>
              <div className="flex flex-col items-end justify-between">
                <button onClick={() => removeItem(item.product_id)} className="text-error hover:bg-error/10 p-2 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                <div className="flex items-center border border-border rounded-lg">
                  <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)} className="px-3 py-1.5 hover:bg-bg"><Minus className="w-3 h-3" /></button>
                  <span className="px-3 font-medium">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product_id, item.quantity + 1)} className="px-3 py-1.5 hover:bg-bg"><Plus className="w-3 h-3" /></button>
                </div>
              </div>
            </div>
          ))}
          <button onClick={clear} className="text-sm text-error hover:underline">خالی کردن سبد خرید</button>
        </div>

        <div className="bg-surface rounded-2xl border border-border p-6 h-fit sticky top-24">
          <h3 className="font-bold mb-4">خلاصه سفارش</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-text-muted">جمع کل</span><span>{formatPrice(sub)}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">هزینه ارسال</span><span>{shipping === 0 ? 'رایگان' : formatPrice(shipping)}</span></div>
            <div className="flex justify-between font-bold text-base border-t border-border pt-3"><span>مبلغ قابل پرداخت</span><span className="text-primary">{formatPrice(total)}</span></div>
          </div>
          <Link to="/checkout" className="mt-6 block w-full text-center bg-primary text-white py-3 rounded-xl font-medium hover:bg-primary-light">
            ادامه و تسویه
          </Link>
          <Link to="/shop" className="mt-3 block w-full text-center text-primary text-sm hover:underline">
            ادامه خرید
          </Link>
        </div>
      </div>
    </div>
  );
}
