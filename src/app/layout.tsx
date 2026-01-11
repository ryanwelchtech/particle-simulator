import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Particle Simulator | Real-time Face & Hand Tracking',
  description: 'Interactive particle simulator using MediaPipe for real-time face and hand tracking with Three.js visualization',
  keywords: ['particle simulator', 'mediapipe', 'three.js', 'face tracking', 'hand tracking', 'webgl'],
  authors: [{ name: 'Ryan Welch' }],
  openGraph: {
    title: 'Particle Simulator',
    description: 'Watch thousands of particles flow to form your face and hands in real-time',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
