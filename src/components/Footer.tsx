import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowRight, Check } from 'lucide-react';
import { db } from '../lib/firebase';
import { useStore } from '../contexts/StoreContext';

export function Footer() {
  const { settings } = useStore();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@') || cleaned.length > 200) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('submitting');
    try {
      const subscriberId = cleaned.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
      await setDoc(doc(db, 'newsletter', subscriberId), {
        email: cleaned,
        createdAt: serverTimestamp(),
      });
      setStatus('success');
      setMessage('Thank you for joining the Hadiyara gifting circle.');
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Unable to subscribe right now. Please try again.');
    }
  };

  return (
    <footer className="bg-[#0A0A0A] text-white border-t border-[#222222]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-white/15">
          {/* Newsletter Column */}
          <div className="lg:col-span-5">
            <p className="text-xs tracking-[0.18em] uppercase text-[#ECC8AE] mb-3">
              {settings.brandTagline || 'Spread love with gifts'}
            </p>
            <h3 className="font-serif text-3xl text-white mb-3">
              Join the Hadiyara Gifting Circle
            </h3>
            <p className="text-sm text-white/75 leading-relaxed mb-6 max-w-md">
              Receive early invitations to limited keepsake boxes, seasonal leather releases, and complimentary monogramming events.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                aria-label="Email address for newsletter"
                className="flex-1 bg-[#161616] border border-white/25 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:outline-none focus:border-[#ECC8AE]"
                required
              />
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="px-6 py-3 bg-[#C7765E] text-white text-xs font-medium tracking-widest uppercase hover:bg-[#ECC8AE] hover:text-[#0A0A0A] transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                {status === 'submitting' ? 'Joining...' : 'Subscribe'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
            {status === 'success' && (
              <p className="mt-3 text-xs text-[#ECC8AE] flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                {message}
              </p>
            )}
            {status === 'error' && (
              <p className="mt-3 text-xs text-[#ECC8AE]">{message}</p>
            )}
          </div>

          {/* Navigation Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div>
              <h4 className="font-serif text-lg text-[#ECC8AE] mb-4">Gifting & Bags</h4>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><Link to="/shop" className="hover:text-[#ECC8AE] transition-colors">All Gifts & Bags</Link></li>
                <li><Link to="/shop?category=gift-boxes" className="hover:text-[#ECC8AE] transition-colors">Gift Boxes</Link></li>
                <li><Link to="/shop?category=fashion-accessories" className="hover:text-[#ECC8AE] transition-colors">Accessories & Duos</Link></li>
                <li><Link to="/shop?category=tote-bags" className="hover:text-[#ECC8AE] transition-colors">Tote Bags</Link></li>
                <li><Link to="/shop?category=clutches" className="hover:text-[#ECC8AE] transition-colors">Evening Clutches</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-serif text-lg text-[#ECC8AE] mb-4">Client Care</h4>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><Link to="/about" className="hover:text-[#ECC8AE] transition-colors">Our Gifting Craft</Link></li>
                <li><Link to="/contact" className="hover:text-[#ECC8AE] transition-colors">Concierge Desk</Link></li>
                <li><Link to="/account" className="hover:text-[#ECC8AE] transition-colors">Track Your Gift</Link></li>
                <li><Link to="/about#shipping" className="hover:text-[#ECC8AE] transition-colors">Shipping & Returns</Link></li>
                <li><Link to="/admin" className="hover:text-[#ECC8AE] transition-colors">Admin Console</Link></li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h4 className="font-serif text-lg text-[#ECC8AE] mb-4">Hadiyara House</h4>
              <div className="space-y-2.5 text-sm text-white/75">
                <p>{settings.atelierAddress || '14 Kala Ghoda Heritage Lane, Mumbai'}</p>
                <p>{settings.supportEmail}</p>
                <p>{settings.supportPhone || '+91 22 4890 3120'}</p>
                <div className="pt-2 flex items-center gap-4 text-xs tracking-wider uppercase text-[#C7765E]">
                  <a href="#instagram" onClick={(e) => e.preventDefault()} className="hover:text-[#ECC8AE]">Instagram</a>
                  <a href="#pinterest" onClick={(e) => e.preventDefault()} className="hover:text-[#ECC8AE]">Pinterest</a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {settings.brandName} · {settings.brandTagline || 'Spread love with gifts'}.
          </p>
          <div className="flex flex-wrap items-center gap-3 text-[11px] tracking-wider uppercase text-[#ECC8AE]">
            <span>Razorpay</span>
            <span aria-hidden="true">·</span>
            <span>UPI</span>
            <span aria-hidden="true">·</span>
            <span>Visa & Mastercard</span>
            <span aria-hidden="true">·</span>
            <span>Cash on Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
