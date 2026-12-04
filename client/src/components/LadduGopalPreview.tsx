import React from 'react';
import { TryOnAlignment, TryOnLayer } from '../types';

export interface StudioOverlay {
  url: string;
  layer: TryOnLayer;
  alignment: TryOnAlignment;
  title: string;
}

interface LadduGopalPreviewProps {
  idolSize: string;
  zoom: number;
  productOverlays: StudioOverlay[];
}

const LAYER_ORDER: Record<TryOnLayer, number> = {
  poshak: 1,
  necklace: 2,
  mala: 3,
  earrings: 4,
  ornament: 5,
  mukut: 6,
  morpankh: 7,
  bansuri: 8,
};

export const LadduGopalPreview: React.FC<LadduGopalPreviewProps> = ({
  idolSize,
  zoom,
  productOverlays,
}) => (
  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.4rem] border border-[#C49A50]/60 bg-[#D8C4A5] shadow-inner">
    <div
      className="absolute inset-0 transition-transform duration-300 ease-out"
      style={{ transform: `scale(${zoom})` }}
    >
      <img
        src="/images/hero-laddu-gopal.jpg"
        alt="Laddu Gopal Ji seated in a Vrindavan-inspired golden temple"
        className="absolute inset-0 h-full w-full object-cover object-center"
        draggable={false}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#291316]/30 via-transparent to-[#291316]/10" />
      {productOverlays
        .slice()
        .sort((a, b) => LAYER_ORDER[a.layer] - LAYER_ORDER[b.layer])
        .map(({ url, layer, alignment, title }) => (
          <img
            key={`${title}-${layer}`}
            src={url}
            alt={`${title} virtually applied to Kanha Ji`}
            className="pointer-events-none absolute object-contain"
            style={{
              left: `${alignment.x}%`,
              top: `${alignment.y}%`,
              width: `${alignment.width}%`,
              height: `${alignment.height}%`,
              transform: `rotate(${alignment.rotation}deg)`,
              zIndex: LAYER_ORDER[layer] + 1,
            }}
          />
        ))}
    </div>
    <div className="absolute left-3 top-3 rounded-full border border-white/50 bg-[#FCF8F1]/90 px-3 py-1 text-[10px] font-bold text-[#702B38] shadow-sm backdrop-blur">
      Idol size · {idolSize}
    </div>
    <div className="absolute bottom-3 right-3 rounded-full border border-white/40 bg-[#291316]/65 px-3 py-1 text-[10px] font-medium text-white backdrop-blur">
      {productOverlays.length
        ? `${productOverlays.length} approved layer${productOverlays.length === 1 ? '' : 's'} applied`
        : 'Reference preview'}
    </div>
  </div>
);
