import { useEffect, useState } from 'react';
import { MapPin, Plus } from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { useNavigate } from 'react-router-dom';
import { getAddresses, createAddress } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import type { Address } from '../types';

const PROVINCES = ['تهران', 'اصفهان', 'خراسان رضوی', 'فارس', 'آذربایجان شرقی', 'البرز', 'مازندران', 'گیلان'];

export function Addresses() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: 'آدرس جدید', full_name: '', phone: '', province: 'تهران', city: '', address: '', postal_code: '', is_default: false });

  useEffect(() => {
    if (user) getAddresses(user.id).then(setAddresses);
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-text-muted mb-4">برای مدیریت آدرس‌ها وارد شوید</p>
        <button onClick={() => navigate('/auth')} className="bg-primary text-white px-6 py-3 rounded-xl font-medium">ورود</button>
      </div>
    );
  }

  const handleAdd = async () => {
    const res = await createAddress({ ...form, user_id: user.id });
    if (res.data) {
      setAddresses((a) => [...a, res.data!]);
      setShowForm(false);
      setForm({ title: 'آدرس جدید', full_name: '', phone: '', province: 'تهران', city: '', address: '', postal_code: '', is_default: false });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-primary">آدرس‌های من</h1>
        <Button onClick={() => setShowForm(!showForm)}><Plus className="w-4 h-4" /> آدرس جدید</Button>
      </div>

      {showForm && (
        <div className="bg-surface rounded-2xl border border-border p-6 mb-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="عنوان" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <Input label="نام گیرنده" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="تلفن" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <div>
              <label className="block text-sm font-medium mb-1.5">استان</label>
              <select value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface">
                {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="شهر" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Input label="کد پستی" value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} />
          </div>
          <Input label="آدرس کامل" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <Button onClick={handleAdd}>ذخیره</Button>
        </div>
      )}

      {addresses.length === 0 ? (
        <div className="py-20 text-center text-text-muted">
          <MapPin className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p>آدرسی ثبت نشده است</p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((a) => (
            <div key={a.id} className="bg-surface rounded-2xl border border-border p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-bold">{a.title} {a.is_default && <span className="text-xs text-success mr-2">(پیش‌فرض)</span>}</div>
                  <div className="text-sm text-text-muted mt-1">{a.full_name} — {a.phone}</div>
                  <div className="text-sm text-text-muted">{a.province}، {a.city}، {a.address}</div>
                  <div className="text-sm text-text-muted">کد پستی: {a.postal_code}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
