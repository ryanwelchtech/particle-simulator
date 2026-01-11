'use client';

import { useState, useEffect } from 'react';

interface IntroScreenProps {
  onStart: () => void;
}

export default function IntroScreen({ onStart }: IntroScreenProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

  useEffect(() => {
    // Generate decorative floating particles
    const newParticles = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 4,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center intro-bg relative overflow-hidden">
      {/* Background particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute w-1 h-1 bg-blue-400 rounded-full floating-particle opacity-60"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animationDelay: `${particle.delay}s`,
          }}
        />
      ))}

      {/* Main content */}
      <div className="text-center z-10 px-4">
        {/* Logo/Title */}
        <div className="mb-8">
          <h1 className="text-5xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
            Particle Simulator
          </h1>
          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
            Experience real-time particle visualization that flows to form your face and hands using advanced computer vision
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto">
          <div className="glass-panel p-6">
            <div className="text-3xl mb-3">🖐️</div>
            <h3 className="text-lg font-semibold mb-2 text-cyan-400">Hand Tracking</h3>
            <p className="text-sm text-gray-400">21 landmarks per hand with skeletal visualization</p>
          </div>
          <div className="glass-panel p-6">
            <div className="text-3xl mb-3">👤</div>
            <h3 className="text-lg font-semibold mb-2 text-purple-400">Face Mesh</h3>
            <p className="text-sm text-gray-400">468 facial landmarks with depth-enhanced features</p>
          </div>
          <div className="glass-panel p-6">
            <div className="text-3xl mb-3">✨</div>
            <h3 className="text-lg font-semibold mb-2 text-pink-400">15K Particles</h3>
            <p className="text-sm text-gray-400">Smooth flowing particles with trail effects</p>
          </div>
        </div>

        {/* Start Button */}
        <button
          onClick={onStart}
          className="btn-primary animate-pulse-glow group"
        >
          <span className="flex items-center gap-3">
            <svg
              className="w-6 h-6 group-hover:scale-110 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
              />
            </svg>
            Enable Camera
          </span>
        </button>

        {/* Hint */}
        <p className="mt-6 text-sm text-gray-500">
          Camera access required for tracking • Works best in good lighting
        </p>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none" />
    </div>
  );
}
