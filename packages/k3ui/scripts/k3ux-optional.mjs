/**
 * No-op — UX sources are always present in this package after the k3ux merge.
 * Kept so existing Vite plugin lists do not break.
 */
export function k3uxOptional() {
  return {
    name: 'k3ux-optional',
    resolveId() {
      return null;
    },
  };
}
