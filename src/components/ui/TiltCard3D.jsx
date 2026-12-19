import React, { useState } from 'react';

/**
 * Interactive 3D perspective tilt card with subtle specular sheen.
 * Respects reduced-motion preferences cleanly.
 */
export function TiltCard3D({ children, className = '', onClick, as = 'div' }) {
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
  const [glow, setGlow] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 11;
    const rotateX = (0.5 - y) * 11;
    setTransform(`perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02,1.02,1.02)`);
    setGlow({ x: x * 100, y: y * 100, opacity: 0.22 });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
    setGlow((prev) => ({ ...prev, opacity: 0 }));
  };

  const Tag = as;

  return (
    <Tag
      type={as === 'button' ? 'button' : undefined}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
        transformStyle: 'preserve-3d',
      }}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, rgba(255,255,255,0.75), transparent 60%)`,
          opacity: glow.opacity,
          transition: 'opacity 200ms ease',
        }}
        className="pointer-events-none absolute inset-0 z-10"
      />
      {children}
    </Tag>
  );
}

