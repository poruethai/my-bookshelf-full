import { useState } from 'react';
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { Quad } from '@/services/perspective';

interface QuadOverlayProps {
  quad: SharedValue<Quad>;
  bounds: SharedValue<{ w: number; h: number }>;
}

/** Web: the same shading and outline drawn as an SVG element. */
export function QuadOverlay({ quad, bounds }: QuadOverlayProps) {
  const [state, setState] = useState<{ q: Quad; w: number; h: number } | null>(null);

  useAnimatedReaction(
    () => ({ q: quad.get(), ...bounds.get() }),
    (next) => {
      scheduleOnRN(setState, next);
    },
  );

  if (!state) return null;
  const { q, w, h } = state;
  const points = `${q.tl.x},${q.tl.y} ${q.tr.x},${q.tr.y} ${q.br.x},${q.br.y} ${q.bl.x},${q.bl.y}`;
  return (
    <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <path d={`M0,0 H${w} V${h} H0 Z M${points.replace(/ /g, ' L')} Z`} fill="rgba(15,10,6,0.62)" fillRule="evenodd" />
      <polygon points={points} fill="none" stroke="#FBF7F0" strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}
