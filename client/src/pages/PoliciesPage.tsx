import React from 'react';
import { LotusDivider } from '../components/SacredMotifs';

export const PoliciesPage: React.FC = () => (
  <div className="min-h-screen bg-[#F7F0E4] py-12">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
      <LotusDivider
        title="Shringarika Seva Policies"
        subtitle="Transparent standards crafted with respect for your Thakur Ji and our Vrindavan artisans."
      />

      <section id="shipping" className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/35 p-6 sm:p-8 space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#702B38]">Shipping &amp; Sattvic Packaging</h2>
        <p className="text-sm text-[#493326]/90 leading-relaxed">
          All ready-to-ship poshaks and ornaments are packed in clean, untouched devotional boxes and dispatched within 24–48 hours from Vrindavan, Mathura, or Nathdwara. Orders above ₹1,499 qualify for complimentary shipping across India. Bespoke “Design Your Own” creations take 4–7 days of artisan tailoring.
        </p>
      </section>

      <section id="returns" className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/35 p-6 sm:p-8 space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#702B38]">Sizing, Exchanges &amp; Refunds</h2>
        <p className="text-sm text-[#493326]/90 leading-relaxed">
          Because poshaks and mukuts are sacred deity attire, we accept unused, unworn exchanges within 7 days of delivery for sizing adjustments. If any item arrives damaged, devotees can open a refund request directly from their Buyer Dashboard for swift Admin review.
        </p>
      </section>

      <section id="privacy" className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/35 p-6 sm:p-8 space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#702B38]">Privacy &amp; Payment Security</h2>
        <p className="text-sm text-[#493326]/90 leading-relaxed">
          Passwords are encrypted with bcrypt, sessions are guarded by JWT authentication, and online payments are verified server-side via Razorpay HMAC cryptographic signatures. We never sell or share devotee information.
        </p>
      </section>
    </div>
  </div>
);

