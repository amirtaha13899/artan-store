import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../../store/cart';
import { formatPrice } from '../../lib/utils';

export function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, subtotal, clear } = useCartStore();
  const sub = subtotal();
  const shipping = sub > 5000000 ? 0 : sub === 0 ? 0 : 150000;
  const total = sub + shipping;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeCart} />
      <aside className="absolute left-0 top-0 h-full w-full max-w-md bg-surface shadow-2xl flex flex-col animate-slide-in">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="text-lg font-bold">سبد خرید</h3>
          <button onClick={closeCart} className="p-2 rounded-lg hover:bg-bg"><X className="w-5 h-5" /></button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <ShoppingBag className="w-16 h-16 text-text-muted/30 mb-4" />
            <p className="text-text-muted">سبد خرید شما خالی است</p>
            <button onClick={closeCart} className="mt-4 text-primary font-medium hover:underline">ادامه خرید</button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <img
                    src={item.product.images?.[0]?.url || 'https://via.placeholder.com/80'}
                    alt={item.product.name}
                    className="w-20 h-20 object-cover rounded-lg bg-bg"
                  />
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${item.product.slug}`} onClick={closeCart} className="text-sm font-medium line-clamp-2 hover:text-primary">
                      {item.product.name}
                    </Link>
                    <div className="text-sm text-accent-dark font-bold mt-1">{formatPrice(item.product.price)}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)} className="w-7 h-7 rounded-md border border-border flex items-center justify-center hover:bg-bg">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product_id, item.quantity + 1)} className="w-7 h-7 rounded-md border border-border flex items-center justify-center hover:bg-bg">
                        <Plus className="w-3 h-3" />
                      </button>
                      <button onClick={() => removeItem(item.product_id)} className="mr-auto p-1.5 text-error hover:bg-error/10 rounded-md">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-border p-5 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">جمع کل</span>
                <span className="font-medium">{formatPrice(sub)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">هزینه ارسال</span>
                <span className="font-medium">{shipping === 0 ? 'رایگان' : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between text-base font-bold border-t border-border pt-3">
                <span>مبلغ قابل پرداخت</span>
                <span className="text-primary">{formatPrice(total)}</span>
              </div>
              <Link to="/checkout" onClick={closeCart} className="block w-full text-center bg-primary text-white py-3 rounded-xl font-medium hover:bg-primary-light transition-colors">
                تسویه حساب
              </Link>
              <button onClick={clear} className="w-full text-center text-sm text-text-muted hover:text-error">
                خالی کردن سبد
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
