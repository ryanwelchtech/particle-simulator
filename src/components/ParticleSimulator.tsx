'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { useMediaPipe } from '@/hooks/useMediaPipe';
import CameraPreview from './CameraPreview';
import UIControls from './UIControls';
import {
  ParticleMode,
  ColorTheme,
  COLOR_THEMES,
  TrackingData,
  HAND_CONNECTIONS,
  FINGERTIP_INDICES,
  PHI,
  GOLDEN_ANGLE,
  NOSE_INDICES,
  CHEEKBONE_INDICES,
  EYE_SOCKET_INDICES,
} from '@/lib/types';

const PARTICLE_COUNT = 12000;
const TRAIL_LENGTH = 5;

export default function ParticleSimulator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const trailsRef = useRef<THREE.Points | null>(null);
  const frameRef = useRef<number>(0);

  const [mode, setMode] = useState<ParticleMode>('attract');
  const [colorTheme, setColorTheme] = useState<ColorTheme>('rainbow');
  const [showCamera, setShowCamera] = useState(true);

  const {
    videoRef,
    overlayCanvasRef,
    trackingData,
    isLoading,
    isDetecting,
    isFistDetected,
  } = useMediaPipe();

  // Cycle theme on fist detection
  useEffect(() => {
    if (isFistDetected) {
      const themes: ColorTheme[] = ['rainbow', 'fire', 'ocean', 'galaxy', 'matrix'];
      const currentIndex = themes.indexOf(colorTheme);
      const nextIndex = (currentIndex + 1) % themes.length;
      setColorTheme(themes[nextIndex]);
    }
  }, [isFistDetected, colorTheme]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setMode((prev) => (prev === 'attract' ? 'repel' : 'attract'));
      } else if (e.code === 'KeyV') {
        setShowCamera((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  // Generate target positions from tracking data
  const generateTargetPositions = useCallback(
    (data: TrackingData): THREE.Vector3[] => {
      const targets: THREE.Vector3[] = [];
      const aspectRatio = window.innerWidth / window.innerHeight;

      // Hand landmarks with tapered spread
      data.hands.forEach((hand) => {
        hand.landmarks.forEach((landmark, index) => {
          // Determine spread based on finger segment
          let spread = 0.02; // Default palm spread

          // Fingertips - narrow
          if (FINGERTIP_INDICES.includes(index)) {
            spread = 0.005;
          }
          // Finger segments - medium
          else if (index > 0 && index < 21 && !FINGERTIP_INDICES.includes(index) && index % 4 !== 1) {
            spread = 0.01;
          }
          // Wrist and palm - wider
          else if (index === 0 || [5, 9, 13, 17].includes(index)) {
            spread = 0.025;
          }

          // Use golden ratio for organic distribution
          const particlesPerLandmark = 15;
          for (let i = 0; i < particlesPerLandmark; i++) {
            const angle = i * GOLDEN_ANGLE;
            const radius = spread * Math.sqrt(i / particlesPerLandmark) * PHI;

            // Mirror the X coordinate for natural display
            const x = ((1 - landmark.x) - 0.5) * 2 * aspectRatio + Math.cos(angle) * radius;
            const y = (0.5 - landmark.y) * 2 + Math.sin(angle) * radius;
            const z = -landmark.z * 2 + (Math.random() - 0.5) * 0.05;

            targets.push(new THREE.Vector3(x, y, z));
          }
        });

        // Add particles along hand connections for skeleton effect
        HAND_CONNECTIONS.forEach(([start, end]) => {
          const startLm = hand.landmarks[start];
          const endLm = hand.landmarks[end];

          for (let t = 0; t <= 1; t += 0.1) {
            const x = ((1 - (startLm.x + (endLm.x - startLm.x) * t)) - 0.5) * 2 * aspectRatio;
            const y = (0.5 - (startLm.y + (endLm.y - startLm.y) * t)) * 2;
            const z = -(startLm.z + (endLm.z - startLm.z) * t) * 2;

            // Small random offset for organic look
            targets.push(new THREE.Vector3(
              x + (Math.random() - 0.5) * 0.01,
              y + (Math.random() - 0.5) * 0.01,
              z + (Math.random() - 0.5) * 0.01
            ));
          }
        });
      });

      // Face landmarks with very tight clustering
      if (data.face) {
        data.face.landmarks.forEach((landmark, index) => {
          // Boost depth for specific facial features
          let depthBoost = 0;
          if (NOSE_INDICES.includes(index)) {
            depthBoost = 0.15;
          } else if (CHEEKBONE_INDICES.includes(index)) {
            depthBoost = 0.08;
          } else if (EYE_SOCKET_INDICES.includes(index)) {
            depthBoost = -0.05; // Inward for eye sockets
          }

          // Very tight clustering (1-2 pixels equivalent)
          const spread = 0.002;
          const particlesPerLandmark = 3;

          for (let i = 0; i < particlesPerLandmark; i++) {
            const angle = i * GOLDEN_ANGLE;
            const radius = spread * Math.sqrt(i / particlesPerLandmark);

            const x = ((1 - landmark.x) - 0.5) * 2 * aspectRatio + Math.cos(angle) * radius;
            const y = (0.5 - landmark.y) * 2 + Math.sin(angle) * radius;
            const z = (-landmark.z + depthBoost) * 3 + (Math.random() - 0.5) * 0.01;

            targets.push(new THREE.Vector3(x, y, z));
          }
        });
      }

      return targets;
    },
    []
  );

  // Initialize Three.js
  useEffect(() => {
    if (!canvasRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 2;
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 1);
    rendererRef.current = renderer;

    // Particle geometry
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    const targetPositions = new Float32Array(PARTICLE_COUNT * 3);

    // Initialize particles randomly
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 4;
      positions[i3 + 1] = (Math.random() - 0.5) * 4;
      positions[i3 + 2] = (Math.random() - 0.5) * 2;

      velocities[i3] = 0;
      velocities[i3 + 1] = 0;
      velocities[i3 + 2] = 0;

      targetPositions[i3] = positions[i3];
      targetPositions[i3 + 1] = positions[i3 + 1];
      targetPositions[i3 + 2] = positions[i3 + 2];

      // Initial colors from theme
      const themeColors = COLOR_THEMES.rainbow.particleColors;
      const color = themeColors[Math.floor(Math.random() * themeColors.length)];
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;

      sizes[i] = Math.random() * 2 + 1;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.userData = { velocities, targetPositions };

    // Particle material with custom shader
    const material = new THREE.ShaderMaterial({
      uniforms: {
        pointTexture: { value: createParticleTexture() },
      },
      vertexShader: `
        attribute float size;
        varying vec3 vColor;

        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D pointTexture;
        varying vec3 vColor;

        void main() {
          vec2 uv = gl_PointCoord;
          float dist = length(uv - vec2(0.5));
          float alpha = 1.0 - smoothstep(0.3, 0.5, dist);

          // Glow effect
          float glow = exp(-dist * 3.0) * 0.5;

          gl_FragColor = vec4(vColor + glow, alpha * 0.9);
        }
      `,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);
    particlesRef.current = particles;

    // Trail geometry
    const trailGeometry = new THREE.BufferGeometry();
    const trailPositions = new Float32Array(PARTICLE_COUNT * TRAIL_LENGTH * 3);
    const trailColors = new Float32Array(PARTICLE_COUNT * TRAIL_LENGTH * 3);
    const trailSizes = new Float32Array(PARTICLE_COUNT * TRAIL_LENGTH);

    for (let i = 0; i < PARTICLE_COUNT * TRAIL_LENGTH; i++) {
      trailSizes[i] = 0.5;
    }

    trailGeometry.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    trailGeometry.setAttribute('color', new THREE.BufferAttribute(trailColors, 3));
    trailGeometry.setAttribute('size', new THREE.BufferAttribute(trailSizes, 1));

    const trailMaterial = new THREE.ShaderMaterial({
      uniforms: {},
      vertexShader: `
        attribute float size;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (200.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
          gl_FragColor = vec4(vColor, alpha * 0.3);
        }
      `,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const trails = new THREE.Points(trailGeometry, trailMaterial);
    scene.add(trails);
    trailsRef.current = trails;

    // Handle resize
    const handleResize = () => {
      if (!cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = window.innerWidth / window.innerHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      trailGeometry.dispose();
      trailMaterial.dispose();
    };
  }, []);

  // Animation loop
  useEffect(() => {
    if (!particlesRef.current || !rendererRef.current || !sceneRef.current || !cameraRef.current) {
      return;
    }

    const particles = particlesRef.current;
    const trails = trailsRef.current;
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;

    const geometry = particles.geometry;
    const positions = geometry.attributes.position.array as Float32Array;
    const colors = geometry.attributes.color.array as Float32Array;
    const { velocities, targetPositions } = geometry.userData;

    const trailGeometry = trails?.geometry;
    const trailPositions = trailGeometry?.attributes.position.array as Float32Array;
    const trailColors = trailGeometry?.attributes.color.array as Float32Array;

    // Store previous positions for trails
    const prevPositions: Float32Array[] = Array(TRAIL_LENGTH)
      .fill(null)
      .map(() => new Float32Array(PARTICLE_COUNT * 3));

    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      frameRef.current++;

      // Generate targets from tracking data
      const targets = generateTargetPositions(trackingData);

      // Update target positions
      if (targets.length > 0) {
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const i3 = i * 3;
          const target = targets[i % targets.length];
          targetPositions[i3] = target.x;
          targetPositions[i3 + 1] = target.y;
          targetPositions[i3 + 2] = target.z;
        }
      } else {
        // Float particles when no tracking
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const i3 = i * 3;
          const time = frameRef.current * 0.01;
          targetPositions[i3] = Math.sin(time + i * 0.1) * 2;
          targetPositions[i3 + 1] = Math.cos(time + i * 0.1) * 2;
          targetPositions[i3 + 2] = Math.sin(time * 0.5 + i * 0.05);
        }
      }

      // Update particles
      const themeColors = COLOR_THEMES[colorTheme].particleColors;
      const attractionStrength = mode === 'attract' ? 0.03 : -0.02;
      const damping = 0.92;

      // Shift trail positions
      for (let t = TRAIL_LENGTH - 1; t > 0; t--) {
        prevPositions[t].set(prevPositions[t - 1]);
      }
      prevPositions[0].set(positions);

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;

        // Calculate direction to target
        const dx = targetPositions[i3] - positions[i3];
        const dy = targetPositions[i3 + 1] - positions[i3 + 1];
        const dz = targetPositions[i3 + 2] - positions[i3 + 2];

        // Apply attraction/repulsion
        velocities[i3] += dx * attractionStrength;
        velocities[i3 + 1] += dy * attractionStrength;
        velocities[i3 + 2] += dz * attractionStrength;

        // Apply damping
        velocities[i3] *= damping;
        velocities[i3 + 1] *= damping;
        velocities[i3 + 2] *= damping;

        // Update position
        positions[i3] += velocities[i3];
        positions[i3 + 1] += velocities[i3 + 1];
        positions[i3 + 2] += velocities[i3 + 2];

        // Update color based on velocity and theme
        const speed = Math.sqrt(
          velocities[i3] ** 2 + velocities[i3 + 1] ** 2 + velocities[i3 + 2] ** 2
        );
        const colorIndex = Math.floor(speed * 100) % themeColors.length;
        const baseColor = themeColors[colorIndex];
        const nextColor = themeColors[(colorIndex + 1) % themeColors.length];
        const blend = (speed * 100) % 1;

        colors[i3] = baseColor.r + (nextColor.r - baseColor.r) * blend;
        colors[i3 + 1] = baseColor.g + (nextColor.g - baseColor.g) * blend;
        colors[i3 + 2] = baseColor.b + (nextColor.b - baseColor.b) * blend;
      }

      // Update trails
      if (trailPositions && trailColors && trailGeometry) {
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          for (let t = 0; t < TRAIL_LENGTH; t++) {
            const idx = (i * TRAIL_LENGTH + t) * 3;
            const i3 = i * 3;
            trailPositions[idx] = prevPositions[t][i3];
            trailPositions[idx + 1] = prevPositions[t][i3 + 1];
            trailPositions[idx + 2] = prevPositions[t][i3 + 2];

            // Fade trail colors
            const fade = 1 - t / TRAIL_LENGTH;
            trailColors[idx] = colors[i3] * fade * 0.5;
            trailColors[idx + 1] = colors[i3 + 1] * fade * 0.5;
            trailColors[idx + 2] = colors[i3 + 2] * fade * 0.5;
          }
        }
        trailGeometry.attributes.position.needsUpdate = true;
        trailGeometry.attributes.color.needsUpdate = true;
      }

      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.color.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [trackingData, mode, colorTheme, generateTargetPositions]);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      {/* Three.js Canvas */}
      <canvas ref={canvasRef} className="particle-canvas" />

      {/* Camera Preview */}
      {showCamera && (
        <CameraPreview
          videoRef={videoRef}
          overlayCanvasRef={overlayCanvasRef}
          trackingData={trackingData}
        />
      )}

      {/* UI Controls */}
      <UIControls
        mode={mode}
        setMode={setMode}
        colorTheme={colorTheme}
        setColorTheme={setColorTheme}
        showCamera={showCamera}
        setShowCamera={setShowCamera}
        isLoading={isLoading}
        isDetecting={isDetecting}
      />

      {/* Hidden video element for MediaPipe */}
      <video
        ref={videoRef}
        className="hidden"
        playsInline
        autoPlay
        muted
      />
    </div>
  );
}

// Create circular particle texture
function createParticleTexture(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}
