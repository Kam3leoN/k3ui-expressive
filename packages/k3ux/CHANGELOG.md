# Changelog — k3ux

## 0.3.0

- New components: `k3-emoji-reaction`, `k3-swipe-deck`, `k3-photo-stack`, `k3-price-flow`,
  `k3-power-off-slide`, `k3-music-toggle`, `k3-swap-panel`, `k3-number-animation`, `k3-orb-face`
- Playground docs + unit tests for the new set

## Unreleased

- Moved into the k3-expressive monorepo (`packages/k3ux`), next to k3ui. Still published on
  its own as `k3ux`; `k3ui` stays a peer dependency.
- `k3-parallax`: `lockMs` is typed `number` (was the literal of its default).
- Peer typings: `observeFloatingChromeInset` / `FloatingChromeInsetObserver` added to
  `types/k3ui-peer.d.ts` (used by `k3-audio-player`).

## 0.2.2

- See the history of the former `Kam3leoN/k3ux-expressive` repository.
