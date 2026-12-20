import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/product/ProductCard';
import type { Product } from '../types';

export function Favorites() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!user) return;
    // Demo: load from localStorage
    // Demo: favorites stored locally
    setProducts([]);
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-text-muted mb-4">برای مشاهده علاقه‌مندی‌ها وارد شوید</p>
        <button onClick={() => navigate('/auth')} className="bg-primary text-white px-6 py-3 rounded-xl font-medium">ورود</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl md:text-3xl font-bold text-primary mb-6">علاقه‌مندی‌ها</h1>
      {products.length === 0 ? (
        <div className="py-20 text-center">
          <Heart className="w-16 h-16 text-text-muted/30 mx-auto mb-4" />
          <p className="text-text-muted mb-4">محصولی در علاقه‌مندی‌ها ندارید</p>
          <Link to="/shop" className="bg-primary text-white px-6 py-3 rounded-xl font-medium inline-block">مشاهده محصولات</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
