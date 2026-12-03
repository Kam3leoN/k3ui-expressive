/** Vite/vitest fallback when sibling `../k3ux` is not checked out. */

export function getSoundFx(_opts?: {
  soundsPath?: string;
}): {
  isMuted: () => boolean;
  setMuted: (_m: boolean) => void;
  attach: (_root?: ParentNode) => void;
  setSoundsPath: (_path: string) => void;
  play: (_name: string, _type?: string) => void;
} {
  return {
    isMuted: () => true,
    setMuted: () => {},
    attach: () => {},
    setSoundsPath: () => {},
    play: () => {},
  };
}

const stubRegistry = {
  isKnown: () => false,
  registerAll: async () => {},
};

if (typeof window !== 'undefined') {
  (window as Window & { K3UX?: { registry?: typeof stubRegistry } }).K3UX = {
    registry: stubRegistry,
  };
}