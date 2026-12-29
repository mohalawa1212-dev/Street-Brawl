import { useCallback, useRef, useState } from 'react';

interface VirtualJoystickProps {
  onMove: (dx: number, dy: number) => void;
  size?: number;
}

const DEAD_ZONE = 0.14;

export function VirtualJoystick({ onMove, size = 118 }: VirtualJoystickProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const maxRadius = size * 0.34;
  const knobSize = Math.round(size * 0.42);

  const updateFromClientPos = useCallback(
    (clientX: number, clientY: number) => {
      const el = baseRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }

      setOffset({ x: dx, y: dy });

      const nx = dx / maxRadius;
      const ny = dy / maxRadius;
      const mag = Math.hypot(nx, ny);
      if (mag < DEAD_ZONE) {
        onMove(0, 0);
      } else {
        // Rescale smoothly past deadzone so subtle leans still respond cleanly
        const scaled = (mag - DEAD_ZONE) / (1 - DEAD_ZONE);
        const clamped = Math.min(1, scaled);
        onMove((nx / mag) * clamped, (ny / mag) * clamped);
      }
    },
    [maxRadius, onMove]
  );

  const release = useCallback(
    (e?: React.PointerEvent<HTMLDivElement>) => {
      if (e && pointerIdRef.current !== null && e.pointerId !== pointerIdRef.current) return;
      pointerIdRef.current = null;
      setActive(false);
      setOffset({ x: 0, y: 0 });
      onMove(0, 0);
    },
    [onMove]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== null) return;
    e.preventDefault();
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setActive(true);
    updateFromClientPos(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateFromClientPos(e.clientX, e.clientY);
  };

  return (
    <div
      ref={baseRef}
      dir="ltr"
      role="application"
      aria-label="Joystick"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={() => release()}
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center rounded-full border-[4px] border-[#141118] bg-[#141118]/55 shadow-[3px_4px_0px_#141118] backdrop-blur-[2px] touch-none select-none cursor-grab active:cursor-grabbing"
    >
      {/* Inner recessed guide ring */}
      <div
        style={{ width: size * 0.72, height: size * 0.72 }}
        className="pointer-events-none absolute rounded-full border-2 border-dashed border-[#FFF7E6]/35"
      />

      {/* Subtle directional ticks (visual cue only) */}
      <span className="pointer-events-none absolute top-2 h-2 w-1 rounded-full bg-[#FFF7E6]/45" />
      <span className="pointer-events-none absolute bottom-2 h-2 w-1 rounded-full bg-[#FFF7E6]/45" />
      <span className="pointer-events-none absolute left-2 h-1 w-2 rounded-full bg-[#FFF7E6]/45" />
      <span className="pointer-events-none absolute right-2 h-1 w-2 rounded-full bg-[#FFF7E6]/45" />

      {/* Center anchor dot */}
      <span className="pointer-events-none absolute h-2.5 w-2.5 rounded-full bg-[#FFF7E6]/30" />

      {/* Comic arcade thumbstick knob */}
      <div
        style={{
          width: knobSize,
          height: knobSize,
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        }}
        className={`pointer-events-none flex items-center justify-center rounded-full border-[3.5px] border-[#141118] shadow-[2px_3px_0px_#141118] transition-colors duration-75 ${
          active ? 'bg-[#FACC15]' : 'bg-[#FFF7E6]/95'
        }`}
      >
        <div
          style={{ width: knobSize * 0.44, height: knobSize * 0.44 }}
          className={`rounded-full border-2 border-[#141118] ${
            active ? 'bg-[#2563EB]' : 'bg-[#CBD5E1]'
          }`}
        />
      </div>
    </div>
  );
}
