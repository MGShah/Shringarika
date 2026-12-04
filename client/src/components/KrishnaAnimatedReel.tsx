import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Sparkles } from 'lucide-react';
import { SacredImage } from './SacredMotifs';

interface Petal {
  x: number;
  y: number;
  r: number;
  speed: number;
  sway: number;
  kind: 'petal' | 'spark';
  color: string;
}

export const KrishnaAnimatedReel: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const playingRef = useRef(true);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: Petal[] = Array.from({ length: 26 }).map((_, i) => {
      const isSpark = i % 2 === 0;
      return {
        x: Math.random() * 540,
        y: Math.random() * 540,
        r: isSpark ? 1.4 + Math.random() * 2.2 : 3 + Math.random() * 3,
        speed: isSpark ? -(0.22 + Math.random() * 0.35) : 0.32 + Math.random() * 0.42,
        sway: Math.random() * Math.PI * 2,
        kind: isSpark ? 'spark' : 'petal',
        color: i % 3 === 0 ? 'rgba(244, 154, 179, 0.78)' : 'rgba(255, 224, 145, 0.85)',
      };
    });

    let t = 0;
    let rafId = 0;

    const render = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (playingRef.current) {
        t += 0.018;
      }

      // Soft warm golden sunlight glow near temple dome (top-right)
      const sunAlpha = 0.14 + Math.sin(t * 1.2) * 0.06;
      const sunGrad = ctx.createRadialGradient(w * 0.82, h * 0.18, 10, w * 0.82, h * 0.18, w * 0.48);
      sunGrad.addColorStop(0, `rgba(255, 232, 165, ${sunAlpha})`);
      sunGrad.addColorStop(1, 'rgba(255, 232, 165, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, h);

      for (const p of particles) {
        if (playingRef.current) {
          p.y += p.speed;
          p.x += Math.sin(t * 1.5 + p.sway) * 0.35;
          if (p.kind === 'spark' && p.y < -10) {
            p.y = h + 10;
            p.x = Math.random() * w;
          } else if (p.kind === 'petal' && p.y > h + 10) {
            p.y = -10;
            p.x = Math.random() * w;
          }
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
        }

        if (p.kind === 'spark') {
          const twinkle = 0.45 + 0.45 * Math.sin(t * 2.8 + p.sway);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 236, 175, ${twinkle})`;
          ctx.fill();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(t * 0.9 + p.sway);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.35, p.r * 0.72, 0, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="rounded-[2.2rem] p-3 bg-gradient-to-br from-[#C49A50]/75 via-[#FCF8F1] to-[#702B38]/45 temple-arch-frame animate-gentle-glow">
      <div className="relative rounded-[1.6rem] overflow-hidden border border-[#C49A50]/60 aspect-square bg-[#F7F0E4]">
        {/* User's Adorable Krishna Ji Image with Gentle Breathing Zoom */}
        <SacredImage
          src="/images/landing-krishna.jpg"
          alt="Bal Krishna welcoming visitors to Shringarika"
          className={`w-full h-full object-cover object-center transition-transform duration-[6000ms] ease-in-out ${
            playing ? 'scale-[1.03]' : 'scale-100'
          }`}
        />

        {/* Soft Golden Sparkles & Lotus Petals Overlay */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Top Control Pill */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#493326]/75 backdrop-blur-md border border-[#DFC07D]/50 text-[11px] font-semibold text-[#F7F0E4]">
            <Sparkles className="w-3 h-3 text-[#DFC07D]" />
            जय श्री कृष्ण • वृंदावन
          </span>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause ambient animation' : 'Play ambient animation'}
            className="w-8 h-8 rounded-full bg-[#493326]/75 backdrop-blur-md border border-[#DFC07D]/50 text-[#F7F0E4] flex items-center justify-center hover:bg-[#702B38] transition"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
        </div>

        {/* Bottom Subtle Caption */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#362218]/90 via-[#362218]/45 to-transparent p-4 text-[#F7F0E4]">
          <p className="font-devanagari text-sm text-[#DFC07D] font-semibold">
            हर श्रृंगार में भक्ति, हर रूप में प्रेम।
          </p>
          <p className="text-xs text-[#F7F0E4]/90">
            Welcome to Shringarika — Sacred Vrindavan Marketplace
          </p>
        </div>
      </div>
    </div>
  );
};
