# Firework engine

Canvas fireworks simulation vendored in this package as an independent TypeScript
adaptation (no external fireworks npm dependency).

Stage / settings chrome from the classic demo UI were removed; control is API-only.

Sound defaults to embedded / self-hosted **MP3 samples** (lazy-loaded when sound
is on). `sound-mode="synth"` remains an optional size trade-off.
