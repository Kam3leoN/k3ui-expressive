/**
 * OBSOLETE — do not run.
 *
 * An earlier aggressive scrub stripped empty `()` and this repairer tried to
 * put them back. Re-running it against healthy sources produces `()(): void =>`
 * / `(args)(): void =>` corruption. Prefer `git checkout` for damaged files.
 *
 * Kept only so historical notes / the competitor-citation allowlist stay valid.
 */
console.error(
  'repair-empty-parens.mjs is obsolete and unsafe — aborting. Use git restore.',
);
process.exit(1);
