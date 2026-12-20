import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, User, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function Auth() {
  const navigate = useNavigate();
  const { signIn, signUp } = useAuthStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    if (mode === 'login') {
      const res = await signIn(email, password);
      if (res.error) setError(res.error);
      else navigate('/');
    } else {
      const res = await signUp(email, password, fullName);
      if (res.error) setError(res.error);
      else {
        setError('');
        alert('ثبت‌نام موفق! در صورت فعال بودن تأیید ایمیل، لینک تأیید برای شما ارسال شد.');
        setMode('login');
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-light flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4 shadow-lg">
            A
          </div>
          <h1 className="text-2xl font-bold text-primary">ARTAN</h1>
          <p className="text-text-muted text-sm mt-1">فروشگاه اینترنتی آرتان</p>
        </div>

        <div className="bg-surface rounded-3xl border border-border shadow-xl p-8">
          <div className="flex mb-6 bg-bg rounded-xl p-1">
            <button onClick={() => setMode('login')} className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === 'login' ? 'bg-surface shadow text-primary' : 'text-text-muted'}`}>
              ورود
            </button>
            <button onClick={() => setMode('register')} className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === 'register' ? 'bg-surface shadow text-primary' : 'text-text-muted'}`}>
              ثبت‌نام
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <Input label="نام و نام خانوادگی" value={fullName} onChange={(e) => setFullName(e.target.value)} icon={<User className="w-4 h-4" />} required />
            )}
            <Input label="ایمیل" type="email" value={email} onChange={(e) => setEmail(e.target.value)} icon={<Mail className="w-4 h-4" />} required />
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">رمز عبور</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 pr-4 pl-10 rounded-lg border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'login' && (
              <div className="text-left">
                <a href="#" className="text-sm text-primary hover:underline">فراموشی رمز عبور</a>
              </div>
            )}

            {error && <p className="text-sm text-error bg-error/10 px-3 py-2 rounded-lg">{error}</p>}

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {mode === 'login' ? 'ورود به حساب' : 'ثبت‌نام'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-text-muted">
            {mode === 'login' ? (
              <>حساب ندارید؟ <button onClick={() => setMode('register')} className="text-primary font-medium hover:underline">ثبت‌نام کنید</button></>
            ) : (
              <>قبلاً ثبت‌نام کرده‌اید؟ <button onClick={() => setMode('login')} className="text-primary font-medium hover:underline">وارد شوید</button></>
            )}
          </div>
        </div>

        {!import.meta.env.VITE_SUPABASE_URL && (
          <div className="mt-4 p-3 bg-warning/10 text-warning text-xs rounded-xl text-center">
            حالت آزمایشی: Supabase تنظیم نشده. ورود به صورت دمو انجام می‌شود.
          </div>
        )}
      </div>
    </div>
  );
}
