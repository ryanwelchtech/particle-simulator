'use client';

import { ParticleMode, ColorTheme, COLOR_THEMES } from '@/lib/types';

interface UIControlsProps {
  mode: ParticleMode;
  setMode: (mode: ParticleMode) => void;
  colorTheme: ColorTheme;
  setColorTheme: (theme: ColorTheme) => void;
  showCamera: boolean;
  setShowCamera: (show: boolean) => void;
  isLoading: boolean;
  isDetecting: boolean;
}

export default function UIControls({
  mode,
  setMode,
  colorTheme,
  setColorTheme,
  showCamera,
  setShowCamera,
  isLoading,
  isDetecting,
}: UIControlsProps) {
  return (
    <>
      {/* Mode Toggle - Top Left */}
      <div className="fixed top-4 left-4 z-50 flex flex-col gap-2">
        <div className="glass-panel p-2 flex gap-2">
          <button
            onClick={() => setMode('attract')}
            className={`mode-btn ${mode === 'attract' ? 'active' : ''}`}
          >
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
              Attract
            </span>
          </button>
          <button
            onClick={() => setMode('repel')}
            className={`mode-btn ${mode === 'repel' ? 'active' : ''}`}
          >
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
              Repel
            </span>
          </button>
        </div>

        {/* Theme Selector */}
        <div className="glass-panel p-2">
          <div className="text-xs text-gray-400 mb-2 px-1">Theme (fist to cycle)</div>
          <div className="flex flex-wrap gap-1">
            {(Object.keys(COLOR_THEMES) as ColorTheme[]).map((theme) => (
              <button
                key={theme}
                onClick={() => setColorTheme(theme)}
                className={`px-2 py-1 text-xs rounded transition-all ${
                  colorTheme === theme
                    ? 'bg-white/20 ring-1 ring-white/50'
                    : 'hover:bg-white/10'
                }`}
                style={{
                  background: colorTheme === theme
                    ? `linear-gradient(135deg, ${COLOR_THEMES[theme].colors[0]}40, ${COLOR_THEMES[theme].colors[2]}40)`
                    : undefined,
                }}
              >
                {COLOR_THEMES[theme].name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Status Indicator - Top Right */}
      <div className="fixed top-4 right-4 z-50">
        {isLoading ? (
          <div className="status-indicator loading flex items-center gap-2">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Loading...
          </div>
        ) : isDetecting ? (
          <div className="status-indicator detecting flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Tracking
          </div>
        ) : (
          <div className="status-indicator prompt flex items-center gap-2">
            <span className="text-lg">👋</span>
            Show your hands
          </div>
        )}
      </div>

      {/* Keyboard Shortcuts - Bottom Right */}
      <div className="fixed bottom-4 right-4 z-50 shortcuts-panel glass-panel p-4">
        <div className="text-xs text-gray-400 mb-3 uppercase tracking-wider">Keyboard Shortcuts</div>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-gray-300">Toggle Mode</span>
            <span className="shortcut-key">SPACE</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-gray-300">Toggle Camera</span>
            <span className="shortcut-key">V</span>
          </div>
        </div>
      </div>

      {/* Camera Toggle Button - Bottom Left */}
      <div className="fixed bottom-4 left-4 z-50">
        <button
          onClick={() => setShowCamera(!showCamera)}
          className="glass-panel p-3 hover:bg-white/10 transition-colors"
          title={showCamera ? 'Hide camera preview' : 'Show camera preview'}
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {showCamera ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2zM3 3l18 18"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Current Theme Indicator */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
        <div
          className="glass-panel px-4 py-2 text-sm flex items-center gap-2"
          style={{
            background: `linear-gradient(90deg, ${COLOR_THEMES[colorTheme].colors.map((c, i) => `${c}${i === 0 || i === COLOR_THEMES[colorTheme].colors.length - 1 ? '20' : '40'}`).join(', ')})`,
          }}
        >
          <div className="flex gap-1">
            {COLOR_THEMES[colorTheme].colors.slice(0, 5).map((color, i) => (
              <div
                key={i}
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <span className="text-white/80">{COLOR_THEMES[colorTheme].name}</span>
        </div>
      </div>
    </>
  );
}
