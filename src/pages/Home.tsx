import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Truck, Shield, RotateCcw, Headphones, ArrowLeft } from 'lucide-react';
import { getCategories, getProducts, getBanners } from '../lib/api';
import { ProductCard } from '../components/product/ProductCard';
import type { Category, Product, Banner } from '../types';

export function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    getCategories().then(setCategories);
    getProducts({ featured: true }).then(setFeatured);
    getProducts({ isNew: true }).then(setNewArrivals);
    getBanners('hero').then(setBanners);
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const t = setInterval(() => setHeroIndex((i) => (i + 1) % banners.length), 5000);
    return () => clearInterval(t);
  }, [banners.length]);

  const hero = banners[heroIndex];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 pt-6">
          <div className="relative rounded-3xl overflow-hidden h-[420px] md:h-[520px] shadow-2xl">
            {hero ? (
              <motion.div
                key={hero.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="absolute inset-0"
              >
                <img src={hero.image_url} alt={hero.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-l from-black/70 via-black/40 to-transparent" />
                <div className="absolute inset-0 flex items-center">
                  <div className="max-w-lg mr-8 md:mr-16 text-white">
                    <motion.span
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="inline-block px-3 py-1 bg-accent text-primary-dark text-xs font-bold rounded-full mb-4"
                    >
                      پیشنهاد ویژه
                    </motion.span>
                    <motion.h1
                      initial={{ y: 30, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="text-3xl md:text-5xl font-bold mb-3 leading-tight"
                    >
                      {hero.title}
                    </motion.h1>
                    <motion.p
                      initial={{ y: 30, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.4 }}
                      className="text-base md:text-lg text-white/80 mb-6"
                    >
                      {hero.subtitle}
                    </motion.p>
                    <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
                      <Link
                        to={hero.link || '/shop'}
                        className="inline-flex items-center gap-2 bg-accent text-primary-dark px-6 py-3 rounded-xl font-bold hover:bg-accent-light transition-colors shadow-lg"
                      >
                        همین حالا بخرید <ArrowLeft className="w-4 h-4" />
                      </Link>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary-light" />
            )}

            {banners.length > 1 && (
              <>
                <button
                  onClick={() => setHeroIndex((i) => (i - 1 + banners.length) % banners.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setHeroIndex((i) => (i + 1) % banners.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {banners.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setHeroIndex(i)}
                      className={`h-2 rounded-full transition-all ${i === heroIndex ? 'w-8 bg-accent' : 'w-2 bg-white/50'}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="max-w-7xl mx-auto px-4 mt-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Truck, title: 'ارسال سریع', desc: 'تحویل ۱ تا ۳ روزه' },
            { icon: Shield, title: 'گارانتی اصالت', desc: '۷ روز ضمانت بازگشت' },
            { icon: RotateCcw, title: 'بازگشت آسان', desc: 'بدون قید و شرط' },
            { icon: Headphones, title: 'پشتیبانی ۲۴/۷', desc: 'همیشه در کنار شما' },
          ].map((b, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-3 p-4 bg-surface rounded-2xl border border-border"
            >
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <b.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm">{b.title}</div>
                <div className="text-xs text-text-muted">{b.desc}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 mt-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-primary">دسته‌بندی‌ها</h2>
            <p className="text-sm text-text-muted mt-1">محصول مورد نظر خود را انتخاب کنید</p>
          </div>
          <Link to="/shop" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
            مشاهده همه <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {categories.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={`/shop?category=${c.id}`}
                className="group block bg-surface rounded-2xl overflow-hidden border border-border hover:shadow-lg hover:border-primary/30 transition-all"
              >
                <div className="aspect-square overflow-hidden bg-bg">
                  <img src={c.image_url} alt={c.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <div className="p-3 text-center">
                  <div className="text-sm font-medium line-clamp-1">{c.name}</div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-7xl mx-auto px-4 mt-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-primary">پیشنهادهای ویژه</h2>
            <p className="text-sm text-text-muted mt-1">محصولات منتخب با بهترین قیمت</p>
          </div>
          <Link to="/shop?featured=1" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
            مشاهده همه <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {featured.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <ProductCard product={p} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Promo banner */}
      <section className="max-w-7xl mx-auto px-4 mt-16">
        <div className="relative rounded-3xl overflow-hidden h-64 md:h-80 shadow-xl">
          <img src="https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=1600" alt="promo" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-primary/40" />
          <div className="absolute inset-0 flex items-center px-8 md:px-16">
            <div className="text-white max-w-md">
              <h3 className="text-2xl md:text-4xl font-bold mb-2">پیشنهاد آرتان</h3>
              <p className="text-white/80 mb-4">بهترین انتخاب‌ها برای شما، با تخفیف‌های استثنایی</p>
              <Link to="/shop" className="inline-flex items-center gap-2 bg-accent text-primary-dark px-6 py-3 rounded-xl font-bold hover:bg-accent-light transition-colors">
                خرید کنید <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="max-w-7xl mx-auto px-4 mt-16 mb-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-primary">جدیدترین محصولات</h2>
            <p className="text-sm text-text-muted mt-1">تازه‌ترین کالاهای اضافه‌شده</p>
          </div>
          <Link to="/shop?new=1" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
            مشاهده همه <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {newArrivals.slice(0, 8).map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <ProductCard product={p} />
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
