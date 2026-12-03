# Motion

Use this reference when specifying transitions, feedback, shape morphing, or expressive animation.

## Purpose

Motion must communicate.

Use it to: - connect origin and destination, - explain hierarchy changes, - acknowledge input, - reveal or hide content, - preserve continuity during navigation, - preserve continuity during adaptive layout changes.

## Rules

- Prefer Material motion schemes/tokens when available.
- Keep repeated utility interactions quick and unobtrusive.
- Reserve stronger spring or shape motion for moments that benefit from it.
- Do not animate everything.
- Do not delay task completion for spectacle.
- Do not make motion the only explanation of state.
- Respect reduced-motion preferences.
- Keep spatial transitions consistent with the interface’s navigation model.

## M3 Expressive motion

Expressive motion may add personality through spring behavior, shape changes, or stronger transitions, but it should still explain: - what changed, - where content came from, - what the user’s action affected.

If removing the animation makes the interaction incomprehensible, the static states are under-designed.

## Allowed: marketing / home CTA hover morphs

Do **not** strip these when auditing or “simplifying” k3ui playground home CTAs (`.home-about__profile` / `.home-about__support`):

- **Shape rotate** — cookie/flower (or similar clip) turns ~+80° on hover/focus; inner glyph/avatar counter-rotates ~−80° so the face/icon stays upright.
- **Arrow shoot** — `north_east` (or equivalent) exits NE then re-enters (finite keyframes, not infinite loop).
- **Pill → softer square** — button/`go` chip radius morph on hover is intentional Expressive feedback.

Rules for these moments:

1. Keep them behind `@media (hover: hover) and (pointer: fine)` (or equivalent pointer-fine gating).
2. Honor `prefers-reduced-motion` **and** `html[data-k3-reduce-motion]` (disable transform/animation, keep static affordance).
3. Use **descendant** selectors (`.cta:hover .shape`), never compound same-element typos (`.cta:hover.shape`) that silently kill the effect.
4. Prefer motion tokens (`--k3-sys-motion-*`) for duration/easing when available.

These are permitted Expressive **delight + affordance** on sparse marketing CTAs — they are **not** the anti-pattern “decorative shape morph on every control.”

## Review questions

- What information does this animation communicate?
- Is the duration proportional to frequency and importance?
- Does reduced motion preserve meaning?
- Does motion preserve spatial continuity?
