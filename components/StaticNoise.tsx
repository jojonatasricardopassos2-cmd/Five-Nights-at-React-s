import React, { useEffect, useRef } from 'react';

const StaticNoise: React.FC<{ opacity?: number }> = ({ opacity = 0.1 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const resize = () => {
      // Ensure dimensions are valid to prevent createImageData error
      const w = Math.floor(window.innerWidth / 2);
      const h = Math.floor(window.innerHeight / 2);
      if (w > 0 && h > 0) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    window.addEventListener('resize', resize);
    resize();

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      if (w === 0 || h === 0) {
          animationId = requestAnimationFrame(draw);
          return;
      }
      
      try {
          const idata = ctx.createImageData(w, h);
          const buffer32 = new Uint32Array(idata.data.buffer);
          const len = buffer32.length;
    
          for (let i = 0; i < len; i++) {
            if (Math.random() < 0.5) {
              buffer32[i] = 0xff000000;
            } else {
                // White with varying alpha
                buffer32[i] = 0xffffffff; 
            }
          }
          ctx.putImageData(idata, 0, 0);
      } catch (e) {
          console.warn("Canvas noise error:", e);
      }
      animationId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 pointer-events-none z-40 mix-blend-overlay w-full h-full"
      style={{ opacity }}
    />
  );
};

export default StaticNoise;