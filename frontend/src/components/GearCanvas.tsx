import React, { useRef, useEffect } from 'react';

interface GearCanvasProps {
  toothCount: number;
  module: number;
  pitchDiameter: number;
  outsideDiameter: number;
  gearType: 'spur' | 'helical' | 'bevel';
  helixAngle?: number;
}

export const GearCanvas: React.FC<GearCanvasProps> = ({
  toothCount,
  module,
  pitchDiameter,
  outsideDiameter,
  gearType,
  helixAngle = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotationRef = useRef(0);

  useEffect(() => {
    let animationId: number;

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;

      // Clear Canvas
      ctx.clearRect(0, 0, width, height);

      // Determine drawing scales based on outside diameter
      const scale = Math.min(width, height) / (outsideDiameter * 1.3 || 100);
      const rp = (pitchDiameter / 2) * scale;
      const ro = (outsideDiameter / 2) * scale;
      const rr = rp - 1.25 * module * scale; // Root radius

      // Increment rotation for animation
      rotationRef.current += 0.005;
      const angleOffset = rotationRef.current;

      // DRAW SHAFT HOLE AND KEYWAY
      const shaftRadius = Math.max(10, rp * 0.25);
      
      // Draw outer tooth profile path
      ctx.beginPath();
      ctx.strokeStyle = 'var(--accent-color)';
      ctx.lineWidth = 2.5;
      ctx.fillStyle = 'rgba(0, 240, 255, 0.03)';
      
      const numTeeth = Math.max(6, toothCount);
      const toothAngle = (Math.PI * 2) / numTeeth;

      for (let i = 0; i < numTeeth; i++) {
        const baseAngle = i * toothAngle + angleOffset;

        // Coordinates of tooth profile
        // 1. Root start
        const a1 = baseAngle - toothAngle * 0.25;
        const x1 = cx + rr * Math.cos(a1);
        const y1 = cy + rr * Math.sin(a1);

        // 2. Pitch start (sloped profile)
        const a2 = baseAngle - toothAngle * 0.15;
        const x2 = cx + rp * Math.cos(a2);
        const y2 = cy + rp * Math.sin(a2);

        // 3. Tip start
        const a3 = baseAngle - toothAngle * 0.08;
        const x3 = cx + ro * Math.cos(a3);
        const y3 = cy + ro * Math.sin(a3);

        // 4. Tip end (top land of tooth)
        const a4 = baseAngle + toothAngle * 0.08;
        const x4 = cx + ro * Math.cos(a4);
        const y4 = cy + ro * Math.sin(a4);

        // 5. Pitch end (sloped profile down)
        const a5 = baseAngle + toothAngle * 0.15;
        const x5 = cx + rp * Math.cos(a5);
        const y5 = cy + rp * Math.sin(a5);

        // 6. Root end
        const a6 = baseAngle + toothAngle * 0.25;
        const x6 = cx + rr * Math.cos(a6);
        const y6 = cy + rr * Math.sin(a6);

        if (i === 0) {
          ctx.moveTo(x1, y1);
        } else {
          ctx.lineTo(x1, y1);
        }

        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.lineTo(x4, y4);
        ctx.lineTo(x5, y5);
        ctx.lineTo(x6, y6);
      }
      
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // DRAW PITCH CIRCLE (Dashed Cyan guide line)
      ctx.beginPath();
      ctx.arc(cx, cy, rp, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]); // Reset dash

      // DRAW HELICAL TOOTH LINES (if helical gear style is selected)
      if (gearType === 'helical' && helixAngle > 0) {
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < numTeeth; i++) {
          const baseAngle = i * toothAngle + angleOffset;
          // Draw lines sloped by the helix angle across the gear face
          ctx.beginPath();
          ctx.moveTo(cx + rr * Math.cos(baseAngle), cy + rr * Math.sin(baseAngle));
          const skewAngle = baseAngle + (helixAngle * Math.PI) / 180 * 0.3;
          ctx.lineTo(cx + ro * Math.cos(skewAngle), cy + ro * Math.sin(skewAngle));
          ctx.stroke();
        }
      }

      // DRAW CENTER SHAFT HOLE AND KEYWAY
      ctx.beginPath();
      // Shaft circle
      ctx.arc(cx, cy, shaftRadius, 0, Math.PI * 2);
      ctx.fillStyle = 'var(--bg-color)';
      ctx.fill();
      ctx.strokeStyle = 'var(--border-color)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw Keyway notch
      const kw = shaftRadius * 0.4; // keyway width
      const kh = shaftRadius * 0.25; // keyway height depth
      ctx.beginPath();
      ctx.rect(cx - kw / 2, cy - shaftRadius - kh, kw, kh + 2);
      ctx.fillStyle = 'var(--bg-color)';
      ctx.fill();
      ctx.strokeStyle = 'var(--border-color)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Center crosshair (precise machining feel)
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy);
      ctx.lineTo(cx + 5, cy);
      ctx.moveTo(cx, cy - 5);
      ctx.lineTo(cx, cy + 5);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Loop animation
      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => cancelAnimationFrame(animationId);
  }, [toothCount, module, pitchDiameter, outsideDiameter, gearType, helixAngle]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: '20px 0' }}>
      <canvas
        ref={canvasRef}
        width={250}
        height={250}
        style={{
          border: '1px dashed var(--border-color)',
          borderRadius: '50%',
          backgroundColor: 'rgba(255,255,255,0.01)',
          boxShadow: 'inset 0 0 20px rgba(0,240,255,0.02)',
        }}
      />
      <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>
        Dynamic 2D Profile Rendering
      </span>
    </div>
  );
};
