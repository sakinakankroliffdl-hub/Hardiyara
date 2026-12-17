import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { formatCurrency, getVariationEffectivePrice } from '../lib/formatters';
import type { Product } from '../types/ecommerce';
import { LuxuryImage } from './LuxuryImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { wishlistIds, toggleWishlist } = useAuth();
  const { addToCart, setQuickViewProduct } = useStore();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const variations = product.variations || [];
  const activeVariation = variations[selectedIndex] || variations[0];
  const displayImage = activeVariation?.images?.[0] || '';
  const pricing = getVariationEffectivePrice(product, activeVariation);
  const isWishlisted = wishlistIds.includes(product.id);
  const isOutOfStock = !activeVariation || activeVariation.stock <= 0;

  const badgeLabel = product.isBestseller
    ? 'Bestseller'
    : product.isNewArrival
      ? 'New Arrival'
      : null;

  return (
    <article className="group flex flex-col bg-white border border-[#0A0A0A]/12 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C7765E] hover:shadow-[0_14px_30px_-14px_rgba(199,118,94,0.32)]">
      {/* Media Container */}
      <div className="relative aspect-[4/3] bg-[#FDF6F0] overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <LuxuryImage
            src={displayImage}
            alt={`${product.name} in ${activeVariation?.colorName || 'Classic'}`}
            fallbackTitle={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top Row Actions & Single Label */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          {badgeLabel ? (
            <span className="bg-[#0A0A0A] text-white px-2.5 py-1 text-[11px] tracking-[0.12em] uppercase font-medium">
              {badgeLabel}
            </span>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => setQuickViewProduct(product)}
              aria-label={`Quick view ${product.name}`}
              className="w-9 h-9 bg-white/95 text-[#0A0A0A] flex items-center justify-center hover:bg-[#C7765E] hover:text-white transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4 stroke-[1.6]" />
            </button>
            <button
              type="button"
              onClick={() => void toggleWishlist(product.id)}
              aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              className={`w-9 h-9 flex items-center justify-center transition-colors cursor-pointer ${
                isWishlisted
                  ? 'bg-[#C7765E] text-white'
                  : 'bg-white/95 text-[#0A0A0A] hover:bg-[#C7765E] hover:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 stroke-[1.6] ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#555555] mb-1.5">
            <span className="text-[#A65B45] font-medium">{product.categoryName}</span>
            {product.occasion && (
              <>
                <span aria-hidden="true">·</span>
                <span>{product.occasion}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{variations.length} {variations.length === 1 ? 'Shade' : 'Shades'}</span>
          </div>

          <Link to={`/product/${product.slug}`}>
            <h3 className="font-serif text-xl font-medium text-[#0A0A0A] group-hover:text-[#A65B45] transition-colors leading-snug">
              {product.name}
            </h3>
          </Link>

          <div className="mt-2 flex items-baseline gap-2.5 tabular-nums">
            <span className="text-[15px] font-semibold text-[#0A0A0A]">
              {formatCurrency(pricing.active)}
            </span>
            {pricing.sale && (
              <span className="text-xs text-[#777777] line-through">
                {formatCurrency(pricing.regular)}
              </span>
            )}
          </div>
        </div>

        {/* Swatches & Add to Bag */}
        <div className="pt-3 border-t border-[#ECC8AE]/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2" role="group" aria-label="Available colours">
            {variations.map((variation, idx) => {
              const selected = idx === selectedIndex;
              return (
                <button
                  key={variation.variationId}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  title={variation.colorName}
                  aria-label={`Select colour ${variation.colorName}`}
                  aria-pressed={selected}
                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                    selected
                      ? 'ring-2 ring-offset-2 ring-[#C7765E] ring-offset-white scale-105'
                      : 'ring-1 ring-[#0A0A0A]/25 hover:scale-105'
                  }`}
                  style={{ backgroundColor: variation.colorCode }}
                />
              );
            })}
            <span className="text-xs text-[#4A4A4A] ml-1 truncate max-w-[95px]">
              {activeVariation?.colorName}
            </span>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => {
              if (activeVariation) {
                addToCart(product, activeVariation, 1);
              }
            }}
            className="px-3.5 py-2 bg-[#C7765E] text-white text-xs font-medium tracking-wide hover:bg-[#0A0A0A] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:bg-[#CCCCCC] disabled:text-[#666666] disabled:cursor-not-allowed"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {isOutOfStock ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  );
}
