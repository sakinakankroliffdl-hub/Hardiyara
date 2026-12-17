import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { formatCurrency, getVariationEffectivePrice } from '../lib/formatters';
import { LuxuryImage } from './LuxuryImage';

export function SearchModal() {
  const { publishedProducts, isSearchOpen, setIsSearchOpen } = useStore();
  const [queryText, setQueryText] = useState('');

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return publishedProducts.slice(0, 4);
    return publishedProducts.filter((p) => {
      const matchesName = p.name.toLowerCase().includes(q);
      const matchesCat = p.categoryName.toLowerCase().includes(q);
      const matchesOccasion = (p.occasion || '').toLowerCase().includes(q);
      const matchesMaterial = p.material.toLowerCase().includes(q);
      const matchesColour = p.variations.some((v) =>
        v.colorName.toLowerCase().includes(q)
      );
      return matchesName || matchesCat || matchesOccasion || matchesMaterial || matchesColour;
    });
  }, [publishedProducts, queryText]);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div
        className="fixed inset-0 bg-[#0A0A0A]/45 backdrop-blur-xs"
        onClick={() => setIsSearchOpen(false)}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search Hadiyara gifts"
        className="relative z-10 w-full max-w-2xl bg-white border border-[#0A0A0A]/20 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#ECC8AE]">
          <Search className="w-5 h-5 text-[#C7765E]" />
          <input
            type="text"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search gifts, handbags, occasions (Birthday), or shades (Terracotta, Peach)..."
            className="flex-1 bg-transparent text-sm text-[#0A0A0A] placeholder:text-[#777777] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close search"
            className="p-1.5 text-[#4A4A4A] hover:text-[#0A0A0A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#ECC8AE]/50">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#666666]">
              No gifts matched "{queryText}". Try searching for Gift Box, Tote, Birthday, or Terracotta.
            </div>
          ) : (
            results.map((product) => {
              const firstVar = product.variations[0];
              const pricing = getVariationEffectivePrice(product, firstVar);
              return (
                <Link
                  key={product.id}
                  to={`/product/${product.slug}`}
                  onClick={() => setIsSearchOpen(false)}
                  className="flex items-center gap-4 p-4 hover:bg-[#FDF6F0] transition-colors"
                >
                  <div className="w-16 h-14 bg-[#FDF6F0] border border-[#ECC8AE] shrink-0 overflow-hidden">
                    <LuxuryImage
                      src={firstVar?.images?.[0] || ''}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#A65B45]">
                      {product.categoryName}
                      {product.occasion ? ` · ${product.occasion}` : ''}
                    </p>
                    <h4 className="font-serif text-lg text-[#0A0A0A] truncate">{product.name}</h4>
                  </div>
                  <span className="text-sm font-medium text-[#0A0A0A] tabular-nums">
                    {formatCurrency(pricing.active)}
                  </span>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
