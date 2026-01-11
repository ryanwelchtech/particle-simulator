import * as THREE from 'three';

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface HandLandmarks {
  landmarks: Landmark[];
  handedness: 'Left' | 'Right';
}

export interface FaceLandmarks {
  landmarks: Landmark[];
}

export interface TrackingData {
  hands: HandLandmarks[];
  face: FaceLandmarks | null;
}

export interface Particle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  targetPosition: THREE.Vector3;
  color: THREE.Color;
  size: number;
  trail: THREE.Vector3[];
}

export type ParticleMode = 'attract' | 'repel';

export type ColorTheme = 'rainbow' | 'fire' | 'ocean' | 'galaxy' | 'matrix';

export interface ColorThemeConfig {
  name: string;
  colors: string[];
  particleColors: THREE.Color[];
}

export const COLOR_THEMES: Record<ColorTheme, ColorThemeConfig> = {
  rainbow: {
    name: 'Rainbow',
    colors: ['#ff0000', '#ff7f00', '#ffff00', '#00ff00', '#0000ff', '#4b0082', '#9400d3'],
    particleColors: [
      new THREE.Color('#ff0000'),
      new THREE.Color('#ff7f00'),
      new THREE.Color('#ffff00'),
      new THREE.Color('#00ff00'),
      new THREE.Color('#00ffff'),
      new THREE.Color('#0000ff'),
      new THREE.Color('#9400d3'),
    ],
  },
  fire: {
    name: 'Fire',
    colors: ['#ff0000', '#ff4500', '#ff6600', '#ff8c00', '#ffa500'],
    particleColors: [
      new THREE.Color('#ff0000'),
      new THREE.Color('#ff4500'),
      new THREE.Color('#ff6600'),
      new THREE.Color('#ff8c00'),
      new THREE.Color('#ffd700'),
    ],
  },
  ocean: {
    name: 'Ocean',
    colors: ['#0077be', '#00a6fb', '#0099cc', '#00bfff', '#87ceeb'],
    particleColors: [
      new THREE.Color('#001f3f'),
      new THREE.Color('#0077be'),
      new THREE.Color('#00a6fb'),
      new THREE.Color('#00bfff'),
      new THREE.Color('#7fdbff'),
    ],
  },
  galaxy: {
    name: 'Galaxy',
    colors: ['#4a0080', '#800080', '#9400d3', '#8a2be2', '#da70d6'],
    particleColors: [
      new THREE.Color('#0f0020'),
      new THREE.Color('#4a0080'),
      new THREE.Color('#9400d3'),
      new THREE.Color('#da70d6'),
      new THREE.Color('#ffffff'),
    ],
  },
  matrix: {
    name: 'Matrix',
    colors: ['#003300', '#006600', '#009900', '#00cc00', '#00ff00'],
    particleColors: [
      new THREE.Color('#001a00'),
      new THREE.Color('#003300'),
      new THREE.Color('#006600'),
      new THREE.Color('#00cc00'),
      new THREE.Color('#00ff00'),
    ],
  },
};

// Hand landmark indices
export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8], // Index
  [0, 9], [9, 10], [10, 11], [11, 12], // Middle
  [0, 13], [13, 14], [14, 15], [15, 16], // Ring
  [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [5, 9], [9, 13], [13, 17], // Palm
];

export const FINGERTIP_INDICES = [4, 8, 12, 16, 20];
export const WRIST_INDEX = 0;

// Face mesh connections for overlay
export const FACE_OVAL_INDICES = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
  397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109, 10,
];

export const LEFT_EYE_INDICES = [
  263, 249, 390, 373, 374, 380, 381, 382, 362, 466, 388, 387,
  386, 385, 384, 398, 263,
];

export const RIGHT_EYE_INDICES = [
  33, 7, 163, 144, 145, 153, 154, 155, 133, 246, 161, 160,
  159, 158, 157, 173, 33,
];

export const LIPS_OUTER_INDICES = [
  61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409,
  270, 269, 267, 0, 37, 39, 40, 185, 61,
];

export const LIPS_INNER_INDICES = [
  78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415,
  310, 311, 312, 13, 82, 81, 80, 191, 78,
];

// Facial feature depth boosting areas
export const NOSE_INDICES = [1, 2, 98, 327, 168, 6, 197, 195, 5, 4];
export const CHEEKBONE_INDICES = [116, 123, 147, 187, 207, 352, 376, 411, 427, 345];
export const EYE_SOCKET_INDICES = [33, 133, 362, 263, 7, 163, 144, 145, 153, 154, 155, 249, 390, 373, 374, 380, 381, 382];

// Golden ratio for organic distribution
export const PHI = 1.618033988749895;
export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
