import { Link, useNavigate } from 'react-router-dom';
import { Gift, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { formatCurrency } from '../lib/formatters';
import { LuxuryImage } from './LuxuryImage';

export function CartDrawer() {
  const navigate = useNavigate();
  const {
    cart,
    giftOptions,
    setGiftOptions,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    subtotal,
    discountAmount,
    shippingFee,
    totalAmount,
    settings,
  } = useStore();

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, settings.freeShippingThreshold - (subtotal - discountAmount));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#0A0A0A]/45 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
      />

      <aside
        aria-label="Shopping Bag"
        className="relative w-full max-w-md bg-white h-full flex flex-col border-l border-[#0A0A0A]/15 z-10 shadow-2xl"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#ECC8AE] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 stroke-[1.5] text-[#C7765E]" />
            <h2 className="font-serif text-2xl font-medium text-[#0A0A0A]">Your Gift Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close shopping bag"
            className="p-2 text-[#4A4A4A] hover:text-[#0A0A0A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#ECC8AE]/45 border-b border-[#ECC8AE] text-xs text-[#0A0A0A]">
            {remainingForFreeShipping > 0 ? (
              <span>
                Add <strong className="tabular-nums">{formatCurrency(remainingForFreeShipping)}</strong> more for complimentary express delivery.
              </span>
            ) : (
              <span className="font-medium">
                Complimentary express delivery unlocked with signature gift wrapping.
              </span>
            )}
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <Gift className="w-10 h-10 stroke-[1.2] text-[#C7765E] mb-4" />
              <h3 className="font-serif text-2xl text-[#0A0A0A] mb-2">Your gift bag is empty</h3>
              <p className="text-sm text-[#555555] mb-6 max-w-xs">
                Explore our gift-ready leather handbags, silk accessory boxes, and keepsake sets.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/shop');
                }}
                className="px-6 py-3 bg-[#C7765E] text-white text-xs font-medium tracking-widest uppercase hover:bg-[#0A0A0A] cursor-pointer"
              >
                Explore Gifts
              </button>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variationId}`}
                  className="flex gap-4 pb-5 border-b border-[#ECC8AE]/50"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="w-24 h-20 bg-[#FDF6F0] shrink-0 overflow-hidden border border-[#ECC8AE]"
                  >
                    <LuxuryImage
                      src={item.imageUrl}
                      alt={`${item.productName} in ${item.colorName}`}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="font-serif text-lg text-[#0A0A0A] hover:text-[#C7765E] leading-tight truncate"
                      >
                        {item.productName}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.variationId)}
                        aria-label={`Remove ${item.productName}`}
                        className="p-1 text-[#666666] hover:text-[#A65B45] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-xs text-[#4A4A4A]">
                      <span
                        className="w-3 h-3 rounded-full border border-[#0A0A0A]/25"
                        style={{ backgroundColor: item.colorCode }}
                      />
                      <span>{item.colorName}</span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center border border-[#0A0A0A]/25">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.variationId, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#0A0A0A] hover:bg-[#FDF6F0] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.variationId, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#0A0A0A] hover:bg-[#FDF6F0] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#0A0A0A] tabular-nums">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Complimentary Gift Wrap Toggle */}
              <div className="p-4 bg-[#FDF6F0] border border-[#ECC8AE] space-y-2">
                <label className="flex items-center gap-2.5 text-xs font-medium text-[#0A0A0A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftOptions.isGiftWrapped}
                    onChange={(e) => setGiftOptions({ isGiftWrapped: e.target.checked })}
                    className="accent-[#C7765E] w-4 h-4"
                  />
                  <span>Include complimentary Hadiyara gift box & {giftOptions.ribbonColor} ribbon</span>
                </label>
                {giftOptions.giftMessage && (
                  <p className="text-[11px] text-[#4A4A4A] pl-6 italic truncate">
                    Note: "{giftOptions.giftMessage}"
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && (
          <div className="p-6 bg-[#FDF6F0] border-t border-[#ECC8AE] space-y-3">
            <div className="flex justify-between text-sm text-[#4A4A4A]">
              <span>Subtotal</span>
              <span className="tabular-nums text-[#0A0A0A] font-medium">
                {formatCurrency(subtotal)}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-sm text-[#A65B45] font-medium">
                <span>Coupon Discount</span>
                <span className="tabular-nums">-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-[#4A4A4A]">
              <span>Shipping</span>
              <span className="tabular-nums">
                {shippingFee === 0 ? 'Complimentary' : formatCurrency(shippingFee)}
              </span>
            </div>
            <div className="pt-3 border-t border-[#ECC8AE] flex justify-between text-base font-semibold text-[#0A0A0A]">
              <span>Estimated Total</span>
              <span className="tabular-nums">{formatCurrency(totalAmount)}</span>
            </div>

            <div className="pt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/cart');
                }}
                className="py-3 border border-[#0A0A0A] text-[#0A0A0A] text-xs font-medium tracking-widest uppercase hover:bg-[#ECC8AE]/40 transition-colors cursor-pointer"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/checkout');
                }}
                className="py-3 bg-[#C7765E] text-white text-xs font-medium tracking-widest uppercase hover:bg-[#0A0A0A] transition-colors cursor-pointer"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
