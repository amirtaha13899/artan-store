import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Plus, CreditCard, CheckCircle, Truck } from 'lucide-react';
import { useCartStore } from '../store/cart';
import { useAuthStore } from '../store/auth';
import { formatPrice } from '../lib/utils';
import { validateCoupon } from '../lib/api';
import { getAddresses, createAddress, createOrder } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import type { Address } from '../types';

const PROVINCES = ['تهران', 'اصفهان', 'خراسان رضوی', 'فارس', 'آذربایجان شرقی', 'البرز', 'مازندران', 'گیلان', 'کرمان', 'خوزستان'];

export function Checkout() {
  const { items, subtotal, clear } = useCartStore();
  const { user } = useAuthStore();
  const sub = subtotal();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>('');
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({ title: 'آدرس جدید', full_name: '', phone: '', province: 'تهران', city: '', address: '', postal_code: '' });
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [couponOk, setCouponOk] = useState(false);
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const shipping = sub > 5000000 ? 0 : sub === 0 ? 0 : 150000;
  const total = sub - couponDiscount + shipping;

  useEffect(() => {
    if (user) getAddresses(user.id).then((a) => {
      setAddresses(a);
      if (a.length > 0) setSelectedAddress(a.find((x) => x.is_default)?.id || a[0].id);
    });
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-primary mb-4">برای تسویه حساب وارد شوید</h2>
        <Link to="/auth" className="inline-block bg-primary text-white px-6 py-3 rounded-xl font-medium">ورود / ثبت‌نام</Link>
      </div>
    );
  }

  if (items.length === 0 && !done) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-primary mb-4">سبد خرید خالی است</h2>
        <Link to="/shop" className="inline-block bg-primary text-white px-6 py-3 rounded-xl font-medium">شروع خرید</Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-success" />
        </div>
        <h2 className="text-3xl font-bold text-primary mb-2">پرداخت موفق!</h2>
        <p className="text-text-muted mb-2">سفارش شما با موفقیت ثبت شد.</p>
        <p className="text-sm text-text-muted mb-6">شماره سفارش: <span className="font-mono font-bold text-primary">{done}</span></p>
        <p className="text-xs text-text-muted mb-6">این پرداخت در محیط آزمایشی انجام شد.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/orders" className="bg-primary text-white px-6 py-3 rounded-xl font-medium">مشاهده سفارش‌ها</Link>
          <Link to="/shop" className="border border-border px-6 py-3 rounded-xl font-medium">ادامه خرید</Link>
        </div>
      </div>
    );
  }

  const handleApplyCoupon = async () => {
    const res = await validateCoupon(couponCode, sub);
    if (res.ok) {
      setCouponDiscount(res.discount);
      setCouponMsg(res.message);
      setCouponOk(true);
    } else {
      setCouponDiscount(0);
      setCouponMsg(res.message);
      setCouponOk(false);
    }
  };

  const handleNewAddress = async () => {
    if (!user) return;
    const res = await createAddress({ ...newAddr, user_id: user.id, is_default: addresses.length === 0 });
    if (res.data) {
      setAddresses((a) => [...a, res.data!]);
      setSelectedAddress(res.data.id);
      setShowNewAddress(false);
    }
  };

  const handlePay = async () => {
    if (!selectedAddress) {
      alert('لطفاً آدرس را انتخاب کنید');
      return;
    }
    setPaying(true);
    const res = await createOrder({
      user_id: user.id,
      subtotal: sub,
      discount: couponDiscount,
      shipping,
      total,
      address_id: selectedAddress,
      coupon_code: couponOk ? couponCode : undefined,
      items: items.map((i) => ({
        product_id: i.product_id,
        product_name: i.product.name,
        product_image: i.product.images?.[0]?.url,
        price: i.product.price,
        quantity: i.quantity,
      })),
    });
    setPaying(false);
    if (res.error) {
      alert(res.error);
      return;
    }
    clear();
    setDone(res.order_number!);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl md:text-3xl font-bold text-primary mb-6">تسویه حساب</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Address */}
          <div className="bg-surface rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold flex items-center gap-2"><MapPin className="w-5 h-5 text-primary" /> آدرس تحویل</h3>
              <button onClick={() => setShowNewAddress(!showNewAddress)} className="text-sm text-primary flex items-center gap-1 hover:underline">
                <Plus className="w-4 h-4" /> آدرس جدید
              </button>
            </div>

            {addresses.length === 0 && !showNewAddress && (
              <p className="text-text-muted text-sm">آدرسی ثبت نشده. یک آدرس جدید اضافه کنید.</p>
            )}

            <div className="space-y-3">
              {addresses.map((a) => (
                <label key={a.id} className={`block p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedAddress === a.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}>
                  <input type="radio" name="addr" value={a.id} checked={selectedAddress === a.id} onChange={() => setSelectedAddress(a.id)} className="sr-only" />
                  <div className="font-medium">{a.title} — {a.full_name}</div>
                  <div className="text-sm text-text-muted mt-1">{a.province}، {a.city}، {a.address}</div>
                  <div className="text-sm text-text-muted">کد پستی: {a.postal_code} | {a.phone}</div>
                </label>
              ))}
            </div>

            {showNewAddress && (
              <div className="mt-4 p-4 bg-bg rounded-xl space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Input label="نام گیرنده" value={newAddr.full_name} onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })} />
                  <Input label="تلفن" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">استان</label>
                    <select value={newAddr.province} onChange={(e) => setNewAddr({ ...newAddr, province: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface">
                      {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <Input label="شهر" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} />
                </div>
                <Input label="آدرس کامل" value={newAddr.address} onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })} />
                <Input label="کد پستی" value={newAddr.postal_code} onChange={(e) => setNewAddr({ ...newAddr, postal_code: e.target.value })} />
                <Button onClick={handleNewAddress}>ذخیره آدرس</Button>
              </div>
            )}
          </div>

          {/* Coupon */}
          <div className="bg-surface rounded-2xl border border-border p-6">
            <h3 className="font-bold mb-4">کد تخفیف</h3>
            <div className="flex gap-2">
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="کد تخفیف را وارد کنید"
                className="flex-1 px-4 py-2.5 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <Button onClick={handleApplyCoupon} variant="outline">اعمال</Button>
            </div>
            {couponMsg && (
              <p className={`text-sm mt-2 ${couponOk ? 'text-success' : 'text-error'}`}>{couponMsg}</p>
            )}
            <p className="text-xs text-text-muted mt-2">کدهای تست: ARTAN10، WELCOME500K، VIP20</p>
          </div>

          {/* Payment */}
          <div className="bg-surface rounded-2xl border border-border p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2"><CreditCard className="w-5 h-5 text-primary" /> روش پرداخت</h3>
            <div className="p-4 rounded-xl border-2 border-primary bg-primary/5">
              <div className="font-medium">پرداخت آنلاین (درگاه آزمایشی)</div>
              <div className="text-sm text-text-muted mt-1">پرداخت در محیط تست انجام می‌شود — هیچ مبلغی کسر نمی‌گردد.</div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-surface rounded-2xl border border-border p-6 h-fit sticky top-24">
          <h3 className="font-bold mb-4">خلاصه سفارش</h3>
          <div className="space-y-3 text-sm mb-4">
            {items.map((i) => (
              <div key={i.id} className="flex justify-between">
                <span className="text-text-muted line-clamp-1">{i.product.name} × {i.quantity}</span>
                <span>{formatPrice(i.product.price * i.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-3 space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-text-muted">جمع کل</span><span>{formatPrice(sub)}</span></div>
            {couponDiscount > 0 && <div className="flex justify-between text-success"><span>تخفیف</span><span>-{formatPrice(couponDiscount)}</span></div>}
            <div className="flex justify-between"><span className="text-text-muted">هزینه ارسال</span><span>{shipping === 0 ? 'رایگان' : formatPrice(shipping)}</span></div>
            <div className="flex justify-between font-bold text-base border-t border-border pt-3"><span>مبلغ قابل پرداخت</span><span className="text-primary">{formatPrice(total)}</span></div>
          </div>
          <div className="flex items-center gap-2 text-xs text-text-muted mt-4">
            <Truck className="w-4 h-4" /> ارسال ۱ تا ۳ روز کاری
          </div>
          <Button className="w-full mt-4" size="lg" loading={paying} onClick={handlePay}>
            پرداخت {formatPrice(total)}
          </Button>
        </div>
      </div>
    </div>
  );
}
