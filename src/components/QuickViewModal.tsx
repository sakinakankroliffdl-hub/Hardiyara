import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { formatCurrency, getVariationEffectivePrice } from '../lib/formatters';
import { LuxuryImage } from './LuxuryImage';

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart } = useStore();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedIndex(0);
    setQuantity(1);
  }, [quickViewProduct?.id]);

  if (!quickViewProduct) return null;

  const variations = quickViewProduct.variations || [];
  const activeVariation = variations[selectedIndex] || variations[0];
  const pricing = getVariationEffectivePrice(quickViewProduct, activeVariation);
  const stock = activeVariation?.stock ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#0A0A0A]/50 backdrop-blur-xs"
        onClick={() => setQuickViewProduct(null)}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Quick view ${quickViewProduct.name}`}
        className="relative z-10 max-w-3xl w-full bg-white border border-[#0A0A0A]/20 grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl"
      >
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-20 w-9 h-9 bg-white border border-[#0A0A0A]/20 flex items-center justify-center text-[#0A0A0A] hover:bg-[#C7765E] hover:text-white hover:border-[#C7765E] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-[#FDF6F0] aspect-[4/3] md:aspect-auto md:h-full">
          <LuxuryImage
            src={activeVariation?.images?.[0] || ''}
            alt={`${quickViewProduct.name} in ${activeVariation?.colorName || ''}`}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#A65B45] mb-2">
              {quickViewProduct.categoryName}
              {quickViewProduct.occasion ? ` · ${quickViewProduct.occasion}` : ''}
            </p>
            <h2 className="font-serif text-3xl text-[#0A0A0A] mb-2">
              {quickViewProduct.name}
            </h2>
            <div className="flex items-baseline gap-3 tabular-nums mb-4">
              <span className="text-lg font-semibold text-[#0A0A0A]">
                {formatCurrency(pricing.active)}
              </span>
              {pricing.sale && (
                <span className="text-sm text-[#777777] line-through">
                  {formatCurrency(pricing.regular)}
                </span>
              )}
            </div>
            <p className="text-sm text-[#4A4A4A] leading-relaxed line-clamp-3 mb-5">
              {quickViewProduct.description}
            </p>

            {/* Colour Swatches */}
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[#4A4A4A]">
                  Colour: <strong className="text-[#0A0A0A]">{activeVariation?.colorName}</strong>
                </span>
                <span className="text-[#666666] tabular-nums">
                  {stock > 0 ? `${stock} in stock` : 'Out of stock'}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                {variations.map((v, idx) => (
                  <button
                    key={v.variationId}
                    type="button"
                    onClick={() => {
                      setSelectedIndex(idx);
                      setQuantity(1);
                    }}
                    aria-label={`Select ${v.colorName}`}
                    className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                      idx === selectedIndex
                        ? 'ring-2 ring-offset-2 ring-[#C7765E] ring-offset-white scale-105'
                        : 'ring-1 ring-[#0A0A0A]/25'
                    }`}
                    style={{ backgroundColor: v.colorCode }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#ECC8AE]">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#0A0A0A]/25">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-11 flex items-center justify-center text-[#0A0A0A] hover:bg-[#FDF6F0] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, stock), q + 1))}
                  className="w-10 h-11 flex items-center justify-center text-[#0A0A0A] hover:bg-[#FDF6F0] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                disabled={stock <= 0}
                onClick={() => {
                  if (activeVariation) {
                    addToCart(quickViewProduct, activeVariation, quantity);
                    setQuickViewProduct(null);
                  }
                }}
                className="flex-1 h-11 bg-[#C7765E] text-white text-xs font-medium tracking-widest uppercase hover:bg-[#0A0A0A] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:bg-[#CCCCCC]"
              >
                <ShoppingBag className="w-4 h-4" />
                {stock > 0 ? 'Add Gift to Bag' : 'Out of Stock'}
              </button>
            </div>

            <Link
              to={`/product/${quickViewProduct.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="flex items-center justify-center gap-1.5 text-xs tracking-wider uppercase text-[#4A4A4A] hover:text-[#C7765E] pt-1"
            >
              Personalize Gift Note & Details
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
