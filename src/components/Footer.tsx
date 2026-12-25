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
      setMessage('Thank you for subscribing to Hadiyara updates.');
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Unable to subscribe right now. Please try again.');
    }
  };

  const supportEmail = settings.supportEmail || 'sakinakankroliffdl@gmail.com';
  const supportPhone = settings.supportPhone || '+91 6377506704';

  return (
    <footer className="bg-[#0A0A0A] text-white border-t border-[#222222]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-white/15">
          {/* Newsletter Column */}
          <div className="lg:col-span-5">
            <p className="text-xs tracking-[0.18em] uppercase text-[#ECC8AE] mb-3">
              {settings.brandTagline || 'Crafted Bags for Everyday Style'}
            </p>
            <h3 className="font-serif text-3xl text-white mb-3">
              Join the Hadiyara Bag Club
            </h3>
            <p className="text-sm text-white/75 leading-relaxed mb-6 max-w-md">
              Get early access to new tote bags, handbags, crossbody slings, travel duffels, and seasonal drops from Udaipur.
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
              <h4 className="font-serif text-lg text-[#ECC8AE] mb-4">Bag Categories</h4>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><Link to="/shop" className="hover:text-[#ECC8AE] transition-colors">All Bags</Link></li>
                <li><Link to="/shop?category=tote-bags" className="hover:text-[#ECC8AE] transition-colors">Tote Bags</Link></li>
                <li><Link to="/shop?category=handbags" className="hover:text-[#ECC8AE] transition-colors">Handbags</Link></li>
                <li><Link to="/shop?category=shoulder-bags" className="hover:text-[#ECC8AE] transition-colors">Shoulder Bags</Link></li>
                <li><Link to="/shop?category=sling-bags" className="hover:text-[#ECC8AE] transition-colors">Sling Bags</Link></li>
                <li><Link to="/shop?category=clutches" className="hover:text-[#ECC8AE] transition-colors">Clutches</Link></li>
                <li><Link to="/shop?category=travel-bags" className="hover:text-[#ECC8AE] transition-colors">Travel Bags</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-serif text-lg text-[#ECC8AE] mb-4">Customer Care</h4>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><Link to="/about" className="hover:text-[#ECC8AE] transition-colors">Our Story</Link></li>
                <li><Link to="/contact" className="hover:text-[#ECC8AE] transition-colors">Contact Us</Link></li>
                <li><Link to="/account" className="hover:text-[#ECC8AE] transition-colors">Track Your Order</Link></li>
                <li><Link to="/about#shipping" className="hover:text-[#ECC8AE] transition-colors">Shipping &amp; Returns</Link></li>
                <li><Link to="/terms" className="hover:text-[#ECC8AE] transition-colors">Terms &amp; Conditions</Link></li>
                <li><Link to="/admin" className="hover:text-[#ECC8AE] transition-colors">Admin Console</Link></li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h4 className="font-serif text-lg text-[#ECC8AE] mb-4">Store Address</h4>
              <div className="space-y-2.5 text-sm text-white/75">
                <p className="leading-relaxed">
                  52, Inside Hatipole,<br />
                  Near Bheru Ji Mandir,<br />
                  Udaipur, Rajasthan 313001
                </p>
                <p>
                  <a
                    href={`mailto:${supportEmail}`}
                    className="hover:text-[#ECC8AE] transition-colors break-words"
                  >
                    {supportEmail}
                  </a>
                </p>
                <p>
                  <a
                    href="tel:+916377506704"
                    className="hover:text-[#ECC8AE] transition-colors"
                  >
                    {supportPhone}
                  </a>
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs tracking-wider uppercase text-[#C7765E]">
                  <a
                    href="https://www.instagram.com/hadiyaraofficial"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#ECC8AE] transition-colors"
                  >
                    @hadiyaraofficial
                  </a>
                  <a
                    href="https://chat.whatsapp.com/G9QAnXiLVWr0mIK3Tc1Tci"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#ECC8AE] transition-colors"
                  >
                    <svg
                      className="w-3.5 h-3.5 shrink-0"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M12.03 2C6.5 2 2 6.46 2 11.97c0 1.98.58 3.9 1.68 5.54L2.5 22l4.64-1.2a10.03 10.03 0 0 0 4.89 1.27h.01c5.52 0 10.02-4.46 10.02-9.97C22.06 6.46 17.56 2 12.03 2Zm5.84 14.12c-.25.7-1.44 1.34-1.99 1.42-.5.08-1.14.11-1.84-.11-.42-.13-.97-.31-1.67-.61-2.94-1.26-4.86-4.23-5.01-4.43-.15-.2-1.2-1.58-1.2-3.02 0-1.44.75-2.14 1.02-2.43.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.25.59.84 2.04.91 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.45.51-.15.15-.3.31-.13.61.18.3.78 1.28 1.68 2.08 1.16 1.02 2.13 1.34 2.43 1.49.3.15.47.12.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.49.22.56.34.07.12.07.7-.18 1.4Z" />
                    </svg>
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {settings.brandName} · {settings.brandTagline || 'Crafted Bags for Everyday Style'}.{' '}
            <Link to="/terms" className="underline hover:text-[#ECC8AE]">
              Terms &amp; Conditions
            </Link>
          </p>
          <div className="flex flex-wrap items-center gap-3 text-[11px] tracking-wider uppercase text-[#ECC8AE]">
            <span>Razorpay</span>
            <span aria-hidden="true">·</span>
            <span>UPI</span>
            <span aria-hidden="true">·</span>
            <span>Visa &amp; Mastercard</span>
            <span aria-hidden="true">·</span>
            <span>Cash on Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
