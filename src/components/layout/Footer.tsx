
import { Link } from 'react-router-dom';
import { BRAND_LOGO_URL } from '../../config/site';

export function Footer() {
  return (
    <footer className="bg-[#1A3763] text-[#F7F9FC] border-t border-[#B8C7DC]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-12">

          {/* Brand Column */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3.5 mb-4 sm:mb-5">
              <img
                src={BRAND_LOGO_URL}
                alt="Mahek Jewellery Logo"
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0"
              />
              <span className="flex flex-col leading-none">
                <span className="font-serif text-2xl sm:text-3xl tracking-[0.14em] text-[#F7F9FC]">
                  MAHEK
                </span>
                <span className="text-[9px] uppercase tracking-[0.34em] text-[#B8C7DC] mt-0.5">
                  JEWELLERY
                </span>
              </span>
            </Link>
            <p className="text-sm text-[#E1E7F0]/80 leading-relaxed max-w-xs">
              Luxury imitation jewellery crafted for both party wear and everyday elegance,
              delivering across India from Surat, Gujarat.
            </p>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] text-[#B8C7DC] mb-3 sm:mb-4">
              Collections
            </h3>
            <ul className="space-y-2 text-sm text-[#E1E7F0]/85">
              <li>
                <Link to="/shop" className="inline-block py-0.5 hover:text-[#B8C7DC] transition-colors">
                  All Jewellery
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Earrings" className="inline-block py-0.5 hover:text-[#B8C7DC] transition-colors">
                  Earrings
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Necklaces" className="inline-block py-0.5 hover:text-[#B8C7DC] transition-colors">
                  Necklaces
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Rings" className="inline-block py-0.5 hover:text-[#B8C7DC] transition-colors">
                  Rings
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Bracelets" className="inline-block py-0.5 hover:text-[#B8C7DC] transition-colors">
                  Bracelets
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=Jewellery%20Sets"
                  className="inline-block py-0.5 hover:text-[#B8C7DC] transition-colors"
                >
                  Jewellery Sets
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care & Policies */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] text-[#B8C7DC] mb-3 sm:mb-4">
              Client Care
            </h3>
            <ul className="space-y-2 text-sm text-[#E1E7F0]/85">
              <li>
                <Link to="/about" className="inline-block py-0.5 hover:text-[#B8C7DC] transition-colors">
                  Our Story &amp; Craft
                </Link>
              </li>
              <li>
                <Link to="/contact" className="inline-block py-0.5 hover:text-[#B8C7DC] transition-colors">
                  Contact &amp; WhatsApp
                </Link>
              </li>
              <li>
                <Link to="/policies/shipping" className="inline-block py-0.5 hover:text-[#B8C7DC] transition-colors">
                  Pan India Shipping &amp; Care
                </Link>
              </li>
              <li>
                <Link to="/policies/returns" className="inline-block py-0.5 hover:text-[#B8C7DC] transition-colors">
                  Returns &amp; Exchanges
                </Link>
              </li>
              <li>
                <Link to="/policies/privacy" className="inline-block py-0.5 hover:text-[#B8C7DC] transition-colors">
                  Privacy &amp; Terms
                </Link>
              </li>
            </ul>
          </div>

          {/* Agency Contact & Social */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] text-[#B8C7DC] mb-3 sm:mb-4">
              Website Credits &amp; Support
            </h3>

            <div className="space-y-2.5 text-sm text-[#E1E7F0]/85">
              <p className="font-serif text-lg text-[#F7F9FC]">
                Umanz Technology
              </p>

              <p>Website Design &amp; Development</p>

              <p className="text-xs text-[#B8C7DC]">
                Lucknow, Uttar Pradesh, India
              </p>

              <p>
                <a
                  href="tel:+916391157751"
                  className="hover:text-[#B8C7DC] transition-colors tabular-nums"
                >
                  Phone: +91 6391157751
                </a>
              </p>

              <p>
                <a
                  href="mailto:umanztechnology@gmail.com"
                  className="hover:text-[#B8C7DC] transition-colors break-all"
                >
                  umanztechnology@gmail.com
                </a>
              </p>

              <p>
                <a
                  href="https://umanztechnology.in"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#B8C7DC] hover:text-[#F7F9FC] transition-colors"
                >
                  www.umanztechnology.in
                </a>
              </p>

              {/* Social Links */}
              <div className="flex items-center gap-5 pt-2 text-xs uppercase tracking-wider">
                <a
                  href="https://www.instagram.com/umanztechnology/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#B8C7DC] hover:text-[#F7F9FC] transition-colors py-1"
                >
                  Instagram
                </a>

                <a
                  href="https://www.linkedin.com/company/umanz-technology?trk=blended-typeahead"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#B8C7DC] hover:text-[#F7F9FC] transition-colors py-1"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright & Admin */}
        <div className="mt-10 sm:mt-14 pt-6 border-t border-[#E1E7F0]/15 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-[#E1E7F0]/65 text-center sm:text-left">
          <p>
            &copy; {new Date().getFullYear()} Mahek Jewellery. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            <Link
              to="/admin/login"
              className="hover:text-[#B8C7DC] transition-colors py-1"
            >
              Atelier Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
