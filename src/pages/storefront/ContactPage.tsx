import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { submitContactForm } from '../../api/contact.api';
import { BRAND_CONTACT } from '../../config/site';
import { extractErrorMessage } from '../../utils/format';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitContactForm({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        subject: subject.trim() || undefined,
        message: message.trim(),
      });
      toast.success(res.message || 'Your message has been received by our atelier.');
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to send your message right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="bg-[#1A3763] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B8C7DC] mb-2.5 sm:mb-3">
              Surat, Gujarat · Pan India Shipping
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl text-white mb-3 sm:mb-4">
              Contact Mahek Jewellery
            </h1>
            <p className="text-sm text-[#D6E0EE] leading-relaxed">
              For party-wear styling, everyday piece recommendations, or Pan India order support,
              reach out to our Surat team via form or WhatsApp.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12">
          <div className="lg:col-span-5 space-y-6 bg-[#1A3763] text-white border border-[#1A3763] p-6 sm:p-8 self-start">
            <h2 className="font-serif text-2xl text-white">Studio &amp; WhatsApp</h2>
            <div className="space-y-4 text-sm text-[#D6E0EE]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#B8C7DC] mt-1 shrink-0" />
                <div>
                  <p className="text-white font-medium">{BRAND_CONTACT.address}</p>
                  <p className="text-xs text-[#B8C7DC] mt-0.5">{BRAND_CONTACT.shippingLabel}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#B8C7DC] mt-1 shrink-0" />
                <div>
                  <a
                    href={BRAND_CONTACT.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-white hover:underline underline-offset-4 tabular-nums"
                  >
                    WhatsApp: {BRAND_CONTACT.whatsappDisplay}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#B8C7DC] mt-1 shrink-0" />
                <a
                  href={`mailto:${BRAND_CONTACT.email}`}
                  className="hover:text-white transition-colors"
                >
                  {BRAND_CONTACT.email}
                </a>
              </div>
            </div>
            <div className="pt-4 border-t border-white/15 text-xs text-[#D6E0EE] space-y-3">
              <div>
                <p className="uppercase tracking-wider text-[#B8C7DC] mb-1">Support Hours</p>
                <p>{BRAND_CONTACT.hours}</p>
              </div>
              <a
                href={BRAND_CONTACT.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-block w-full sm:w-auto text-center px-5 py-3 sm:py-2.5 bg-white text-[#1A3763] font-medium text-xs uppercase tracking-wider hover:bg-[#EDF1F7] transition-colors"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>

        <div className="lg:col-span-7 bg-white border border-[#E1E7F0] p-5 sm:p-8">
          {submitted ? (
            <div className="py-12 text-center space-y-4">
              <CheckCircle2 className="w-8 h-8 text-[#1A3763] mx-auto stroke-[1.5]" />
              <h2 className="font-serif text-3xl text-[#1A3763]">Thank You for Writing</h2>
              <p className="text-sm text-[#5A6B84] max-w-md mx-auto">
                Our client care team has received your note and will reply within one business day.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-6 py-2.5 border border-[#1A3763] text-xs uppercase tracking-wider text-[#1A3763] cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-phone" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Order inquiry, styling, or gifting"
                    className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-3.5 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.16em] hover:bg-[#1A3763]/90 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
