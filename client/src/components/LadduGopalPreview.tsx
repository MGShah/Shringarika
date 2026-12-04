import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Flame, Sun, Moon, Sparkles } from 'lucide-react';
import { SacredImage } from './SacredMotifs';

export type SideViewId = 'front' | 'left' | 'right' | 'back';
export type SevaLighting = 'morning' | 'sandhya' | 'moonlight';

interface LadduGopalPreviewProps {
  krishnaType: string;
  idolMaterial: string;
  idolSize: string;
  customHeightInches?: number;
  fabric: string;
  primaryColor: string;
  secondaryColor: string;
  ornamentColor: string;
  ornamentGemColor: string;
  pattern: string;
  embroidery: string;
  poshakStyle: string;
  jewelleryOptions: string[];
  bansuriStyle: string;
  pichwaiBackground: string;
  sideView: SideViewId;
}

function getSizeMetrics(idolSize: string, customHeight?: number): { inches: number; scale: number } {
  if (idolSize === 'Custom Measurements') {
    const h = Math.max(2, Math.min(36, customHeight || 5));
    const scale = Math.max(0.48, Math.min(1.16, 0.44 + (h / 24) * 0.7));
    return { inches: h, scale };
  }

  const standingMatch = idolSize.match(/Standing\s+(\d+)/i);
  if (standingMatch) {
    const h = parseInt(standingMatch[1], 10);
    const scale = Math.max(0.54, Math.min(1.16, 0.48 + (h / 36) * 0.66));
    return { inches: h, scale };
  }

  const sizeMap: Record<number, number> = {
    0: 2.0,
    1: 2.5,
    2: 3.0,
    3: 3.8,
    4: 4.5,
    5: 5.5,
    6: 6.5,
    7: 7.5,
    8: 8.5,
    9: 9.5,
    10: 10.5,
    11: 11.5,
    12: 12.5,
    14: 14.0,
    16: 16.0,
    18: 18.0,
    21: 21.0,
    24: 24.0,
  };
  const numMatch = idolSize.match(/Size\s+(\d+)/i);
  const sizeNum = numMatch ? parseInt(numMatch[1], 10) : 4;
  const inches = sizeMap[sizeNum] ?? 4.5;
  const scale = Math.max(0.48, Math.min(1.16, 0.45 + (inches / 24) * 0.7));
  return { inches, scale };
}

function getRealIdolFilter(material: string, lighting: SevaLighting): string {
  const lightSuffix =
    lighting === 'sandhya'
      ? ' saturate(1.12) sepia(0.12)'
      : lighting === 'moonlight'
      ? ' hue-rotate(-6deg) brightness(1.04)'
      : '';

  if (material.includes('Shyam')) {
    return `brightness(0.58) contrast(1.38) sepia(0.22)${lightSuffix}`;
  }
  if (material.includes('White Marble')) {
    return `grayscale(0.92) brightness(1.24) contrast(0.95)${lightSuffix}`;
  }
  if (material.includes('Silver')) {
    return `grayscale(1) brightness(1.08) contrast(1.15)${lightSuffix}`;
  }
  return lightSuffix.trim() || 'none';
}

