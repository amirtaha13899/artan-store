import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { getCategories, getProducts } from '../lib/api';
import { ProductCard } from '../components/product/ProductCard';
import { Spinner } from '../components/ui/Spinner';
import type { Category, Product } from '../types';

const SORTS = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'price_asc', label: 'ارزان‌ترین' },
  { value: 'price_desc', label: 'گران‌ترین' },
];

export function Shop() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');

  const categoryParam = params.get('category') || '';
  const searchParam = params.get('search') || '';
  const featuredParam = params.get('featured') === '1';
  const newParam = params.get('new') === '1';
  const sortParam = params.get('sort') || 'newest';

  useEffect(() => {
    getCategories().then(setCategories);
  }, []);

  useEffect(() => {
    setLoading(true);
    getProducts({
      category: categoryParam || undefined,
      search: searchParam || undefined,
      featured: featuredParam || undefined,
      isNew: newParam || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      brand: selectedBrand || undefined,
      sort: sortParam,
    }).then((p) => {
      setProducts(p);
      setLoading(false);
    });
  }, [categoryParam, searchParam, featuredParam, newParam, sortParam, minPrice, maxPrice, selectedBrand]);

  const brands = useMemo(() => [...new Set(products.map((p) => p.brand).filter(Boolean))] as string[], [products]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };

  const clearFilters = () => {
    setParams({});
    setMinPrice('');
    setMaxPrice('');
    setSelectedBrand('');
  };

  const activeFiltersCount = [categoryParam, searchParam, minPrice, maxPrice, selectedBrand, featuredParam, newParam].filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-primary">
          {searchParam ? `نتایج جست‌وجو: «${searchParam}»` : featuredParam ? 'پیشنهادهای ویژه' : newParam ? 'جدیدترین محصولات' : categoryParam ? categories.find((c) => c.id === categoryParam)?.name : 'فروشگاه'}
        </h1>
        <p className="text-sm text-text-muted mt-1">{products.length} محصول</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar filters - desktop */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="bg-surface rounded-2xl border border-border p-5 sticky top-24 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">فیلترها</h3>
              {activeFiltersCount > 0 && (
                <button onClick={clearFilters} className="text-xs text-error hover:underline">پاک کردن</button>
              )}
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3">دسته‌بندی</h4>
              <div className="space-y-1">
                <button onClick={() => setParam('category', '')} className={`block w-full text-right text-sm px-3 py-2 rounded-lg transition-colors ${!categoryParam ? 'bg-primary text-white' : 'hover:bg-bg'}`}>
                  همه
                </button>
                {categories.map((c) => (
                  <button key={c.id} onClick={() => setParam('category', c.id)} className={`block w-full text-right text-sm px-3 py-2 rounded-lg transition-colors ${categoryParam === c.id ? 'bg-primary text-white' : 'hover:bg-bg'}`}>
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3">محدوده قیمت (تومان)</h4>
              <div className="flex gap-2">
                <input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="از" className="w-full px-3 py-2 text-sm rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30" />
                <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="تا" className="w-full px-3 py-2 text-sm rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>

            {brands.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-3">برند</h4>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  <button onClick={() => setSelectedBrand('')} className={`block w-full text-right text-sm px-3 py-2 rounded-lg transition-colors ${!selectedBrand ? 'bg-primary text-white' : 'hover:bg-bg'}`}>
                    همه
                  </button>
                  {brands.map((b) => (
                    <button key={b} onClick={() => setSelectedBrand(b)} className={`block w-full text-right text-sm px-3 py-2 rounded-lg transition-colors ${selectedBrand === b ? 'bg-primary text-white' : 'hover:bg-bg'}`}>
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
            <button
              onClick={() => setFiltersOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-lg text-sm"
            >
              <SlidersHorizontal className="w-4 h-4" /> فیلترها
              {activeFiltersCount > 0 && <span className="w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center">{activeFiltersCount}</span>}
            </button>

            <div className="flex items-center gap-2 mr-auto">
              <span className="text-sm text-text-muted">مرتب‌سازی:</span>
              <div className="relative">
                <select
                  value={sortParam}
                  onChange={(e) => setParam('sort', e.target.value)}
                  className="appearance-none bg-surface border border-border rounded-lg px-4 py-2 pl-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                <ChevronDown className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="py-20"><Spinner size="lg" /></div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center text-text-muted">
              <p>محصولی یافت نشد</p>
              <button onClick={clearFilters} className="mt-3 text-primary hover:underline">پاک کردن فیلترها</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filters drawer */}
      {filtersOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setFiltersOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-80 max-w-full bg-surface p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold">فیلترها</h3>
              <button onClick={() => setFiltersOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-medium mb-3">دسته‌بندی</h4>
                <div className="space-y-1">
                  {categories.map((c) => (
                    <button key={c.id} onClick={() => { setParam('category', c.id); setFiltersOpen(false); }} className={`block w-full text-right text-sm px-3 py-2 rounded-lg ${categoryParam === c.id ? 'bg-primary text-white' : 'hover:bg-bg'}`}>
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-3">محدوده قیمت</h4>
                <div className="flex gap-2">
                  <input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="از" className="w-full px-3 py-2 text-sm rounded-lg border border-border" />
                  <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="تا" className="w-full px-3 py-2 text-sm rounded-lg border border-border" />
                </div>
              </div>
              <button onClick={() => { applyMobileFilters(); setFiltersOpen(false); }} className="w-full bg-primary text-white py-3 rounded-xl font-medium">
                اعمال فیلتر
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function applyMobileFilters() {}
