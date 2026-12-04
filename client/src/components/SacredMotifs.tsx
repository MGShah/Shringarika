import React, { useState } from 'react';

export const MorpankhIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path
      d="M10 42C16 32 22 23 30 14"
      stroke="#C49A50"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M27 11C33 8 39 10 38 17C37 24 30 28 24 25C19 22 20 14 27 11Z"
      fill="#176B68"
      stroke="#C49A50"
      strokeWidth="1.5"
    />
    <ellipse cx="30" cy="17" rx="5" ry="6" transform="rotate(20 30 17)" fill="#C49A50" />
    <ellipse cx="30" cy="17" rx="2.7" ry="3.5" transform="rotate(20 30 17)" fill="#702B38" />
    <circle cx="30.5" cy="16.5" r="1.1" fill="#F7F0E4" />
  </svg>
);

export const BansuriAccent: React.FC<{ className?: string }> = ({ className = 'w-28 h-4' }) => (
  <svg viewBox="0 0 140 20" fill="none" className={className} aria-hidden="true">
    <rect x="6" y="7" width="120" height="6" rx="3" fill="#C49A50" />
    <circle cx="28" cy="10" r="1.3" fill="#702B38" />
    <circle cx="48" cy="10" r="1.3" fill="#702B38" />
    <circle cx="62" cy="10" r="1.3" fill="#702B38" />
    <circle cx="76" cy="10" r="1.3" fill="#702B38" />
    <circle cx="90" cy="10" r="1.3" fill="#702B38" />
    <circle cx="104" cy="10" r="1.3" fill="#702B38" />
    <path d="M126 10 Q133 12 135 17" stroke="#DFC07D" strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="135" cy="17.5" r="2" fill="#176B68" />
  </svg>
);

export const LotusDivider: React.FC<{ title?: string; subtitle?: string; eyebrow?: string }> = ({
  title,
  subtitle,
  eyebrow,
}) => (
  <div className="flex flex-col items-center text-center mb-10 sm:mb-12">
    <div className="flex items-center gap-3 mb-2.5">
      <span className="h-[1px] w-12 sm:w-24 bg-gradient-to-r from-transparent to-[#C49A50]" />
      <svg viewBox="0 0 36 22" className="w-8 h-5 text-[#C49A50]" fill="currentColor" aria-hidden="true">
        <path d="M18 1C15 7 15 13 18 19C21 13 21 7 18 1Z" />
        <path d="M18 19C12 16 9 10 11 4C15 8 17 13 18 19Z" opacity="0.75" />
        <path d="M18 19C24 16 27 10 25 4C21 8 19 13 18 19Z" opacity="0.75" />
        <path d="M18 20C10 19 4 14 3 8C9 11 14 15 18 20Z" opacity="0.45" />
        <path d="M18 20C26 19 32 14 33 8C27 11 22 15 18 20Z" opacity="0.45" />
      </svg>
      <span className="h-[1px] w-12 sm:w-24 bg-gradient-to-l from-transparent to-[#C49A50]" />
    </div>
    {eyebrow && (
      <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#176B68] mb-1">
        {eyebrow}
      </span>
    )}
    {title && (
      <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-[#702B38] tracking-tight">
        {title}
      </h2>
    )}
    {subtitle && (
      <p className="mt-2.5 text-sm sm:text-base text-[#735847] max-w-2xl leading-relaxed">{subtitle}</p>
    )}
  </div>
);

export const SacredImage: React.FC<
  React.ImgHTMLAttributes<HTMLImageElement> & { fallbackSrc?: string }
> = ({ src, fallbackSrc = '/images/poshak-royal-maroon.jpg', alt = '', ...props }) => {
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);

  React.useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <img
      {...props}
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== fallbackSrc) setImgSrc(fallbackSrc);
      }}
    />
  );
};

export const ProductCardSkeleton: React.FC = () => (
  <div className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/25 overflow-hidden animate-pulse">
    <div className="aspect-square bg-[#EDE2CF]" />
    <div className="p-4 space-y-3">
      <div className="h-3 w-24 bg-[#EDE2CF] rounded" />
      <div className="h-5 w-3/4 bg-[#EDE2CF] rounded" />
      <div className="h-4 w-1/2 bg-[#EDE2CF] rounded" />
      <div className="h-9 w-full bg-[#EDE2CF] rounded-xl" />
    </div>
  </div>
);