export const LadduGopalPreview: React.FC<LadduGopalPreviewProps> = ({
  krishnaType,
  idolMaterial,
  idolSize,
  customHeightInches,
  fabric,
  primaryColor,
  secondaryColor,
  ornamentColor,
  ornamentGemColor,
  pattern,
  embroidery,
  poshakStyle,
  jewelleryOptions,
  bansuriStyle,
  pichwaiBackground,
  sideView,
}) => {
  const [dressed, setDressed] = useState(true);
  const [lighting, setLighting] = useState<SevaLighting>('morning');
  const [aartiActive, setAartiActive] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { inches, scale } = getSizeMetrics(idolSize, customHeightInches);
  const idolFilter = getRealIdolFilter(idolMaterial, lighting);

  const hasMukut = jewelleryOptions.includes('Kundan Mukut');
  const hasMorpankh = jewelleryOptions.includes('Natural Morpankh');
  const hasKundal = jewelleryOptions.includes('Makar Kundal Earrings');
  const hasHaar = jewelleryOptions.includes('Satlada Haar');
  const hasKadaPayal = jewelleryOptions.includes('Golden Kada & Payal');
  const hasTulsiMala = jewelleryOptions.includes('Tulsi & Vaijayanti Mala');
  const hasBansuri = bansuriStyle !== 'None';
  const hasPichwai = pichwaiBackground !== 'None';

  const isStandingType =
    krishnaType.includes('Banke Bihari') ||
    krishnaType.includes('Radha Krishna') ||
    krishnaType.includes('Shrinathji');

  const isVelvet = fabric.toLowerCase().includes('velvet') || fabric.toLowerCase().includes('winter');
  const isSilk = fabric.toLowerCase().includes('silk') || fabric.toLowerCase().includes('organza');

  const bansuriColor = bansuriStyle.includes('Silver')
    ? '#E2E8F0'
    : bansuriStyle.includes('Meenakari')
    ? '#176B68'
    : ornamentColor;

  const stageBackground = hasPichwai
    ? pichwaiBackground.includes('Sharad')
      ? 'radial-gradient(circle at 50% 35%, #234F6D 0%, #142C42 75%, #0D1C2B 100%)'
      : pichwaiBackground.includes('Kadamba')
      ? 'radial-gradient(circle at 50% 35%, #1D6E5E 0%, #10423B 75%, #0A2925 100%)'
      : 'radial-gradient(circle at 50% 35%, #176B68 0%, #58202B 78%, #3B141C 100%)'
    : lighting === 'sandhya'
    ? 'radial-gradient(circle at 50% 38%, #4F2329 0%, #34161A 65%, #1D0B0E 100%)'
    : lighting === 'moonlight'
    ? 'radial-gradient(circle at 50% 34%, #25405C 0%, #16293D 68%, #0C1826 100%)'
    : 'radial-gradient(circle at 50% 35%, #FCF8F1 0%, #EFE2CD 70%, #DFCBB0 100%)';

  const sideTransform =
    sideView === 'left'
      ? 'perspective(900px) rotateY(22deg)'
      : sideView === 'right'
      ? 'perspective(900px) rotateY(-22deg)'
      : 'none';

  const gheraPath =
    poshakStyle === 'Layered Peacock Trail'
      ? 'M68 176 C30 202 14 244 26 268 C66 286 148 286 184 266 C192 242 174 200 140 176 Z'
      : poshakStyle === 'Angarkha & Dhoti Set'
      ? 'M68 174 C44 198 38 242 52 260 C80 272 132 272 160 258 C172 240 162 198 140 174 Z'
      : poshakStyle === 'Maharaja Darbar Set'
      ? 'M66 176 C22 204 8 250 22 274 C66 292 150 292 186 272 C194 246 176 202 142 176 Z'
      : 'M68 176 C36 200 24 240 36 262 C72 278 142 278 174 260 C184 238 168 198 140 176 Z';

  // Interactive Aarti Diya Orbit & Pushpa Vrishti (Flower Petal Shower)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!aartiActive) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const petals = Array.from({ length: 24 }).map((_, i) => ({
      x: Math.random() * 400,
      y: -Math.random() * 350,
      r: 3.5 + Math.random() * 3,
      vy: 1.1 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      color: i % 2 === 0 ? 'rgba(235, 165, 52, 0.9)' : 'rgba(232, 110, 142, 0.9)',
    }));

    let angle = -Math.PI / 2;
    let t = 0;
    let rafId = 0;

    const render = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      t += 0.04;
      angle += 0.032;

      // Pushpa Vrishti falling petals
      for (const p of petals) {
        p.y += p.vy;
        p.x += Math.sin(t + p.phase) * 0.7;
        if (p.y > h + 15) {
          p.y = -15;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(t + p.phase);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.35, p.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Circling Sacred Aarti Diya Flame
      const cx = w / 2 + Math.cos(angle) * (w * 0.30);
      const cy = h * 0.48 + Math.sin(angle) * (h * 0.28);

      const flicker = 1 + Math.sin(t * 4) * 0.14;
      const glow = ctx.createRadialGradient(cx, cy - 8, 2, cx, cy - 8, 38 * flicker);
      glow.addColorStop(0, 'rgba(255, 224, 120, 0.85)');
      glow.addColorStop(0.5, 'rgba(255, 172, 62, 0.35)');
      glow.addColorStop(1, 'rgba(255, 172, 62, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy - 8, 38 * flicker, 0, Math.PI * 2);
      ctx.fill();

      // Brass Thali Disc
      ctx.fillStyle = '#C49A50';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flame
      ctx.fillStyle = '#FFF2A6';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 18 * flicker);
      ctx.quadraticCurveTo(cx + 6, cy - 6, cx, cy + 1);
      ctx.quadraticCurveTo(cx - 6, cy - 6, cx, cy - 18 * flicker);
      ctx.fill();

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [aartiActive]);

  return (
    <div className="space-y-3">
      {/* Main Interactive Try-On Stage */}
      <div
        className="relative rounded-2xl overflow-hidden temple-arch-frame h-[400px] sm:h-[430px] flex items-center justify-center transition-all duration-500 select-none"
        style={{ background: stageBackground }}
      >
        {/* Pichwai Backdrop Halo */}
        {hasPichwai && (
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-32 bg-cover bg-center pointer-events-none"
            style={{ backgroundImage: "url('/images/pichwai-singhasan.jpg')" }}
          />
        )}

        {/* Left Inch Scale Ruler */}
        <div className="absolute left-3 top-4 bottom-12 w-12 flex flex-col justify-between items-start pointer-events-none z-20">
          <span className="px-2 py-0.5 rounded bg-[#493326]/90 text-[#DFC07D] text-[10px] font-bold shadow">
            {inches}″
          </span>
          <div className="flex-1 my-1.5 ml-2 border-l-2 border-dashed border-[#C49A50]/85 relative w-4">
            <span className="absolute top-0 -left-1 w-2 h-[2px] bg-[#C49A50]" />
            <span className="absolute top-1/2 -left-1 w-1.5 h-[2px] bg-[#C49A50]" />
            <span className="absolute bottom-0 -left-1 w-2 h-[2px] bg-[#C49A50]" />
          </div>
          <span className="text-[9px] font-semibold text-[#493326] bg-[#FCF8F1]/90 px-1.5 py-0.5 rounded shadow-sm">
            {Math.round(scale * 100)}%
          </span>
        </div>

        {/* Top-Right Studio Action Controls: Lighting + Bare/Dressed */}
        <div className="absolute top-3 right-3 z-20 flex flex-wrap items-center justify-end gap-1.5">
          {/* Seva Time Lighting Switcher */}
          <div className="inline-flex rounded-full bg-[#FCF8F1]/92 border border-[#C49A50]/65 p-0.5 shadow">
            <button
              type="button"
              onClick={() => setLighting('morning')}
              title="Morning Darshan Sunlight"
              className={`p-1.5 rounded-full transition ${
                lighting === 'morning' ? 'bg-[#C49A50] text-[#493326]' : 'text-[#735847]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setLighting('sandhya')}
              title="Sandhya Diya Glow"
              className={`p-1.5 rounded-full transition ${
                lighting === 'sandhya' ? 'bg-[#702B38] text-[#DFC07D]' : 'text-[#735847]'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setLighting('moonlight')}
              title="Sharad Purnima Moonlight"
              className={`p-1.5 rounded-full transition ${
                lighting === 'moonlight' ? 'bg-[#176B68] text-[#F7F0E4]' : 'text-[#735847]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setDressed((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FCF8F1]/95 border border-[#C49A50]/65 text-[11px] font-semibold text-[#702B38] shadow hover:bg-[#EDE2CF] transition"
          >
            {dressed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {dressed ? 'Bare Idol' : 'Dress Idol'}
          </button>
        </div>

        {/* Soft Mandir Cushion Shadow */}
        <div
          className="absolute bottom-7 w-48 h-5 rounded-full pointer-events-none transition-all duration-500"
          style={{
            transform: `scale(${Math.max(0.65, scale)})`,
            background: 'radial-gradient(ellipse at center, rgba(64,38,20,0.48) 0%, transparent 72%)',
          }}
        />

        {/* SINGLE COORDINATE-LOCKED REAL IDOL + CLOTHES & ORNAMENTS TRY-ON RIG */}
        <div
          className="relative flex items-center justify-center transition-transform duration-500 ease-out origin-bottom"
          style={{ transform: `scale(${scale})` }}
        >
          {isStandingType ? (
            <div
              className="w-60 h-60 rounded-full overflow-hidden border-4 shadow-2xl transition-transform duration-500"
              style={{ borderColor: secondaryColor, transform: sideTransform }}
            >
              <SacredImage
                src="/images/hero-laddu-gopal.jpg"
                alt={krishnaType}
                className="w-full h-full object-cover"
                style={{ filter: idolFilter }}
              />
            </div>
          ) : (
            <div
              className="relative w-[195px] h-[308px] transition-transform duration-500"
              style={{ transform: sideTransform }}
            >
              <img
                src="/images/brass-laddu-gopal-cutout.png"
                alt="Real Brass Laddu Gopal Ji Idol"
                className="w-full h-full object-contain drop-shadow-[0_12px_18px_rgba(58,34,14,0.42)]"
                style={{ filter: idolFilter }}
              />

              {dressed && (
                <svg
                  viewBox="0 0 195 308"
                  className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                >
                  <defs>
                    <linearGradient id="tryOnClothGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={primaryColor} />
                      <stop offset="55%" stopColor={primaryColor} />
                      <stop offset="100%" stopColor="#1A0E0E" />
                    </linearGradient>

                    <radialGradient id="tryOnSheen" cx="42%" cy="28%" r="65%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isSilk ? '0.34' : isVelvet ? '0.14' : '0.09'} />
                      <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
                    </radialGradient>

                    <pattern id="silkWeave" width="6" height="6" patternUnits="userSpaceOnUse">
                      <path d="M0 3 H6 M3 0 V6" stroke="#FFFFFF" strokeWidth="0.35" strokeOpacity="0.14" />
                    </pattern>

                    <linearGradient id="tryOnMetalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFF9DF" />
                      <stop offset="35%" stopColor={ornamentColor} />
                      <stop offset="75%" stopColor={ornamentColor} />
                      <stop offset="100%" stopColor="#5E4215" />
                    </linearGradient>

                    <radialGradient id="pearlBead" cx="35%" cy="30%" r="70%">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="70%" stopColor="#F5EFE2" />
                      <stop offset="100%" stopColor="#C8B99D" />
                    </radialGradient>

                    <filter id="softDrop" x="-15%" y="-15%" width="130%" height="130%">
                      <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#2B1408" floodOpacity="0.45" />
                    </filter>
                  </defs>

                  {sideView === 'back' && (
                    <g filter="url(#softDrop)">
                      <path
                        d="M72 124 Q104 116 138 124 L144 182 L66 182 Z"
                        fill="url(#tryOnClothGrad)"
                        stroke={secondaryColor}
                        strokeWidth="2"
                      />
                      <path d={gheraPath} fill="url(#tryOnClothGrad)" stroke={secondaryColor} strokeWidth="3.5" />
                      <path d={gheraPath} fill="url(#silkWeave)" />
                      <path d={gheraPath} fill="url(#tryOnSheen)" />
                      <line x1="104" y1="126" x2="104" y2="176" stroke={secondaryColor} strokeWidth="2" strokeDasharray="3 2.5" />
                      <path d="M104 142 L92 156 M104 142 L116 156" stroke={ornamentColor} strokeWidth="2" strokeLinecap="round" />
                    </g>
                  )}

                  {sideView !== 'back' && (
                    <g>
                      {poshakStyle === 'Royal Lehenga & Patka' ? (
                        <path
                          d="M72 122 L106 182 L134 180 L94 120 Z"
                          fill="url(#tryOnClothGrad)"
                          stroke={secondaryColor}
                          strokeWidth="2"
                          filter="url(#softDrop)"
                        />
                      ) : (
                        <path
                          d="M72 124 Q104 144 136 124 L142 180 L66 180 Z"
                          fill="url(#tryOnClothGrad)"
                          fillOpacity="0.92"
                          stroke={secondaryColor}
                          strokeWidth="2"
                          filter="url(#softDrop)"
                        />
                      )}

                      <g filter="url(#softDrop)">
                        <path d={gheraPath} fill="url(#tryOnClothGrad)" />
                        <path d={gheraPath} fill="url(#silkWeave)" />
                        <path d={gheraPath} fill="url(#tryOnSheen)" />

                        <path
                          d="M104 178 L104 274 M90 178 L72 270 M118 178 L138 270 M78 178 L46 260 M130 178 L162 258"
                          stroke="#000000"
                          strokeWidth="1.6"
                          strokeOpacity="0.22"
                        />
                        <path
                          d="M105.5 178 L105.5 274 M91.5 178 L73.5 270 M119.5 178 L139.5 270"
                          stroke={secondaryColor}
                          strokeWidth="0.9"
                          strokeOpacity="0.65"
                        />

                        <path
                          d={gheraPath}
                          fill="none"
                          stroke={secondaryColor}
                          strokeWidth={embroidery.includes('Zardozi') || embroidery.includes('Kundan') ? '4.5' : '3'}
                        />
                        <path
                          d="M36 254 C74 274 136 274 172 254"
                          fill="none"
                          stroke={secondaryColor}
                          strokeWidth="3.5"
                          strokeDasharray="4 3"
                        />

                        {pattern.includes('Peacock') && (
                          <>
                            <circle cx="72" cy="240" r="4.5" fill="#176B68" stroke={secondaryColor} strokeWidth="1.2" />
                            <circle cx="104" cy="246" r="5" fill="#176B68" stroke={secondaryColor} strokeWidth="1.2" />
                            <circle cx="136" cy="240" r="4.5" fill="#176B68" stroke={secondaryColor} strokeWidth="1.2" />
                          </>
                        )}
                        {pattern.includes('Lotus') && (
                          <>
                            <ellipse cx="72" cy="240" rx="5.5" ry="3.2" fill="#F2B5C8" stroke={secondaryColor} strokeWidth="0.9" />
                            <ellipse cx="104" cy="246" rx="6" ry="3.6" fill="#F2B5C8" stroke={secondaryColor} strokeWidth="0.9" />
                            <ellipse cx="136" cy="240" rx="5.5" ry="3.2" fill="#F2B5C8" stroke={secondaryColor} strokeWidth="0.9" />
                          </>
                        )}
                        {pattern.includes('Leheriya') && (
                          <path
                            d="M52 216 Q78 208 104 216 Q130 224 156 216"
                            fill="none"
                            stroke={secondaryColor}
                            strokeWidth="1.8"
                            strokeOpacity="0.7"
                          />
                        )}

                        <path
                          d="M68 176 Q104 184 140 176"
                          fill="none"
                          stroke={secondaryColor}
                          strokeWidth="4"
                          strokeLinecap="round"
                        />
                      </g>
                    </g>
                  )}

                  {hasMorpankh && (
                    <g filter="url(#softDrop)">
                      <path d="M106 18 Q122 -4 138 -12" stroke={ornamentColor} strokeWidth="2" fill="none" />
                      <ellipse cx="138" cy="-4" rx="10" ry="14" transform="rotate(24 138 -4)" fill="#176B68" stroke={ornamentColor} strokeWidth="1.6" />
                      <ellipse cx="138" cy="-4" rx="5.5" ry="7.8" transform="rotate(24 138 -4)" fill={ornamentColor} />
                      <ellipse cx="138" cy="-4" rx="3" ry="4.2" transform="rotate(24 138 -4)" fill="#702B38" />
                    </g>
                  )}

                  {hasMukut && (
                    <g filter="url(#softDrop)">
                      <path
                        d="M69 38 L74 16 L88 26 L102 4 L116 26 L130 16 L136 38 Q103 44 69 38 Z"
                        fill="url(#tryOnMetalGrad)"
                        stroke="#5E4215"
                        strokeWidth="1.1"
                      />
                      <circle cx="102" cy="22" r="3.8" fill={ornamentGemColor} stroke="#FCF8F1" strokeWidth="0.9" />
                      <circle cx="84" cy="29" r="2.4" fill={ornamentGemColor} stroke="#FCF8F1" strokeWidth="0.7" />
                      <circle cx="120" cy="29" r="2.4" fill={ornamentGemColor} stroke="#FCF8F1" strokeWidth="0.7" />
                      {[74, 82, 90, 98, 106, 114, 122, 130].map((px) => (
                        <circle key={px} cx={px} cy="39" r="1.8" fill="url(#pearlBead)" />
                      ))}
                    </g>
                  )}

                  {hasKundal && (
                    <g filter="url(#softDrop)">
                      <circle cx="60" cy="91" r="4.5" fill="url(#tryOnMetalGrad)" stroke={ornamentGemColor} strokeWidth="1.2" />
                      <circle cx="60" cy="98" r="2.2" fill="url(#pearlBead)" />
                      <circle cx="147" cy="91" r="4.5" fill="url(#tryOnMetalGrad)" stroke={ornamentGemColor} strokeWidth="1.2" />
                      <circle cx="147" cy="98" r="2.2" fill="url(#pearlBead)" />
                    </g>
                  )}

                  {hasHaar && (
                    <g filter="url(#softDrop)">
                      <path d="M74 120 Q104 148 134 120" fill="none" stroke="url(#tryOnMetalGrad)" strokeWidth="4" />
                      <path d="M70 124 Q104 162 138 124" fill="none" stroke="url(#pearlBead)" strokeWidth="2.5" strokeDasharray="3 2" />
                      <circle cx="104" cy="144" r="4" fill={ornamentGemColor} stroke={ornamentColor} strokeWidth="1.1" />
                    </g>
                  )}

                  {hasTulsiMala && (
                    <path
                      d="M78 124 Q104 202 130 124"
                      fill="none"
                      stroke="#7A492E"
                      strokeWidth="3.2"
                      strokeDasharray="2.5 2.5"
                      filter="url(#softDrop)"
                    />
                  )}

                  {hasKadaPayal && (
                    <g filter="url(#softDrop)">
                      <ellipse cx="46" cy="176" rx="8.5" ry="3.2" transform="rotate(-14 46 176)" fill="none" stroke="url(#tryOnMetalGrad)" strokeWidth="3" />
                      <ellipse cx="163" cy="256" rx="10" ry="3.5" fill="none" stroke="url(#tryOnMetalGrad)" strokeWidth="3" />
                      <ellipse cx="55" cy="249" rx="8.5" ry="3" fill="none" stroke="url(#tryOnMetalGrad)" strokeWidth="2.8" />
                    </g>
                  )}

                  {hasBansuri && (
                    <g transform="rotate(-9 102 174)" filter="url(#softDrop)">
                      <rect
                        x="30"
                        y="170"
                        width="136"
                        height="6.2"
                        rx="3.1"
                        fill={bansuriColor}
                        stroke={ornamentColor}
                        strokeWidth="1.2"
                      />
                      <circle cx="72" cy="173.1" r="1.1" fill="#3B2314" />
                      <circle cx="86" cy="173.1" r="1.1" fill="#3B2314" />
                      <circle cx="100" cy="173.1" r="1.1" fill="#3B2314" />
                      <circle cx="114" cy="173.1" r="1.1" fill="#3B2314" />
                      <circle cx="163" cy="180" r="2.6" fill="url(#pearlBead)" />
                    </g>
                  )}
                </svg>
              )}
            </div>
          )}
        </div>

        {/* Live Circling Aarti Diya & Pushpa Vrishti Overlay */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
        />

        {/* Bottom-Center Unique Interactive Aarti & Flower Shower Button */}
        <button
          type="button"
          onClick={() => setAartiActive((v) => !v)}
          className={`absolute bottom-3 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold border transition shadow-md ${
            aartiActive
              ? 'bg-[#702B38] text-[#DFC07D] border-[#DFC07D] animate-pulse'
              : 'bg-[#FCF8F1]/95 text-[#702B38] border-[#C49A50] hover:bg-[#EDE2CF]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#C49A50]" />
          {aartiActive ? 'Stop Aarti & Flowers' : 'Perform Aarti & Pushpa Vrishti'}
        </button>
      </div>
    </div>
  );
};
