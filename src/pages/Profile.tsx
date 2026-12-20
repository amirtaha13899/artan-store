import { useEffect, useState } from 'react';
import { User, Package, Heart, MapPin, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function Profile() {
  const { user, profile, updateProfile, signOut } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: profile?.full_name || '', phone: profile?.phone || '' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setForm({ full_name: profile?.full_name || '', phone: profile?.phone || '' });
  }, [profile]);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-text-muted mb-4">برای مشاهده پروفایل وارد شوید</p>
        <button onClick={() => navigate('/auth')} className="bg-primary text-white px-6 py-3 rounded-xl font-medium">ورود</button>
      </div>
    );
  }

  const handleSave = async () => {
    setSaving(true);
    const res = await updateProfile(form);
    setSaving(false);
    setMsg(res.error || 'اطلاعات با موفقیت ذخیره شد');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl md:text-3xl font-bold text-primary mb-6">پروفایل کاربری</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar */}
        <div className="bg-surface rounded-2xl border border-border p-6 h-fit">
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl mb-3">
              {(profile?.full_name || user.email)[0].toUpperCase()}
            </div>
            <div className="font-bold">{profile?.full_name || profile?.name}</div>
            <div className="text-sm text-text-muted">{user.email}</div>
          </div>
          <nav className="mt-6 space-y-1">
            <a href="#info" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 text-primary font-medium text-sm"><User className="w-4 h-4" /> اطلاعات شخصی</a>
            <Link to="/orders" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-bg text-sm"><Package className="w-4 h-4" /> سفارش‌ها</Link>
            <Link to="/favorites" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-bg text-sm"><Heart className="w-4 h-4" /> علاقه‌مندی‌ها</Link>
            <Link to="/addresses" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-bg text-sm"><MapPin className="w-4 h-4" /> آدرس‌ها</Link>
            <button onClick={() => { signOut(); navigate('/'); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-bg text-sm text-error"><LogOut className="w-4 h-4" /> خروج</button>
          </nav>
        </div>

        {/* Form */}
        <div className="md:col-span-2 bg-surface rounded-2xl border border-border p-6">
          <h3 className="font-bold mb-4">اطلاعات شخصی</h3>
          <div className="space-y-4">
            <Input label="نام و نام خانوادگی" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            <Input label="تلفن" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label="ایمیل" value={user.email} disabled />
            {msg && <p className="text-sm text-success">{msg}</p>}
            <Button loading={saving} onClick={handleSave}>ذخیره تغییرات</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
