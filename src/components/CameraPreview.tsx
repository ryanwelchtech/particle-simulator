'use client';

import { useEffect, useRef, RefObject } from 'react';
import {
  TrackingData,
  HAND_CONNECTIONS,
  FINGERTIP_INDICES,
  WRIST_INDEX,
  FACE_OVAL_INDICES,
  LEFT_EYE_INDICES,
  RIGHT_EYE_INDICES,
  LIPS_OUTER_INDICES,
} from '@/lib/types';

interface CameraPreviewProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  overlayCanvasRef: RefObject<HTMLCanvasElement | null>;
  trackingData: TrackingData;
}

export default function CameraPreview({
  videoRef,
  overlayCanvasRef,
  trackingData,
}: CameraPreviewProps) {
  const localCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = localCanvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const draw = () => {
      animationId = requestAnimationFrame(draw);

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw mirrored video
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
      ctx.restore();

      // Apply dark overlay for better visibility
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw hand overlays
      trackingData.hands.forEach((hand, handIndex) => {
        const isLeft = hand.handedness === 'Left';
        const primaryColor = isLeft ? 'rgba(0, 255, 255, 0.9)' : 'rgba(255, 105, 180, 0.9)';
        const glowColor = isLeft ? 'rgba(0, 255, 255, 0.4)' : 'rgba(255, 105, 180, 0.4)';

        // Draw connections with glow
        HAND_CONNECTIONS.forEach(([start, end]) => {
          const startLm = hand.landmarks[start];
          const endLm = hand.landmarks[end];

          // Mirror X coordinate
          const startX = (1 - startLm.x) * canvas.width;
          const startY = startLm.y * canvas.height;
          const endX = (1 - endLm.x) * canvas.width;
          const endY = endLm.y * canvas.height;

          // Glow effect
          ctx.shadowBlur = 10;
          ctx.shadowColor = primaryColor;

          // Draw line
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(endX, endY);
          ctx.strokeStyle = primaryColor;
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.shadowBlur = 0;
        });

        // Draw landmarks
        hand.landmarks.forEach((landmark, index) => {
          const x = (1 - landmark.x) * canvas.width;
          const y = landmark.y * canvas.height;

          // Determine dot size based on type
          let radius = 3;
          if (FINGERTIP_INDICES.includes(index)) {
            radius = 6; // Larger for fingertips
          } else if (index === WRIST_INDEX) {
            radius = 5; // Larger for wrist
          }

          // Draw dot with glow
          ctx.shadowBlur = 15;
          ctx.shadowColor = primaryColor;

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fillStyle = primaryColor;
          ctx.fill();

          // Inner white core for fingertips
          if (FINGERTIP_INDICES.includes(index)) {
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fillStyle = 'white';
            ctx.fill();
          }

          ctx.shadowBlur = 0;
        });
      });

      // Draw face mesh overlay
      if (trackingData.face) {
        const landmarks = trackingData.face.landmarks;

        // Draw face oval - cyan
        drawFaceContour(ctx, landmarks, FACE_OVAL_INDICES, 'rgba(0, 255, 255, 0.6)', canvas);

        // Draw eyes - teal
        drawFaceContour(ctx, landmarks, LEFT_EYE_INDICES, 'rgba(0, 200, 200, 0.8)', canvas);
        drawFaceContour(ctx, landmarks, RIGHT_EYE_INDICES, 'rgba(0, 200, 200, 0.8)', canvas);

        // Draw lips - pink
        drawFaceContour(ctx, landmarks, LIPS_OUTER_INDICES, 'rgba(255, 105, 180, 0.8)', canvas);

        // Draw mesh grid (simplified)
        ctx.strokeStyle = 'rgba(100, 100, 255, 0.15)';
        ctx.lineWidth = 0.5;

        // Draw triangulated mesh for some key triangles
        const meshTriangles = [
          // Nose bridge
          [168, 6, 197],
          [6, 197, 195],
          // Cheeks
          [116, 123, 147],
          [345, 352, 376],
          // Forehead
          [10, 109, 67],
          [10, 338, 297],
        ];

        meshTriangles.forEach(triangle => {
          ctx.beginPath();
          const p0 = landmarks[triangle[0]];
          const p1 = landmarks[triangle[1]];
          const p2 = landmarks[triangle[2]];

          ctx.moveTo((1 - p0.x) * canvas.width, p0.y * canvas.height);
          ctx.lineTo((1 - p1.x) * canvas.width, p1.y * canvas.height);
          ctx.lineTo((1 - p2.x) * canvas.width, p2.y * canvas.height);
          ctx.closePath();
          ctx.stroke();
        });
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [videoRef, trackingData]);

  return (
    <div className="camera-preview">
      <canvas
        ref={localCanvasRef}
        width={256}
        height={144}
        className="w-full h-full"
      />
    </div>
  );
}

function drawFaceContour(
  ctx: CanvasRenderingContext2D,
  landmarks: Array<{ x: number; y: number; z: number }>,
  indices: number[],
  color: string,
  canvas: HTMLCanvasElement
) {
  if (indices.length < 2) return;

  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.shadowBlur = 8;
  ctx.shadowColor = color;

  const firstPoint = landmarks[indices[0]];
  ctx.moveTo((1 - firstPoint.x) * canvas.width, firstPoint.y * canvas.height);

  for (let i = 1; i < indices.length; i++) {
    const point = landmarks[indices[i]];
    ctx.lineTo((1 - point.x) * canvas.width, point.y * canvas.height);
  }

  ctx.stroke();
  ctx.shadowBlur = 0;
}
