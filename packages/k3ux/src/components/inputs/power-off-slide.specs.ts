/**
 * Power-off slide — drag thumb past threshold to confirm.
 */

export const PowerOffSlideSpecs = {
  defaultDuration: 2000,
  defaultLabel: 'Slide to power off',
  defaultShuttingDown: 'Shutting down…',
  slideThreshold: 160,
  slideMaxDistance: 168,
  thumbSize: 48,
  trackHeight: 56,
  accessibility: {
    role: 'slider' as const,
  },
} as const;
