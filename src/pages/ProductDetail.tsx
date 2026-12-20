import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, ShoppingCart, Heart, Truck, Shield, RotateCcw, ChevronLeft, Minus, Plus } from 'lucide-react';
import { getProductBySlug, getProducts, getReviews, addReview } from '../lib/api';
import { useCartStore } from '../store/cart';
import { useAuthStore } from '../store/auth';
import { formatPrice, discountPercent, toJalali } from '../lib/utils';
import { ProductCard } from '../components/product/ProductCard';
import { Spinner } from '../components/ui/Spinner';
import { Button } from '../components/ui/Button';
import type { Product, Review } from '../types';

export function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<'desc' | 'specs' | 'reviews'>('desc');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const { user } = useAuthStore();

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    getProductBySlug(slug).then((p) => {
      setProduct(p);
      setLoading(false);
      if (p) {
        getProducts({ category: p.category_id || undefined }).then((list) =>
          setRelated(list.filter((x) => x.id !== p.id).slice(0, 4))
        );
        getReviews(p.id).then(setReviews);
      }
    });
  }, [slug]);

  if (loading) return <div className="py-20"><Spinner size="lg" /></div>;
  if (!product) return <div className="py-20 text-center text-text-muted">محصول یافت نشد</div>;

  const images = product.images && product.images.length > 0 ? product.images : [{ id: '0', product_id: product.id, url: 'https://via.placeholder.com/600', alt: product.name, sort_order: 0 }];
  const disc = product.compare_at_price ? discountPercent(product.price, product.compare_at_price) : (product.discount_percent || 0);

  const handleSubmitReview = async () => {
    if (!user) return;
    setSubmittingReview(true);
    await addReview(product.id, user.id, reviewRating, reviewComment);
    setReviewComment('');
    const r = await getReviews(product.id);
    setReviews(r);
    setSubmittingReview(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-text-muted mb-6">
        <Link to="/" className="hover:text-primary">خانه</Link>
        <ChevronLeft className="w-4 h-4" />
        <Link to="/shop" className="hover:text-primary">فروشگاه</Link>
        <ChevronLeft className="w-4 h-4" />
        <span className="text-text">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Gallery */}
        <div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="aspect-square bg-surface rounded-3xl overflow-hidden border border-border"
          >
            <img src={images[activeImg]?.url} alt={product.name} className="w-full h-full object-cover" />
          </motion.div>
          {images.length > 1 && (
            <div className="flex gap-3 mt-4">
              {images.map((im, i) => (
                <button
                  key={im.id}
                  onClick={() => setActiveImg(i)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${i === activeImg ? 'border-primary' : 'border-border'}`}
                >
                  <img src={im.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="text-sm text-text-muted mb-1">{product.brand}</div>
          <h1 className="text-2xl md:text-3xl font-bold text-primary mb-3">{product.name}</h1>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={`w-4 h-4 ${s <= Math.round(product.rating || 0) ? 'fill-accent text-accent' : 'text-gray-300'}`} />
              ))}
            </div>
            <span className="text-sm text-text-muted">{product.rating?.toFixed(1)} ({product.review_count} نظر)</span>
          </div>

          <div className="flex items-end gap-3 mb-6">
            <span className="text-3xl font-bold text-primary">{formatPrice(product.price)}</span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <>
                <span className="text-lg text-text-muted line-through">{formatPrice(product.compare_at_price)}</span>
                <span className="px-2 py-1 bg-error/10 text-error text-sm font-bold rounded-lg">-{disc}%</span>
              </>
            )}
          </div>

          <p className="text-text-muted leading-relaxed mb-6">{product.description}</p>

          {/* Stock */}
          <div className="mb-6">
            {product.stock > 0 ? (
              <span className="text-sm text-success font-medium">✓ موجود در انبار ({product.stock} عدد)</span>
            ) : (
              <span className="text-sm text-error font-medium">ناموجود</span>
            )}
          </div>

          {/* Quantity + Add to cart */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border border-border rounded-xl">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-3 hover:bg-bg"><Minus className="w-4 h-4" /></button>
              <span className="px-4 font-medium">{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="px-4 py-3 hover:bg-bg"><Plus className="w-4 h-4" /></button>
            </div>
            <Button
              size="lg"
              className="flex-1"
              onClick={() => { for (let i = 0; i < qty; i++) addItem(product); }}
              disabled={product.stock === 0}
            >
              <ShoppingCart className="w-5 h-5" /> افزودن به سبد
            </Button>
            <button className="p-3 border border-border rounded-xl hover:bg-bg text-text-muted hover:text-error transition-colors">
              <Heart className="w-5 h-5" />
            </button>
          </div>

          {/* Trust */}
          <div className="grid grid-cols-3 gap-3 pt-6 border-t border-border">
            {[
              { icon: Truck, text: 'ارسال سریع' },
              { icon: Shield, text: 'ضمانت اصالت' },
              { icon: RotateCcw, text: '۷ روز بازگشت' },
            ].map((t, i) => (
              <div key={i} className="flex flex-col items-center gap-1 text-center">
                <t.icon className="w-5 h-5 text-primary" />
                <span className="text-xs text-text-muted">{t.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-12">
        <div className="flex border-b border-border gap-6">
          {[
            { key: 'desc', label: 'توضیحات' },
            { key: 'specs', label: 'مشخصات فنی' },
            { key: 'reviews', label: `نظرات (${reviews.length})` },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as any)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="py-6">
          {tab === 'desc' && (
            <div className="prose max-w-none text-text-muted leading-relaxed">
              <p>{product.description}</p>
              <p className="mt-4">
                این محصول با بالاترین استانداردهای کیفیت تولید شده و دارای گارانتی اصالت کالا از آرتان است.
                تمامی محصولات آرتان قبل از ارسال تست و بررسی می‌شوند.
              </p>
            </div>
          )}
          {tab === 'specs' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(product.specs && product.specs.length > 0 ? product.specs : [
                { id: '1', product_id: product.id, spec_key: 'برند', spec_value: product.brand || '-' },
                { id: '2', product_id: product.id, spec_key: 'دسته‌بندی', spec_value: product.category?.name || '-' },
                { id: '3', product_id: product.id, spec_key: 'موجودی', spec_value: `${product.stock} عدد` },
                { id: '4', product_id: product.id, spec_key: 'امتیاز', spec_value: `${product.rating?.toFixed(1)} از ۵` },
              ]).map((s) => (
                <div key={s.id} className="flex justify-between py-3 border-b border-border">
                  <span className="text-text-muted">{s.spec_key}</span>
                  <span className="font-medium">{s.spec_value}</span>
                </div>
              ))}
            </div>
          )}
          {tab === 'reviews' && (
            <div>
              <div className="space-y-4 mb-8">
                {reviews.length === 0 && <p className="text-text-muted">هنوز نظری ثبت نشده است.</p>}
                {reviews.map((r) => (
                  <div key={r.id} className="bg-bg rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-sm">{r.user_name || 'کاربر'}</div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`w-3.5 h-3.5 ${s <= r.rating ? 'fill-accent text-accent' : 'text-gray-300'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-text-muted">{r.comment}</p>
                    <div className="text-xs text-text-muted/60 mt-2">{toJalali(r.created_at)}</div>
                  </div>
                ))}
              </div>

              {user ? (
                <div className="bg-surface border border-border rounded-2xl p-5">
                  <h4 className="font-bold mb-3">ثبت نظر</h4>
                  <div className="flex items-center gap-2 mb-3">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button key={s} onClick={() => setReviewRating(s)}>
                        <Star className={`w-6 h-6 ${s <= reviewRating ? 'fill-accent text-accent' : 'text-gray-300'}`} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="نظر خود را بنویسید..."
                    className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 min-h-[100px]"
                  />
                  <Button className="mt-3" loading={submittingReview} onClick={handleSubmitReview}>
                    ثبت نظر
                  </Button>
                </div>
              ) : (
                <div className="text-center py-4 text-text-muted">
                  برای ثبت نظر <Link to="/auth" className="text-primary font-medium hover:underline">وارد شوید</Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-primary mb-6">محصولات مشابه</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
