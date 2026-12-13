import { motion } from "motion/react";

interface BurstParticlesProps {
  active: boolean;
  count?: number;
  accentColor?: string;
}

export function BurstParticles({
  active,
  count = 14,
  accentColor = "#2ee584"
}: BurstParticlesProps) {
  if (!active) return null;

  const particles = Array.from({ length: count }, (_, idx) => {
    const angle = (Math.PI * 2 * idx) / count;
    const distance = 44 + (idx % 3) * 14;
    return {
      id: idx,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      size: idx % 2 === 0 ? 7 : 5,
      delay: (idx % 4) * 0.03
    };
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "visible",
        zIndex: 2
      }}
      aria-hidden="true"
    >
      {particles.map((p) => (
        <motion.span
          key={p.id}
          initial={{ opacity: 0.95, scale: 0.4, x: 0, y: 0 }}
          animate={{ opacity: 0, scale: 1.15, x: p.x, y: p.y }}
          transition={{
            duration: 0.65,
            delay: p.delay,
            ease: [0.22, 1, 0.36, 1]
          }}
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: p.size,
            height: p.size,
            marginLeft: -p.size / 2,
            marginTop: -p.size / 2,
            borderRadius: "999px",
            background: accentColor,
            boxShadow: `0 0 10px ${accentColor}`
          }}
        />
      ))}
    </div>
  );
}