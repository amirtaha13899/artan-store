import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Eye } from 'lucide-react';
import { useCartStore } from '../../store/cart';
import { formatPrice, discountPercent } from '../../lib/utils';
import type { Product } from '../../types';

interface Props {
  product: Product;
}

export function ProductCard({ product }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const img = product.images?.[0]?.url;
  const disc = product.compare_at_price ? discountPercent(product.price, product.compare_at_price) : (product.discount_percent || 0);

  return (
    <div className="group bg-surface rounded-2xl overflow-hidden border border-border hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="relative aspect-square bg-bg overflow-hidden">
        {img && (
          <img
            src={img}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        )}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          {disc > 0 && <span className="px-2 py-1 bg-error text-white text-xs font-bold rounded-lg">-{disc}%</span>}
          {product.is_new && <span className="px-2 py-1 bg-accent text-primary-dark text-xs font-bold rounded-lg">جدید</span>}
        </div>
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Link
            to={`/product/${product.slug}`}
            className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-accent transition-colors shadow-lg"
          >
            <Eye className="w-4 h-4 text-primary" />
          </Link>
          <button
            onClick={() => addItem(product)}
            className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-accent transition-colors shadow-lg"
          >
            <ShoppingCart className="w-4 h-4 text-primary" />
          </button>
        </div>
      </div>
      <div className="p-4">
        <div className="text-xs text-text-muted mb-1">{product.brand}</div>
        <Link to={`/product/${product.slug}`} className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors block min-h-[2.5rem]">
          {product.name}
        </Link>
        <div className="flex items-center gap-1 mt-2">
          <Star className="w-3.5 h-3.5 fill-accent text-accent" />
          <span className="text-xs font-medium">{product.rating?.toFixed(1)}</span>
          <span className="text-xs text-text-muted">({product.review_count})</span>
        </div>
        <div className="flex items-center justify-between mt-3">
          <div>
            <div className="text-primary font-bold">{formatPrice(product.price)}</div>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <div className="text-xs text-text-muted line-through">{formatPrice(product.compare_at_price)}</div>
            )}
          </div>
          <button
            onClick={() => addItem(product)}
            className="sm:hidden p-2 bg-primary text-white rounded-lg hover:bg-primary-light"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
