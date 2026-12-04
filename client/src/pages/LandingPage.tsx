import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Pause, Play, Sparkles } from 'lucide-react';
import { MorpankhIcon, SacredImage } from '../components/SacredMotifs';

const DARSHAN_DURATION_MS = 1150;
const FLASH_DURATION_MS = 350;

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [paused, setPaused] = useState(false);
  const [flashing, setFlashing] = useState(false);

  // Trigger golden flash and route to /home
  const triggerEnterHome = React.useCallback(() => {
    if (flashing) return;
    setFlashing(true);
    window.setTimeout(() => {
      navigate('/home');
    }, FLASH_DURATION_MS);
  }, [flashing, navigate]);

  // Auto golden flash -> /home after 1.15s (+ 0.35s flash = 1.5s)
  useEffect(() => {
    if (paused || flashing) return;
    const timer = window.setTimeout(() => {
      triggerEnterHome();
    }, DARSHAN_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [paused, flashing, triggerEnterHome]);

  // Fullscreen golden sparkles & lotus petals animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 42 }).map((_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: i % 3 === 0 ? 3 + Math.random() * 3.5 : 1.5 + Math.random() * 2.5,
      vy: i % 3 === 0 ? 0.4 + Math.random() * 0.5 : -(0.3 + Math.random() * 0.45),
      sway: Math.random() * Math.PI * 2,
      kind: i % 3 === 0 ? ('petal' as const) : ('spark' as const),
      color: i % 2 === 0 ? 'rgba(244, 154, 179, 0.8)' : 'rgba(255, 224, 145, 0.9)',
    }));

    let t = 0;
    let rafId = 0;

    const render = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (!paused) t += 0.02;

      for (const p of particles) {
        if (!paused) {
          p.y += p.vy;
          p.x += Math.sin(t * 1.4 + p.sway) * 0.4;
          if (p.kind === 'spark' && p.y < -12) {
            p.y = h + 12;
            p.x = Math.random() * w;
          } else if (p.kind === 'petal' && p.y > h + 12) {
            p.y = -12;
            p.x = Math.random() * w;
          }
        }

        if (p.kind === 'spark') {
          const alpha = 0.45 + 0.45 * Math.sin(t * 3 + p.sway);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 236, 175, ${alpha})`;
          ctx.fill();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(t + p.sway);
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
  }, [paused]);

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#241214] text-[#F7F0E4] select-none z-50">
      {/* Layer 1: Full-bleed Ambient Blurred Temple Backdrop */}
      <img
        src="/images/landing-krishna.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-55"
      />

      {/* Warm Vrindavan Golden-Maroon Vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#2B1418]/65 via-transparent to-[#241013]/95"
      />

      {/* Layer 2: Crisp Full-Height Uncropped Krishna Ji Centerpiece */}
      <div className="absolute inset-0 flex items-center justify-center p-0 sm:p-4">
        <div
          className={`relative h-full max-h-screen aspect-square max-w-full flex items-center justify-center transition-transform duration-[3800ms] ease-out ${
            !paused ? 'scale-[1.04]' : 'scale-100'
          }`}
        >
          <SacredImage
            src="/images/landing-krishna.jpg"
            alt="Bal Krishna welcoming visitors to Shringarika"
            className="w-full h-full object-contain sm:object-cover sm:rounded-3xl shadow-2xl"
            style={{
              maskImage: 'radial-gradient(ellipse at center, black 64%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse at center, black 64%, transparent 100%)',
            }}
          />
        </div>
      </div>

      {/* Layer 3: Fullscreen Floating Golden Sparkles & Petals */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Top Brand Bar */}
      <div className="relative z-10 flex items-center justify-between px-5 sm:px-10 pt-5">
        <div className="flex items-center gap-2.5 bg-[#241013]/60 backdrop-blur-md px-4 py-2 rounded-full border border-[#DFC07D]/45">
          <MorpankhIcon className="w-7 h-7" />
          <div className="leading-none">
            <span className="font-display text-lg sm:text-xl font-bold tracking-wider text-[#DFC07D]">
              SHRINGARIKA
            </span>
            <span className="block text-[10px] font-devanagari tracking-widest text-[#F7F0E4]/85">
              श्रृंगारिका • वृंदावन
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume auto transition' : 'Pause on darshan'}
            className="p-2.5 rounded-full bg-[#241013]/65 backdrop-blur-md border border-[#DFC07D]/45 text-[#DFC07D] hover:bg-[#702B38] transition"
            title={paused ? 'Resume' : 'Pause on Darshan'}
          >
            {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={triggerEnterHome}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C49A50] text-[#493326] text-xs sm:text-sm font-bold hover:bg-[#DFC07D] transition shadow-gold"
          >
            Enter Store <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Sacred Welcome Overlay + Flash Progress */}
      <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#1E0C0F] via-[#1E0C0F]/80 to-transparent px-6 pb-8 pt-16 text-center">
        <div className="max-w-2xl mx-auto space-y-2.5 animate-fade-up">
          <p className="font-devanagari text-xl sm:text-2xl font-bold text-[#DFC07D] inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> जय श्री कृष्ण! • आपका स्वागत है! <Sparkles className="w-4 h-4" />
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FCF8F1] tracking-tight">
            Welcome to Shringarika
          </h1>
          <p className="font-devanagari text-sm sm:text-base text-[#DFC07D]/90">
            हर श्रृंगार में भक्ति, हर रूप में प्रेम।
          </p>
        </div>
      </div>

      {/* Luminous Golden-Ivory Flash Overlay */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 transition-opacity duration-300 ease-in ${
          flashing ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(circle at center, #FFFFFF 0%, #FFF6DC 45%, #DFC07D 85%, #C49A50 100%)',
        }}
      />
    </div>
  );
};
