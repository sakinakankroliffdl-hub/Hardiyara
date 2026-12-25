import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { db } from '../lib/firebase';

export function ContactPage() {
  const { settings } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const supportEmail = settings.supportEmail || 'sakinakankroliffdl@gmail.com';
  const supportPhone = settings.supportPhone || '+91 6377506704';
  const address =
    settings.atelierAddress || '52, Inside Hatipole, Near Bheru Ji Mandir, Udaipur, Rajasthan 313001';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 5) {
      setErrorMsg('Please fill out your name, email, and inquiry message.');
      return;
    }

    setSubmitting(true);
    try {
      const msgId = `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      await setDoc(doc(db, 'contactMessages', msgId), {
        name: name.trim().slice(0, 120),
        email: email.trim().slice(0, 200),
        subject: (subject.trim() || 'Hadiyara Bag Store Inquiry').slice(0, 180),
        message: message.trim().slice(0, 2000),
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setErrorMsg('Unable to send your message right now. Please email us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="max-w-2xl mb-12">
        <p className="text-xs tracking-[0.2em] uppercase text-[#A65B45] font-medium mb-2">
          Hadiyara Customer Care
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#0A0A0A] mb-4">
          Visit or Contact Hadiyara
        </h1>
        <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
          Questions about our tote bags, handbags, crossbody slings, travel bags, or your order? Reach our Udaipur team by phone, email, or Instagram.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-6 border border-[#ECC8AE] bg-[#FDF6F0] p-7">
          <div className="flex items-start gap-3.5">
            <MapPin className="w-5 h-5 text-[#C7765E] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-serif text-xl text-[#0A0A0A]">Store Address</h2>
              <p className="text-sm text-[#4A4A4A] mt-1">{address}</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Mail className="w-5 h-5 text-[#C7765E] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-serif text-xl text-[#0A0A0A]">Email</h2>
              <p className="text-sm text-[#4A4A4A] mt-1">
                <a href={`mailto:${supportEmail}`} className="hover:text-[#C7765E] transition-colors">
                  {supportEmail}
                </a>
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Phone className="w-5 h-5 text-[#C7765E] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-serif text-xl text-[#0A0A0A]">Contact Number</h2>
              <p className="text-sm text-[#4A4A4A] mt-1">
                <a href="tel:+916377506704" className="hover:text-[#C7765E] transition-colors">
                  {supportPhone}
                </a>
              </p>
              <p className="text-xs text-[#666666] mt-0.5">
                Monday – Saturday, 10:30 AM – 8:30 PM IST
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Instagram className="w-5 h-5 text-[#C7765E] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-serif text-xl text-[#0A0A0A]">Instagram</h2>
              <p className="text-sm text-[#4A4A4A] mt-1">
                <a
                  href="https://www.instagram.com/hadiyaraofficial"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C7765E] transition-colors"
                >
                  @hadiyaraofficial
                </a>
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-[#ECC8AE]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif text-lg text-[#0A0A0A]">Find Us on Map</h2>
              <a
                href="https://www.google.com/maps/search/?api=1&query=52+Inside+Hatipole+Near+Bheru+Ji+Mandir+Udaipur+Rajasthan+313001"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs uppercase tracking-wider text-[#A65B45] underline hover:text-[#0A0A0A]"
              >
                Open in Maps
              </a>
            </div>
            <div className="w-full h-56 border border-[#ECC8AE] overflow-hidden bg-white">
              <iframe
                title="Hadiyara Store Location — Hatipole, Udaipur"
                src="https://www.google.com/maps?q=52+Inside+Hatipole,+Near+Bheru+Ji+Mandir,+Udaipur,+Rajasthan+313001&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 border border-[#ECC8AE] bg-white p-7 sm:p-9">
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#C7765E] mx-auto" />
              <h2 className="font-serif text-3xl text-[#0A0A0A]">
                Message Received
              </h2>
              <p className="text-sm text-[#4A4A4A] max-w-md mx-auto">
                Thank you for writing to Hadiyara. Our team will reply to your email shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-4 px-6 py-2.5 border border-[#0A0A0A] text-xs uppercase tracking-widest hover:bg-[#FDF6F0] cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-[#ECC8AE] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C7765E]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-[#ECC8AE] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C7765E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Bag sizing, bulk orders, order status, store visit..."
                  className="w-full border border-[#ECC8AE] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C7765E]"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Message *
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full border border-[#ECC8AE] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C7765E]"
                />
              </div>

              {errorMsg && <p className="text-xs text-[#B42318]">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 bg-[#C7765E] text-white text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#0A0A0A] cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Inquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
