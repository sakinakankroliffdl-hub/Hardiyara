import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowRight, CheckCircle2, Gift, Package } from 'lucide-react';
import { LuxuryImage } from '../components/LuxuryImage';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import { formatCurrency, formatDate } from '../lib/formatters';
import type { Order } from '../types/ecommerce';

export function OrderConfirmationPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { user, authReady } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authReady || !orderId) return;
    if (!user) {
      setLoading(false);
      return;
    }

    const path = `orders/${orderId}`;
    getDoc(doc(db, 'orders', orderId))
      .then((snap) => {
        if (snap.exists()) {
          setOrder({ ...(snap.data() as Order), id: snap.id });
        }
        setLoading(false);
      })
      .catch((error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.GET, path);
      });
  }, [authReady, orderId, user]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center text-sm text-[#555555]">
        Retrieving your Hadiyara gift receipt...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-4xl text-[#0A0A0A] mb-3">
          Order Receipt Unavailable
        </h1>
        <p className="text-sm text-[#555555] mb-8">
          Please sign in with the account used to place this order to view your receipt.
        </p>
        <Link
          to="/account"
          className="px-7 py-3.5 bg-[#C7765E] text-white text-xs font-medium tracking-widest uppercase hover:bg-[#0A0A0A]"
        >
          View My Account
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="border border-[#ECC8AE] bg-[#FDF6F0] p-8 sm:p-10 text-center mb-10">
        <CheckCircle2 className="w-11 h-11 text-[#C7765E] mx-auto mb-4 stroke-[1.5]" />
        <p className="text-xs tracking-[0.2em] uppercase text-[#A65B45] font-medium mb-2">
          Spread Love with Gifts · Thank You
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#0A0A0A] mb-3">
          Order #{order.orderNumber} Confirmed
        </h1>
        <p className="text-sm text-[#4A4A4A] max-w-lg mx-auto">
          Your Hadiyara keepsake is being lovingly wrapped in our studio. Order status:{' '}
          <strong className="text-[#0A0A0A]">{order.orderStatus}</strong> · Payment:{' '}
          <strong className="text-[#0A0A0A]">
            {order.paymentMethod === 'COD'
              ? 'Cash on Delivery (Pending Collection)'
              : 'Paid via Razorpay'}
          </strong>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-7 space-y-6">
          <div className="border border-[#ECC8AE] bg-white p-6 space-y-5">
            <h2 className="font-serif text-2xl text-[#0A0A0A] pb-3 border-b border-[#ECC8AE] flex items-center gap-2">
              <Package className="w-5 h-5 text-[#C7765E]" />
              Gifts in This Order
            </h2>

            <div className="divide-y divide-[#ECC8AE]/60">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variationId}`}
                  className="py-4 flex items-center gap-4"
                >
                  <div className="w-20 h-16 bg-[#FDF6F0] border border-[#ECC8AE] shrink-0 overflow-hidden">
                    <LuxuryImage
                      src={item.imageUrl}
                      alt={`${item.productName} in ${item.colorName}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-lg text-[#0A0A0A]">{item.productName}</p>
                    <div className="flex items-center gap-2 text-xs text-[#4A4A4A] mt-0.5">
                      <span
                        className="w-3 h-3 rounded-full border border-[#0A0A0A]/25"
                        style={{ backgroundColor: item.colorCode }}
                      />
                      <span>{item.colorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>Qty {item.quantity}</span>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-[#0A0A0A] tabular-nums">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {order.isGiftWrapped && (
            <div className="border border-[#ECC8AE] bg-[#FDF6F0] p-6 space-y-2">
              <h3 className="font-serif text-xl text-[#0A0A0A] flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#C7765E]" />
                Gift Presentation
              </h3>
              <p className="text-xs text-[#4A4A4A]">
                Signature Hadiyara peach & white gift box · Ribbon:{' '}
                <strong className="text-[#0A0A0A]">{order.ribbonColor || 'Terracotta Satin'}</strong>
              </p>
              {order.giftMessage && (
                <p className="text-sm text-[#0A0A0A] bg-white border border-[#ECC8AE] p-3 italic mt-2">
                  "{order.giftMessage}"
                </p>
              )}
            </div>
          )}
        </div>

        <div className="md:col-span-5 space-y-6">
          <div className="border border-[#ECC8AE] bg-white p-6 space-y-2 text-sm">
            <h3 className="font-serif text-xl text-[#0A0A0A] pb-2 border-b border-[#ECC8AE]">
              Delivery Details
            </h3>
            <p className="font-medium text-[#0A0A0A]">{order.customerName}</p>
            <p className="text-[#4A4A4A]">{order.email}</p>
            <p className="text-[#4A4A4A]">{order.phone}</p>
            <p className="text-[#4A4A4A] pt-1">
              {order.shippingAddress.line1}
              {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.pinCode}
              <br />
              {order.shippingAddress.country}
            </p>
            <p className="text-xs text-[#666666] pt-2">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>

          <div className="border border-[#ECC8AE] bg-[#FDF6F0] p-6 space-y-2.5 text-sm">
            <div className="flex justify-between text-[#4A4A4A]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[#A65B45] font-medium">
                <span>Discount ({order.couponCode})</span>
                <span className="tabular-nums">-{formatCurrency(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#4A4A4A]">
              <span>Shipping</span>
              <span className="tabular-nums">
                {order.shippingFee === 0 ? 'Complimentary' : formatCurrency(order.shippingFee)}
              </span>
            </div>
            <div className="pt-3 border-t border-[#ECC8AE] flex justify-between text-base font-semibold text-[#0A0A0A]">
              <span>Total Paid / Payable</span>
              <span className="tabular-nums">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/account"
              className="flex-1 py-3 border border-[#0A0A0A] text-[#0A0A0A] text-center text-xs uppercase tracking-widest hover:bg-[#ECC8AE]/40"
            >
              Order History
            </Link>
            <Link
              to="/shop"
              className="flex-1 py-3 bg-[#C7765E] text-white text-center text-xs uppercase tracking-widest hover:bg-[#0A0A0A] inline-flex items-center justify-center gap-1.5"
            >
              Continue Shopping
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
