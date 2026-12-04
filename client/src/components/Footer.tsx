import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck, Sparkles, HeartHandshake } from 'lucide-react';
import { MorpankhIcon } from './SacredMotifs';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#493326] text-[#F7F0E4] border-t-4 border-[#C49A50]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <MorpankhIcon className="w-8 h-8" />
              <div>
                <h3 className="font-display text-2xl font-bold tracking-wider text-[#DFC07D]">
                  SHRINGARIKA
                </h3>
                <p className="text-xs font-devanagari text-[#C49A50]">श्रृंगारिका — हर श्रृंगार में भक्ति</p>
              </div>
            </div>
            <p className="text-sm text-[#F7F0E4]/80 leading-relaxed mb-4">
              A sacred digital Vrindavan marketplace connecting verified Indian artisans with devotees across the world for authentic Laddu Gopal Ji vastra, jewellery, and temple shringar.
            </p>
            <div className="flex flex-col gap-2 text-xs text-[#DFC07D]">
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> 100% Authentic Vrindavan Craft
              </span>
              <span className="flex items-center gap-2">
                <HeartHandshake className="w-4 h-4" /> Empowering 120+ Artisan Families
              </span>
            </div>
          </div>

          {/* Sacred Categories */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[#DFC07D] mb-4">Sacred Categories</h4>
            <ul className="space-y-2 text-sm text-[#F7F0E4]/80">
              <li><Link to="/category/daily-wear-poshak" className="hover:text-[#DFC07D]">Daily Wear Poshak</Link></li>
              <li><Link to="/category/royal-poshak" className="hover:text-[#DFC07D]">Royal Zardozi Poshak</Link></li>
              <li><Link to="/category/designer-poshak" className="hover:text-[#DFC07D]">Designer Peacock Poshak</Link></li>
              <li><Link to="/category/mukut-morpankh" className="hover:text-[#DFC07D]">Mukut &amp; Morpankh</Link></li>
              <li><Link to="/category/bansuri" className="hover:text-[#DFC07D]">Meenakari Bansuri</Link></li>
              <li><Link to="/category/pichwai-pichoi" className="hover:text-[#DFC07D]">Pichwai &amp; Singhasan</Link></li>
              <li><Link to="/category/complete-shringar-sets" className="hover:text-[#DFC07D]">Complete Shringar Sets</Link></li>
            </ul>
          </div>

          {/* Marketplace & Policies */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[#DFC07D] mb-4">Marketplace &amp; Policies</h4>
            <ul className="space-y-2 text-sm text-[#F7F0E4]/80">
              <li><Link to="/design-your-own" className="hover:text-[#DFC07D] flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-[#C49A50]" /> Design Your Own Kanha</Link></li>
              <li><Link to="/festivals" className="hover:text-[#DFC07D]">Festival Collections</Link></li>
              <li><Link to="/become-seller" className="hover:text-[#DFC07D]">Become an Artisan Seller</Link></li>
              <li><Link to="/category/wholesale-collections" className="hover:text-[#DFC07D]">Temple Wholesale Packs</Link></li>
              <li><Link to="/policies#shipping" className="hover:text-[#DFC07D]">Shipping &amp; Seva Packaging Policy</Link></li>
              <li><Link to="/policies#returns" className="hover:text-[#DFC07D]">Returns, Sizing &amp; Refund Policy</Link></li>
              <li><Link to="/policies#privacy" className="hover:text-[#DFC07D]">Privacy &amp; Razorpay Security</Link></li>
            </ul>
          </div>

          {/* Vrindavan Seva Desk */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[#DFC07D] mb-4">Vrindavan Seva Desk</h4>
            <ul className="space-y-3 text-sm text-[#F7F0E4]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C49A50] shrink-0 mt-0.5" />
                <span>Loi Bazaar, Near Banke Bihari Temple, Vrindavan, Mathura, UP 281121</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C49A50] shrink-0" />
                <span>+91 98110 10801 (Mon–Sat, 9 AM – 7 PM)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C49A50] shrink-0" />
                <span>seva@shringarika.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="gold-divider my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F7F0E4]/70">
          <p>© {new Date().getFullYear()} SHRINGARIKA (श्रृंगारिका). All rights reserved. जय श्री राधे!</p>
          <p>Built with devotion for Krishna devotees worldwide.</p>
        </div>
      </div>
    </footer>
  );
};

