'use client';

import { ReactNode, useEffect } from 'react';

// Color utility functions
function hexToHSL(H: string): [number, number, number] {
  let r = 0, g = 0, b = 0;
  if (H.length === 4) {
    r = parseInt(H[1] + H[1], 16);
    g = parseInt(H[2] + H[2], 16);
    b = parseInt(H[3] + H[3], 16);
  } else if (H.length === 7) {
    r = parseInt(H[1] + H[2], 16);
    g = parseInt(H[3] + H[4], 16);
    b = parseInt(H[5] + H[6], 16);
  }
  r /= 255;
  g /= 255;
  b /= 255;
  const cmin = Math.min(r, g, b);
  const cmax = Math.max(r, g, b);
  const delta = cmax - cmin;
  let h = 0, s = 0, l = (cmax + cmin) / 2;
  if (delta !== 0) {
    h = cmax === r ? ((g - b) / delta) % 6 :
        cmax === g ? (b - r) / delta + 2 :
            (r - g) / delta + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
    s = delta / (1 - Math.abs(2 * l - 1));
  }
  s = +(s * 100).toFixed(1);
  l = +(l * 100).toFixed(1);
  return [h, s, l];
}

function hsl(h: number, s: number, l: number): string {
  return `hsl(${h}, ${s}%, ${l}%)`;
}

function generatePalette(h: number, s: number, l: number) {
  return {
    50: hsl(h, s, Math.min(l + 45, 95)),
    100: hsl(h, s, Math.min(l + 35, 90)),
    200: hsl(h, s, Math.min(l + 25, 80)),
    300: hsl(h, s, Math.min(l + 15, 70)),
    400: hsl(h, s, Math.min(l + 7, 60)),
    500: hsl(h, s, l),
    600: hsl(h, s, Math.max(l - 7, 5)),
    700: hsl(h, s, Math.max(l - 15, 5)),
    800: hsl(h, s, Math.max(l - 25, 3)),
    900: hsl(h, s, Math.max(l - 35, 2))
  };
}

function generatePaletteFromHex(hex: string) {
  const [h, s, l] = hexToHSL(hex);
  return generatePalette(h, s, l);
}

function applyColors(colors: Record<string, any>) {
  const root = document.documentElement;
  Object.entries(colors).forEach(([key, value]) => {
    const baseName = key.replace('_color', '');
    const cssVar = `--apicolor-${baseName}`;
    root.style.setProperty(cssVar, value);
    
    if (key.endsWith('_color') && typeof value === 'string' && value.startsWith('#')) {
      const shades = generatePaletteFromHex(value);
      Object.entries(shades).forEach(([step, shade]) => {
        root.style.setProperty(`--apicolor-${baseName}_${step}`, shade);
      });
    }
  });
  // Mark colors as loaded
  document.documentElement.setAttribute('data-colors-loaded', 'true');
}

interface ThemeColorProviderProps {
  children: ReactNode;
}

export default function ThemeColorProvider({ children }: ThemeColorProviderProps) {
  // Inject CSS for hiding content until colors are loaded
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const styleId = 'theme-color-provider-style';
    if (document.getElementById(styleId)) return; // Already injected
    
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      html:not([data-colors-loaded]) body {
        visibility: hidden;
        opacity: 0;
      }
      html[data-colors-loaded] body {
        visibility: visible;
        opacity: 1;
        transition: opacity 0.2s ease-in;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      const existingStyle = document.getElementById(styleId);
      if (existingStyle) {
        existingStyle.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const CACHE_KEY = 'color_settings_cache';
    const CACHE_DURATION = 3 * 60 * 60 * 1000; // 3 hours
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '';

    try {
      // Check for existing cache first
      const cached = localStorage.getItem(CACHE_KEY);
      let colorsToApply = null;

      if (cached) {
        try {
          const cachedData = JSON.parse(cached);
          const now = Date.now();
          const isExpired = now - cachedData.timestamp > CACHE_DURATION;

          if (!isExpired && cachedData.colors) {
            colorsToApply = cachedData.colors;
          }
        } catch (e) {
          // Invalid cache data
        }
      }

      // Apply cached colors immediately if available
      if (colorsToApply) {
        applyColors(colorsToApply);
      } else if (API_BASE_URL) {
        // Fetch from API and wait for response before showing content
        fetch(`${API_BASE_URL}/settings`)
          .then((response) => response.json())
          .then((data) => {
            const colors = data?.data?.settings;
            if (colors) {
              // Cache the colors
              try {
                const cachedData = {
                  colors: colors,
                  timestamp: Date.now()
                };
                localStorage.setItem(CACHE_KEY, JSON.stringify(cachedData));
              } catch (e) {
                // localStorage might be unavailable
              }

              // Apply the colors
              applyColors(colors);
            } else {
              // No colors from API, show content anyway
              document.documentElement.setAttribute('data-colors-loaded', 'true');
            }
          })
          .catch((err) => {
            console.error('Failed to fetch colors:', err);
            // On error, show content anyway
            document.documentElement.setAttribute('data-colors-loaded', 'true');
          });
      } else {
        // No API URL, show content immediately
        document.documentElement.setAttribute('data-colors-loaded', 'true');
      }
    } catch (e) {
      // On any error, show content anyway
      document.documentElement.setAttribute('data-colors-loaded', 'true');
    }
  }, []);

  return <>{children}</>;
}

