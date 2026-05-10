import React from 'react';
import { motion } from 'framer-motion';

const PARTICLE_COUNT = 12;
const COLORS = ['#A855F7', '#EC4899', '#3B82F6', '#10B981', '#F59E0B'];

export const ParticleBurst: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
      {[...Array(PARTICLE_COUNT)].map((_, i) => {
        const angle = (i / PARTICLE_COUNT) * 360;
        const color = COLORS[i % COLORS.length];
        const distance = Math.random() * 50 + 50; // 50-100px burst

        return (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, scale: 0.5, opacity: 1 }}
            animate={{
              x: Math.cos((angle * Math.PI) / 180) * distance,
              y: Math.sin((angle * Math.PI) / 180) * distance,
              scale: 0,
              opacity: 0,
            }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            style={{ backgroundColor: color }}
            className="absolute w-2 h-2 rounded-full"
          />
        );
      })}
    </div>
  );
};
