
import { Link } from 'react-router-dom';
import {
  Instagram,
  Phone,
  MessageCircle,
  MapPin,
  Linkedin,
  ExternalLink,
} from 'lucide-react';

import { BRAND_LOGO_URL } from '../../config/site';

export function Footer() {
  const brandPhone = '+919664991007';
  const whatsappLink = 'https://wa.me/919664991007';
  const instagramLink = 'https://www.instagram.com/mahekjewellery/';

  return (
    <footer className="bg-[#1A3763] text-[#F7F9FC] border-t border-[#B8C7DC]/30">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Main Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-12 lg:gap-x-14 py-12 sm:py-16">

          {/* Brand Column */}
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-3.5 mb-5"
            >
              <img
                src={BRAND_LOGO_URL}
                alt="Mahek Jewellery Logo"
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0"
              />

              <span className="flex flex-col leading-none">
                <span className="font-serif text-2xl sm:text-3xl tracking-[0.14em] text-[#F7F9FC]">
                  MAHEK
                </span>

                <span className="text-[9px] uppercase tracking-[0.34em] text-[#B8C7DC] mt-1">
                  JEWELLERY
                </span>
              </span>
            </Link>

            <p className="text-sm text-[#E1E7F0]/80 leading-relaxed max-w-xs">
              Luxury imitation jewellery crafted for both party wear and
              everyday elegance, delivering across India from Surat, Gujarat.
            </p>

            <div className="flex items-center gap-3 mt-6">

              <a
                href={instagramLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mahek Jewellery Instagram"
                className="w-10 h-10 rounded-full border border-[#B8C7DC]/40 flex items-center justify-center hover:bg-[#B8C7DC]/20 hover:text-white transition-all"
              >
                <Instagram size={19} />
              </a>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contact Mahek Jewellery on WhatsApp"
                className="w-10 h-10 rounded-full border border-[#B8C7DC]/40 flex items-center justify-center hover:bg-[#25D366] hover:border-[#25D366] hover:text-white transition-all"
              >
                <MessageCircle size={19} />
              </a>

              <a
                href={`tel:${brandPhone}`}
                aria-label="Call Mahek Jewellery"
                className="w-10 h-10 rounded-full border border-[#B8C7DC]/40 flex items-center justify-center hover:bg-[#B8C7DC]/20 hover:text-white transition-all"
              >
                <Phone size={18} />
              </a>

            </div>
          </div>

          {/* Collections */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] text-[#B8C7DC] mb-5">
              Collections
            </h3>

            <ul className="space-y-3 text-sm text-[#E1E7F0]/85">

              <li>
                <Link to="/shop" className="hover:text-[#B8C7DC] transition-colors">
                  All Jewellery
                </Link>
              </li>

              <li>
                <Link to="/shop?category=Earrings" className="hover:text-[#B8C7DC] transition-colors">
                  Earrings
                </Link>
              </li>

              <li>
                <Link to="/shop?category=Necklaces" className="hover:text-[#B8C7DC] transition-colors">
                  Necklaces
                </Link>
              </li>

              <li>
                <Link to="/shop?category=Rings" className="hover:text-[#B8C7DC] transition-colors">
                  Rings
                </Link>
              </li>

              <li>
                <Link to="/shop?category=Bracelets" className="hover:text-[#B8C7DC] transition-colors">
                  Bracelets
                </Link>
              </li>

              <li>
                <Link to="/shop?category=Jewellery%20Sets" className="hover:text-[#B8C7DC] transition-colors">
                  Jewellery Sets
                </Link>
              </li>

            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] text-[#B8C7DC] mb-5">
              Customer Care
            </h3>

            <ul className="space-y-3 text-sm text-[#E1E7F0]/85">

              <li>
                <Link to="/about" className="hover:text-[#B8C7DC] transition-colors">
                  Our Story &amp; Craft
                </Link>
              </li>

              <li>
                <Link to="/contact" className="hover:text-[#B8C7DC] transition-colors">
                  Contact Us
                </Link>
              </li>

              <li>
                <Link to="/policies/shipping" className="hover:text-[#B8C7DC] transition-colors">
                  Pan India Shipping &amp; Care
                </Link>
              </li>

              <li>
                <Link to="/policies/returns" className="hover:text-[#B8C7DC] transition-colors">
                  Returns &amp; Exchanges
                </Link>
              </li>

              <li>
                <Link to="/policies/privacy" className="hover:text-[#B8C7DC] transition-colors">
                  Privacy &amp; Terms
                </Link>
              </li>

            </ul>
          </div>

          {/* Mahek Contact */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] text-[#B8C7DC] mb-5">
              Connect With Us
            </h3>

            <div className="space-y-5 text-sm text-[#E1E7F0]/85">

              {/* Instagram */}
              <a
                href={instagramLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 group hover:text-white transition-colors"
              >
                <Instagram
                  size={19}
                  className="text-[#B8C7DC] shrink-0 group-hover:text-white"
                />

                <span>
                  <span className="block text-xs text-[#B8C7DC] mb-1">
                    Instagram
                  </span>
                  @mahekjewellery
                </span>

                <ExternalLink size={13} className="ml-auto opacity-60" />
              </a>

              {/* WhatsApp */}
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 group hover:text-white transition-colors"
              >
                <MessageCircle
                  size={19}
                  className="text-[#B8C7DC] shrink-0 group-hover:text-[#25D366]"
                />

                <span>
                  <span className="block text-xs text-[#B8C7DC] mb-1">
                    WhatsApp
                  </span>
                  +91 96649 91007
                </span>

                <ExternalLink size={13} className="ml-auto opacity-60" />
              </a>

              {/* Phone */}
              <a
                href={`tel:${brandPhone}`}
                className="flex items-center gap-3 group hover:text-white transition-colors"
              >
                <Phone
                  size={19}
                  className="text-[#B8C7DC] shrink-0 group-hover:text-white"
                />

                <span>
                  <span className="block text-xs text-[#B8C7DC] mb-1">
                    Call Us
                  </span>
                  +91 96649 91007
                </span>
              </a>

              {/* Location */}
              <div className="flex items-start gap-3">
                <MapPin
                  size={19}
                  className="text-[#B8C7DC] shrink-0 mt-0.5"
                />

                <span>
                  <span className="block text-xs text-[#B8C7DC] mb-1">
                    Location
                  </span>
                  Surat, Gujarat, India
                </span>
              </div>

            </div>
          </div>

        </div>

        {/* Umanz Technology Agency Credit */}
        <div className="border-t border-[#B8C7DC]/20 py-8 sm:py-10">

          <div className="w-full flex flex-wrap items-center justify-center gap-x-10 lg:gap-x-14 gap-y-7 text-center">

            {/* Agency Name */}
            <div className="flex flex-col items-center gap-2">
              <p className="text-xs uppercase tracking-[0.15em] text-[#B8C7DC]">
                Website Designed &amp; Developed By
              </p>

              <a
                href="https://umanztechnology.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 group"
              >
                <span className="font-serif text-xl text-white group-hover:text-[#B8C7DC] transition-colors">
                  Umanz Technology
                </span>

                <ExternalLink
                  size={15}
                  className="text-[#B8C7DC]"
                />
              </a>
            </div>

            {/* Location */}
            <div className="flex flex-col items-center gap-2">
              <MapPin size={19} className="text-[#B8C7DC]" />

              <span className="text-sm text-[#B8C7DC]">
                Lucknow, Uttar Pradesh, India
              </span>
            </div>

            {/* Phone */}
            <a
              href="tel:+916391157751"
              className="flex flex-col items-center gap-2 text-sm text-white hover:text-[#B8C7DC] transition-colors"
            >
              <Phone size={19} className="text-[#B8C7DC]" />
              +91 6391157751
            </a>

            {/* Email */}
            <a
              href="mailto:umanztechnology@gmail.com"
              className="flex flex-col items-center gap-2 text-sm text-white hover:text-[#B8C7DC] transition-colors"
            >
              <MessageCircle size={19} className="text-[#B8C7DC]" />
              <span className="break-all">
                umanztechnology@gmail.com
              </span>
            </a>

            {/* Social Links */}
            <div className="flex items-center justify-center gap-5">

              <a
                href="https://www.instagram.com/umanztechnology/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Umanz Technology Instagram"
                className="text-[#B8C7DC] hover:text-white transition-colors"
              >
                <Instagram size={22} />
              </a>

              <a
                href="https://www.linkedin.com/company/umanz-technology"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Umanz Technology LinkedIn"
                className="text-[#B8C7DC] hover:text-white transition-colors"
              >
                <Linkedin size={22} />
              </a>

            </div>

          </div>
        </div>

        {/* Copyright & Admin */}
        <div className="border-t border-[#E1E7F0]/15 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E1E7F0]/65 text-center sm:text-left">

          <p>
            &copy; {new Date().getFullYear()} Mahek Jewellery. All rights reserved.
          </p>

          <Link
            to="/admin/login"
            className="hover:text-[#B8C7DC] transition-colors py-1"
          >
            Atelier Admin
          </Link>

        </div>

      </div>
    </footer>
  );
}
