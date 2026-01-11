'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { TrackingData, HandLandmarks, FaceLandmarks } from '@/lib/types';

declare global {
  interface Window {
    Hands: any;
    FaceMesh: any;
    Camera: any;
  }
}

interface UseMediaPipeResult {
  videoRef: React.RefObject<HTMLVideoElement>;
  overlayCanvasRef: React.RefObject<HTMLCanvasElement>;
  trackingData: TrackingData;
  isLoading: boolean;
  isDetecting: boolean;
  error: string | null;
  isFistDetected: boolean;
}

export function useMediaPipe(): UseMediaPipeResult {
  const videoRef = useRef<HTMLVideoElement>(null!);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null!);
  const [trackingData, setTrackingData] = useState<TrackingData>({ hands: [], face: null });
  const [isLoading, setIsLoading] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFistDetected, setIsFistDetected] = useState(false);
  const [scriptsLoaded, setScriptsLoaded] = useState(false);

  const handsRef = useRef<any>(null);
  const faceMeshRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const lastHandsData = useRef<HandLandmarks[]>([]);
  const lastFaceData = useRef<FaceLandmarks | null>(null);
  const fistCooldownRef = useRef(false);

  // Load MediaPipe scripts
  useEffect(() => {
    const loadScript = (src: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) {
          resolve();
          return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
        document.head.appendChild(script);
      });
    };

    const loadAllScripts = async () => {
      try {
        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js');
        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js');
        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js');
        setScriptsLoaded(true);
      } catch (err) {
        setError('Failed to load MediaPipe scripts');
        setIsLoading(false);
      }
    };

    loadAllScripts();
  }, []);

  // Detect fist gesture
  const detectFist = useCallback((landmarks: any[]) => {
    if (!landmarks || landmarks.length < 21) return false;

    // Check if all fingertips are curled toward palm
    const fingertipIndices = [8, 12, 16, 20]; // Index, middle, ring, pinky tips
    const fingerMcpIndices = [5, 9, 13, 17]; // Corresponding MCP joints

    let curledFingers = 0;
    for (let i = 0; i < fingertipIndices.length; i++) {
      const tip = landmarks[fingertipIndices[i]];
      const mcp = landmarks[fingerMcpIndices[i]];
      // Fingertip should be below (greater y) MCP when curled
      if (tip.y > mcp.y) {
        curledFingers++;
      }
    }

    // Also check thumb - should be close to palm
    const thumbTip = landmarks[4];
    const thumbMcp = landmarks[2];
    const isThumbCurled = thumbTip.x > thumbMcp.x - 0.05; // Thumb curled inward

    return curledFingers >= 3 && isThumbCurled;
  }, []);

  // Initialize MediaPipe
  useEffect(() => {
    if (!scriptsLoaded) return;

    const initializeMediaPipe = async () => {
      try {
        // Wait for camera to be ready
        if (!videoRef.current) {
          setTimeout(initializeMediaPipe, 100);
          return;
        }

        // Initialize Hands
        const hands = new window.Hands({
          locateFile: (file: string) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          },
        });

        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.7,
          minTrackingConfidence: 0.5,
        });

        hands.onResults((results: any) => {
          const handsData: HandLandmarks[] = [];

          if (results.multiHandLandmarks && results.multiHandedness) {
            for (let i = 0; i < results.multiHandLandmarks.length; i++) {
              const landmarks = results.multiHandLandmarks[i].map((lm: any) => ({
                x: lm.x,
                y: lm.y,
                z: lm.z,
              }));
              handsData.push({
                landmarks,
                handedness: results.multiHandedness[i].label as 'Left' | 'Right',
              });

              // Check for fist gesture
              if (detectFist(landmarks) && !fistCooldownRef.current) {
                setIsFistDetected(true);
                fistCooldownRef.current = true;
                setTimeout(() => {
                  setIsFistDetected(false);
                  fistCooldownRef.current = false;
                }, 1000);
              }
            }
          }

          lastHandsData.current = handsData;
          setTrackingData((prev) => ({
            ...prev,
            hands: handsData,
          }));

          if (handsData.length > 0 || lastFaceData.current) {
            setIsDetecting(true);
          }
        });

        handsRef.current = hands;

        // Initialize FaceMesh
        const faceMesh = new window.FaceMesh({
          locateFile: (file: string) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
          },
        });

        faceMesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: true,
          minDetectionConfidence: 0.7,
          minTrackingConfidence: 0.5,
        });

        faceMesh.onResults((results: any) => {
          let faceData: FaceLandmarks | null = null;

          if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
            faceData = {
              landmarks: results.multiFaceLandmarks[0].map((lm: any) => ({
                x: lm.x,
                y: lm.y,
                z: lm.z,
              })),
            };
          }

          lastFaceData.current = faceData;
          setTrackingData((prev) => ({
            ...prev,
            face: faceData,
          }));

          if (faceData || lastHandsData.current.length > 0) {
            setIsDetecting(true);
          } else {
            setIsDetecting(false);
          }
        });

        faceMeshRef.current = faceMesh;

        // Initialize camera
        const camera = new window.Camera(videoRef.current, {
          onFrame: async () => {
            if (videoRef.current && handsRef.current && faceMeshRef.current) {
              await handsRef.current.send({ image: videoRef.current });
              await faceMeshRef.current.send({ image: videoRef.current });
            }
          },
          width: 640,
          height: 480,
        });

        await camera.start();
        cameraRef.current = camera;
        setIsLoading(false);
      } catch (err) {
        console.error('MediaPipe initialization error:', err);
        setError('Failed to initialize camera or tracking');
        setIsLoading(false);
      }
    };

    initializeMediaPipe();

    return () => {
      if (cameraRef.current) {
        cameraRef.current.stop();
      }
    };
  }, [scriptsLoaded, detectFist]);

  return {
    videoRef,
    overlayCanvasRef,
    trackingData,
    isLoading,
    isDetecting,
    error,
    isFistDetected,
  };
}
