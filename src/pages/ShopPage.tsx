import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../contexts/StoreContext';
import { GIFT_OCCASIONS } from '../data/seedCatalog';
import { getVariationEffectivePrice } from '../lib/formatters';

type SortOption = 'newest' | 'popularity' | 'price-asc' | 'price-desc';

export function ShopPage() {
  const { publishedProducts, categories, catalogLoading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const initialOccasion = searchParams.get('occasion') || 'all';
  const initialSort = (searchParams.get('sort') as SortOption) || 'popularity';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedOccasion, setSelectedOccasion] = useState(initialOccasion);
  const [selectedColor, setSelectedColor] = useState('all');
  const [priceRange, setPriceRange] = useState<'all' | 'under-15' | '15-30' | 'above-30'>('all');
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleCount, setVisibleCount] = useState(9);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'all');
    setSelectedOccasion(searchParams.get('occasion') || 'all');
    const urlSort = searchParams.get('sort') as SortOption | null;
    if (urlSort) setSortBy(urlSort);
  }, [searchParams]);

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of publishedProducts) {
      for (const v of p.variations) {
        if (!map.has(v.colorName)) {
          map.set(v.colorName, v.colorCode);
        }
      }
    }
    return Array.from(map.entries()).map(([name, code]) => ({ name, code }));
  }, [publishedProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    const list = publishedProducts.filter((product) => {
      if (selectedCategory !== 'all') {
        const catObj = categories.find((c) => c.slug === selectedCategory);
        const matchesCat =
          product.categoryId === selectedCategory ||
          (catObj && product.categoryId === catObj.id) ||
          product.categoryName.toLowerCase().replace(/\s+/g, '-') === selectedCategory;
        if (!matchesCat) return false;
      }

      if (selectedOccasion !== 'all') {
        if ((product.occasion || '') !== selectedOccasion) return false;
      }

      if (selectedColor !== 'all') {
        const hasColor = product.variations.some((v) => v.colorName === selectedColor);
        if (!hasColor) return false;
      }

      const activePrice = getVariationEffectivePrice(product, product.variations[0]).active;
      if (priceRange === 'under-15' && activePrice >= 15000) return false;
      if (priceRange === '15-30' && (activePrice < 15000 || activePrice > 30000)) return false;
      if (priceRange === 'above-30' && activePrice <= 30000) return false;

      if (q) {
        const match =
          product.name.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q) ||
          product.categoryName.toLowerCase().includes(q) ||
          (product.occasion || '').toLowerCase().includes(q) ||
          product.variations.some((v) => v.colorName.toLowerCase().includes(q));
        if (!match) return false;
      }

      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'popularity') {
        return (b.popularityScore || 0) - (a.popularityScore || 0);
      }
      if (sortBy === 'price-asc') {
        const pa = getVariationEffectivePrice(a, a.variations[0]).active;
        const pb = getVariationEffectivePrice(b, b.variations[0]).active;
        return pa - pb;
      }
      if (sortBy === 'price-desc') {
        const pa = getVariationEffectivePrice(a, a.variations[0]).active;
        const pb = getVariationEffectivePrice(b, b.variations[0]).active;
        return pb - pa;
      }
      return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
    });

    return sorted;
  }, [
    publishedProducts,
    categories,
    selectedCategory,
    selectedOccasion,
    selectedColor,
    priceRange,
    sortBy,
    searchTerm,
  ]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);

  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
    setVisibleCount(9);
    if (slug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams);
  };

  const handleOccasionSelect = (occ: string) => {
    setSelectedOccasion(occ);
    setVisibleCount(9);
    if (occ === 'all') {
      searchParams.delete('occasion');
    } else {
      searchParams.set('occasion', occ);
    }
    setSearchParams(searchParams);
  };

  const clearFilters = () => {
    setSelectedCategory('all');
    setSelectedOccasion('all');
    setSelectedColor('all');
    setPriceRange('all');
    setSearchTerm('');
    setSearchParams({});
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedOccasion !== 'all' ||
    selectedColor !== 'all' ||
    priceRange !== 'all' ||
    Boolean(searchTerm);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Header */}
      <div className="pb-8 border-b border-[#ECC8AE] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium mb-2">
            Hadiyara Bag Collection
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#0A0A0A]">
            Totes, Handbags, Slings &amp; Travel Bags
          </h1>
        </div>
        <p className="text-sm text-[#555555] tabular-nums">
          Showing {displayedProducts.length} of {filteredProducts.length} bags
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="py-6 border-b border-[#ECC8AE] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCategorySelect('all')}
              className={`px-4 py-2 text-xs font-medium tracking-wider uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                  : 'bg-white text-[#4A4A4A] border-[#ECC8AE] hover:border-[#C7765E]'
              }`}
            >
              All Bags
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.slug)}
                className={`px-4 py-2 text-xs font-medium tracking-wider uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === cat.slug
                    ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                    : 'bg-white text-[#4A4A4A] border-[#ECC8AE] hover:border-[#C7765E]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search totes, handbags, slings, clutches..."
                aria-label="Search bags"
                className="pl-9 pr-4 py-2 border border-[#ECC8AE] bg-white text-sm text-[#0A0A0A] placeholder:text-[#777777] focus:outline-none focus:border-[#C7765E] w-full sm:w-60"
              />
            </div>

            <div className="flex items-center gap-2 border border-[#ECC8AE] bg-white px-3 py-2">
              <SlidersHorizontal className="w-4 h-4 text-[#A65B45]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="bg-transparent text-xs uppercase tracking-wider text-[#0A0A0A] focus:outline-none cursor-pointer"
              >
                <option value="popularity">Sort: Popularity</option>
                <option value="newest">Sort: Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Occasion Filter Row */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs uppercase tracking-wider text-[#555555] mr-1">
            Style:
          </span>
          <button
            type="button"
            onClick={() => handleOccasionSelect('all')}
            className={`px-3 py-1 text-xs border cursor-pointer transition-colors ${
              selectedOccasion === 'all'
                ? 'border-[#C7765E] bg-[#FDF6F0] text-[#A65B45] font-medium'
                : 'border-[#ECC8AE] text-[#4A4A4A] hover:border-[#C7765E]'
            }`}
          >
            All Styles
          </button>
          {GIFT_OCCASIONS.map((occ) => (
            <button
              key={occ}
              type="button"
              onClick={() => handleOccasionSelect(occ)}
              className={`px-3 py-1 text-xs border cursor-pointer transition-colors ${
                selectedOccasion === occ
                  ? 'border-[#C7765E] bg-[#FDF6F0] text-[#A65B45] font-medium'
                  : 'border-[#ECC8AE] text-[#4A4A4A] hover:border-[#C7765E]'
              }`}
            >
              {occ}
            </button>
          ))}
        </div>

        {/* Colour & Price Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs uppercase tracking-wider text-[#555555] mr-1">
              Shade:
            </span>
            <button
              type="button"
              onClick={() => setSelectedColor('all')}
              className={`px-3 py-1 text-xs border cursor-pointer ${
                selectedColor === 'all'
                  ? 'border-[#0A0A0A] bg-[#ECC8AE]/40 text-[#0A0A0A] font-medium'
                  : 'border-[#ECC8AE] text-[#555555] hover:text-[#0A0A0A]'
              }`}
            >
              Any
            </button>
            {availableColors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setSelectedColor(c.name)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border cursor-pointer ${
                  selectedColor === c.name
                    ? 'border-[#0A0A0A] bg-[#ECC8AE]/40 text-[#0A0A0A] font-medium'
                    : 'border-[#ECC8AE] text-[#4A4A4A] hover:border-[#C7765E]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-[#0A0A0A]/25"
                  style={{ backgroundColor: c.code }}
                />
                {c.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-[#555555] mr-1">
              Price:
            </span>
            {[
              { id: 'all', label: 'All' },
              { id: 'under-15', label: 'Under ₹15,000' },
              { id: '15-30', label: '₹15,000 – ₹30,000' },
              { id: 'above-30', label: 'Above ₹30,000' },
            ].map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => setPriceRange(tier.id as typeof priceRange)}
                className={`px-3 py-1 text-xs border cursor-pointer ${
                  priceRange === tier.id
                    ? 'border-[#0A0A0A] bg-[#ECC8AE]/40 text-[#0A0A0A] font-medium'
                    : 'border-[#ECC8AE] text-[#4A4A4A] hover:border-[#C7765E]'
                }`}
              >
                {tier.label}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs text-[#A65B45] hover:underline ml-2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {catalogLoading ? (
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="border border-[#ECC8AE] bg-[#FDF6F0] h-96 animate-pulse" />
          ))}
        </div>
      ) : displayedProducts.length === 0 ? (
        <div className="py-20 text-center border border-[#ECC8AE] bg-[#FDF6F0] mt-10 px-6">
          <h2 className="font-serif text-3xl text-[#0A0A0A] mb-2">
            No matching gifts found
          </h2>
          <p className="text-sm text-[#555555] mb-6">
            Adjust your occasion, shade, category, or price filters to explore our full gift archive.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-6 py-3 bg-[#C7765E] text-white text-xs uppercase tracking-widest hover:bg-[#0A0A0A] cursor-pointer"
          >
            View All Gifts
          </button>
        </div>
      ) : (
        <>
          <div className="py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {filteredProducts.length > displayedProducts.length && (
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 6)}
                className="px-8 py-3.5 border border-[#0A0A0A] text-[#0A0A0A] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#C7765E] hover:border-[#C7765E] hover:text-white transition-colors cursor-pointer"
              >
                Load More Gifts
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
