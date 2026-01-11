# Particle Simulator

A real-time particle visualization system that uses computer vision to create stunning visual effects. Watch as 12,000+ particles flow and form the shape of your face and hands using MediaPipe for tracking and Three.js for rendering.

![Particle Simulator Demo](https://via.placeholder.com/800x400/0a0a14/3b82f6?text=Particle+Simulator)

## Features

### Hand Tracking
- Detects up to 2 hands simultaneously
- All 21 landmarks per hand with skeletal visualization
- Cyan and pink glowing lines between joints
- Larger dots at fingertips and wrist
- Tapered particle spread (narrow at fingertips, wider at palm)
- Golden ratio math for organic particle distribution

### Face Tracking
- FaceMesh with all 468 landmarks
- Depth-enhanced features (nose, cheekbones, eye sockets pop out)
- Colored overlay outlines (eyes in teal, lips in pink, face oval in cyan)
- Very tight particle clustering (1-2 pixels) for dense mesh effect

### Particle System
- 12,000 particles with smooth attraction physics
- Particle trails with semi-transparent fade
- Two modes: Attract (particles flow toward you) and Repel (particles push away)
- 5 Color themes: Rainbow, Fire, Ocean, Galaxy, Matrix
- Fist gesture to cycle through themes

### User Interface
- Clean intro screen with Enable Camera button
- Fullscreen particle canvas
- 256x144 camera preview at top center with mirrored feed
- Mode toggle buttons (top left)
- Status indicator (top right)
- Keyboard shortcuts panel (bottom right)

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `SPACE` | Toggle between Attract and Repel mode |
| `V` | Toggle camera preview visibility |

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Three.js** - WebGL-based 3D rendering
- **MediaPipe** - Real-time face and hand tracking
- **Tailwind CSS** - Utility-first styling

## Getting Started

### Prerequisites

- Node.js 18+
- Modern browser with WebGL support
- Webcam

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/particle-simulator.git

# Navigate to project directory
cd particle-simulator

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## Performance

- Optimized for 60 FPS with 12,000 particles
- WebGL instanced rendering
- Efficient buffer updates
- Adaptive quality based on device capabilities

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT License - see [LICENSE](LICENSE) for details

## Acknowledgments

- [MediaPipe](https://mediapipe.dev/) for hand and face tracking
- [Three.js](https://threejs.org/) for 3D rendering
- [Next.js](https://nextjs.org/) for the React framework
