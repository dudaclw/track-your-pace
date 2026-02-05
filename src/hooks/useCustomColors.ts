import { useEffect, useCallback } from 'react';
import { CustomColors, systemDefaultColors } from '@/types/profile';

// Convert HEX to HSL string (without 'hsl()')
function hexToHsl(hex: string): string {
  // Remove # if present
  hex = hex.replace(/^#/, '');

  // Parse hex values
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  // Return HSL as space-separated values for CSS variables
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

// Calculate relative luminance for contrast checking
function getLuminance(hex: string): number {
  hex = hex.replace(/^#/, '');
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const toLinear = (c: number) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

// Calculate contrast ratio between two colors
export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getLuminance(hex1);
  const l2 = getLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Check if contrast meets WCAG AA requirements (4.5:1 for normal text, 3:1 for large text)
export function hasGoodContrast(foreground: string, background: string): boolean {
  return getContrastRatio(foreground, background) >= 3;
}

// Derive hover state (slightly darker/lighter)
function deriveHoverColor(hsl: string): string {
  const parts = hsl.split(' ');
  const h = parseInt(parts[0]);
  const s = parseInt(parts[1]);
  let l = parseInt(parts[2]);
  
  // Make slightly darker (reduce lightness by 5%)
  l = Math.max(0, l - 5);
  
  return `${h} ${s}% ${l}%`;
}

// Derive pressed state (even darker)
function derivePressedColor(hsl: string): string {
  const parts = hsl.split(' ');
  const h = parseInt(parts[0]);
  const s = parseInt(parts[1]);
  let l = parseInt(parts[2]);
  
  // Make darker (reduce lightness by 10%)
  l = Math.max(0, l - 10);
  
  return `${h} ${s}% ${l}%`;
}

// Determine if foreground should be light or dark based on background
function getForegroundColor(backgroundHex: string): string {
  const luminance = getLuminance(backgroundHex);
  // If background is dark (low luminance), use white text; otherwise use dark text
  return luminance > 0.5 ? '20 14% 15%' : '0 0% 100%';
}

export function useCustomColors(customColors: CustomColors | null | undefined, isDark: boolean) {
  const applyColors = useCallback(() => {
    const root = document.documentElement;
    const defaultPrimary = isDark ? systemDefaultColors.dark.primary : systemDefaultColors.light.primary;
    const defaultIcon = isDark ? systemDefaultColors.dark.icon : systemDefaultColors.light.icon;

    if (customColors?.buttonColor) {
      const hsl = hexToHsl(customColors.buttonColor);
      const foreground = getForegroundColor(customColors.buttonColor);
      
      root.style.setProperty('--primary', hsl);
      root.style.setProperty('--primary-foreground', foreground);
      root.style.setProperty('--ring', hsl);
      root.style.setProperty('--sidebar-primary', hsl);
      root.style.setProperty('--sidebar-primary-foreground', foreground);
      root.style.setProperty('--sidebar-ring', hsl);
      
      // Update gradient with derived colors
      const hoverHsl = deriveHoverColor(hsl);
      root.style.setProperty('--gradient-warm', `linear-gradient(135deg, hsl(${hsl}) 0%, hsl(${hoverHsl}) 100%)`);
    } else {
      root.style.setProperty('--primary', defaultPrimary);
      root.style.setProperty('--primary-foreground', isDark ? '20 14% 8%' : '0 0% 100%');
      root.style.setProperty('--ring', defaultPrimary);
      root.style.setProperty('--sidebar-primary', defaultPrimary);
      root.style.setProperty('--sidebar-primary-foreground', isDark ? '20 14% 8%' : '0 0% 100%');
      root.style.setProperty('--sidebar-ring', defaultPrimary);
      
      // Reset gradient
      if (isDark) {
        root.style.setProperty('--gradient-warm', 'linear-gradient(135deg, hsl(24, 95%, 58%) 0%, hsl(12, 85%, 52%) 100%)');
      } else {
        root.style.setProperty('--gradient-warm', 'linear-gradient(135deg, hsl(24, 95%, 53%) 0%, hsl(12, 85%, 58%) 100%)');
      }
    }

    if (customColors?.iconColor) {
      const hsl = hexToHsl(customColors.iconColor);
      root.style.setProperty('--custom-icon', hsl);
    } else {
      root.style.setProperty('--custom-icon', defaultIcon);
    }
  }, [customColors, isDark]);

  useEffect(() => {
    applyColors();
  }, [applyColors]);

  // Also apply immediately when colors change for preview
  const previewColors = useCallback((colors: CustomColors) => {
    const root = document.documentElement;
    const defaultPrimary = isDark ? systemDefaultColors.dark.primary : systemDefaultColors.light.primary;
    const defaultIcon = isDark ? systemDefaultColors.dark.icon : systemDefaultColors.light.icon;

    if (colors.buttonColor) {
      const hsl = hexToHsl(colors.buttonColor);
      const foreground = getForegroundColor(colors.buttonColor);
      
      root.style.setProperty('--primary', hsl);
      root.style.setProperty('--primary-foreground', foreground);
      root.style.setProperty('--ring', hsl);
      
      const hoverHsl = deriveHoverColor(hsl);
      root.style.setProperty('--gradient-warm', `linear-gradient(135deg, hsl(${hsl}) 0%, hsl(${hoverHsl}) 100%)`);
    } else {
      root.style.setProperty('--primary', defaultPrimary);
      root.style.setProperty('--primary-foreground', isDark ? '20 14% 8%' : '0 0% 100%');
      root.style.setProperty('--ring', defaultPrimary);
      
      if (isDark) {
        root.style.setProperty('--gradient-warm', 'linear-gradient(135deg, hsl(24, 95%, 58%) 0%, hsl(12, 85%, 52%) 100%)');
      } else {
        root.style.setProperty('--gradient-warm', 'linear-gradient(135deg, hsl(24, 95%, 53%) 0%, hsl(12, 85%, 58%) 100%)');
      }
    }

    if (colors.iconColor) {
      const hsl = hexToHsl(colors.iconColor);
      root.style.setProperty('--custom-icon', hsl);
    } else {
      root.style.setProperty('--custom-icon', defaultIcon);
    }
  }, [isDark]);

  return { previewColors };
}

// Validate hex color
export function isValidHex(hex: string): boolean {
  return /^#?[0-9A-Fa-f]{6}$/.test(hex);
}

// Normalize hex (ensure # prefix)
export function normalizeHex(hex: string): string {
  hex = hex.replace(/^#/, '');
  return `#${hex.toUpperCase()}`;
}
