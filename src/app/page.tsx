'use client';

import { useState, useCallback } from 'react';
import IntroScreen from '@/components/IntroScreen';
import ParticleSimulator from '@/components/ParticleSimulator';

export default function Home() {
  const [isStarted, setIsStarted] = useState(false);

  const handleStart = useCallback(() => {
    setIsStarted(true);
  }, []);

  return (
    <main className="min-h-screen">
      {!isStarted ? (
        <IntroScreen onStart={handleStart} />
      ) : (
        <ParticleSimulator />
      )}
    </main>
  );
}
