# Changelog — k3ux

## Unreleased

## 0.3.2 — 2026-12-14

- `k3-thumbs` refinements (styles / API polish)

## 0.3.1 — 2026-12-12 (first npm)

- First public release as `@kam3leon/k3ux` (unscoped `k3ux` blocked — too similar to existing names).
- Same contents as the staged/unpublished 0.3.0 attempt.

## 0.3.0 — 2026-12-12 (staged / unpublished)
- Components: swipe-deck, photo-stack, orb-face, scroll-picker, charts, QR, sound-fx,
  confetti / snow / firework / sparkle / halftone / parallax, holo / lenticular / scratch cards,
  countdown, marquee, rating, thumbs, signature, masonry, iso-filter, text-bounce / scramble,
  icons-burst.
- Removed `k3-audio-player` and `k3-music-toggle` (not general UI primitives).
- Removed demo-only `k3-emoji-reaction`, `k3-power-off-slide`, and `k3-swap-panel`.
- `k3-scroll-picker` uses peer `k3ui` `k3-scroll-wheel`.
- `k3-chart`: recreates chart + resize observer after DOM moves.
- `k3-voice-ring` / orb-face: no negative-radius first frame before `start()`.
- Monorepo: lives in `packages/k3ux` beside k3ui; still published on its own.
- `k3-parallax`: `lockMs` typed as `number`.

## 0.2.2

- See the history of the former `Kam3leoN/k3ux-expressive` repository.
