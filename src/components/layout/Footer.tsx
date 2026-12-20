import { Link } from 'react-router-dom';
import { Globe, Send, MessageCircle, Phone, Mail, MapPin } from 'lucide-react';
import logo from '../../assets/logo.png';

export function Footer() {
  return (
    <footer className="bg-primary text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img src={logo} alt="ARTAN" className="w-11 h-11 rounded-xl object-contain bg-white/10 p-1" />
              <div>
                <div className="text-xl font-bold">ARTAN</div>
                <div className="text-xs text-white/60">فروشگاه اینترنتی آرتان</div>
              </div>
            </div>
            <p className="text-sm text-white/70 leading-relaxed">
              آرتان، مقصدی معتبر برای خرید محصولات دیجیتال و لوازم جانبی با کیفیت بالا و قیمت مناسب.
            </p>
            <div className="flex gap-3 mt-4">
              <a href="#" className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"><Globe className="w-4 h-4" /></a>
              <a href="#" className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"><Send className="w-4 h-4" /></a>
              <a href="#" className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"><MessageCircle className="w-4 h-4" /></a>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-4">دسترسی سریع</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link to="/" className="hover:text-white">خانه</Link></li>
              <li><Link to="/shop" className="hover:text-white">فروشگاه</Link></li>
              <li><Link to="/shop?featured=1" className="hover:text-white">پیشنهادهای ویژه</Link></li>
              <li><Link to="/shop?new=1" className="hover:text-white">جدیدترین‌ها</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">خدمات مشتریان</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li><a href="#" className="hover:text-white">نحوه خرید</a></li>
              <li><a href="#" className="hover:text-white">ارسال و تحویل</a></li>
              <li><a href="#" className="hover:text-white">بازگشت کالا</a></li>
              <li><a href="#" className="hover:text-white">سوالات متداول</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">تماس با ما</h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> ۰۲۱-۱۲۳۴۵۶۷۸</li>
              <li className="flex items-center gap-2"><Mail className="w-4 h-4" /> info@artan.ir</li>
              <li className="flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5" /> تهران، خیابان ولیعصر</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/60">
          <div>© {new Date().getFullYear()} ARTAN — تمامی حقوق محفوظ است.</div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white">قوانین و مقررات</a>
            <a href="#" className="hover:text-white">حریم خصوصی</a>
          </div>
        </div>
      </div>
    </footer>
  );
}