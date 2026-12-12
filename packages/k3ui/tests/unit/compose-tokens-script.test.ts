import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import {
  TOKENS_DIR,
  camel,
  extractTokens,
  kebab,
  parseTokenFile,
  toTsModule,
} from '../../scripts/compose-tokens.mjs';

/* Fixtures mirror androidx generated token files (format of VERSION 41.x). */
const BUTTON = `/*
 * Copyright 2021 The Android Open Source Project
 */
// VERSION: 41.1.19
// GENERATED CODE - DO NOT MODIFY BY HAND

package androidx.compose.material3.tokens

import androidx.compose.ui.unit.dp

internal object DemoButtonTokens {
    // References
    inline val ContainerColor: ColorToken
        get() = ColorSchemeKeyTokens.Primary

    // TODO(b/588071802): This value is outdated, but updating it is a breaking visual change
    inline val DisabledLabelTextColor: ColorToken
        get() = ColorSchemeKeyTokens.OnSurfaceVariant

    inline val ContainerShape: ShapeToken
        get() = ShapeKeyTokens.CornerExtraLargeTop

    inline val LabelText: TypographyToken
        get() = TypographyKeyTokens.LabelLarge

    // Values
    inline val ContainerHeight: androidx.compose.ui.unit.Dp
        get() = 40.0.dp

    inline val LeadingSpace: androidx.compose.ui.unit.Dp
        get() = MeasurementTokens.Space200

    inline val ContainerElevation: androidx.compose.ui.unit.Dp
        get() = ElevationTokens.Level1

    inline val IndicatorShape: Shape
        get() = RoundedCornerShape(3.0.dp)

    inline val LabelTracking: androidx.compose.ui.unit.TextUnit
        get() = 0.25.sp
}
`;

const MEASUREMENT = `// VERSION: 41.1.19
internal object MeasurementTokens {
    inline val Space200: androidx.compose.ui.unit.Dp
        get() = 16.0.dp
}
`;

const ELEVATION = `// VERSION: 41.1.19
internal object ElevationTokens {
    inline val Level1: androidx.compose.ui.unit.Dp
        get() = 1.0.dp
}
`;

const STATE = `// VERSION: 41.1.19
internal object DemoStateTokens {
    const val HoverOpacity = 0.08f
    const val DurationMedium2 = 300.0
    inline val EasingEmphasized: CubicBezierEasing
        get() =
            CubicBezierEasing(
                0.2f,
                0.0f,
                0.0f,
                1.0f
            )
    val Scrim = Color(0x52000000)
}
`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'k3-compose-tokens-'));
const androidx = path.join(tmp, 'androidx');
const tokensDir = path.join(androidx, TOKENS_DIR);
fs.mkdirSync(tokensDir, { recursive: true });
fs.writeFileSync(path.join(tokensDir, 'DemoButtonTokens.kt'), BUTTON);
fs.writeFileSync(path.join(tokensDir, 'MeasurementTokens.kt'), MEASUREMENT);
fs.writeFileSync(path.join(tokensDir, 'ElevationTokens.kt'), ELEVATION);
fs.writeFileSync(path.join(tokensDir, 'DemoStateTokens.kt'), STATE);
/* A K3ui root with a couple of token definitions (shape -top missing on purpose). */
const k3Root = path.join(tmp, 'k3ui');
fs.mkdirSync(path.join(k3Root, 'src/tokens'), { recursive: true });
fs.writeFileSync(
  path.join(k3Root, 'src/tokens/_demo.scss'),
  ':root { --k3-sys-color-primary: #000; --k3-sys-color-on-surface-variant: #111; --k3-sys-spacing-space200: 1rem; --k3-sys-elevation-level1: none; --k3-sys-typescale-label-large-size: 1rem; }',
);

afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe('compose-tokens — naming', () => {
  it('kebab / camel without Kotlin casing leaks', () => {
    expect(kebab('CornerExtraLargeTop')).toBe('corner-extra-large-top');
    expect(kebab('Space200')).toBe('space200');
    expect(kebab('OnSurfaceVariant')).toBe('on-surface-variant');
    expect(kebab('Level1')).toBe('level1');
    expect(camel('ContainerColor')).toBe('containerColor');
  });
});

describe('compose-tokens — parse', () => {
  it('reads VERSION, getters, const vals, multi-line calls and outdated markers', () => {
    const parsed = parseTokenFile(BUTTON);
    expect(parsed.name).toBe('DemoButtonTokens');
    expect(parsed.version).toBe('41.1.19');
    expect(parsed.props.map((p) => p.name)).toContain('ContainerHeight');
    expect(parsed.props.find((p) => p.name === 'DisabledLabelTextColor')?.outdated).toBe(true);
    expect(parsed.props.find((p) => p.name === 'ContainerColor')?.outdated).toBe(false);
    const state = parseTokenFile(STATE);
    expect(state.props.find((p) => p.name === 'EasingEmphasized')?.expr).toBe(
      'CubicBezierEasing(0.2f,0.0f,0.0f,1.0f)',
    );
    expect(state.props.find((p) => p.name === 'HoverOpacity')?.expr).toBe('0.08f');
  });
});

describe('compose-tokens — resolve to K3ui CSS', () => {
  const { objects } = extractTokens({
    androidx,
    objects: ['DemoButtonTokens', 'DemoStateTokens'],
    k3Root,
  });
  const button = Object.fromEntries(objects[0]!.props.map((p) => [p.key, p]));
  const state = Object.fromEntries(objects[1]!.props.map((p) => [p.key, p]));

  it('color roles → --k3-sys-color-*', () => {
    expect(button.ContainerColor!.value).toMatchObject({
      kind: 'color',
      role: 'primary',
      css: 'var(--k3-sys-color-primary)',
    });
  });

  it('dp / sp → rem; measurement + elevation keep their K3ui tokens', () => {
    expect(button.ContainerHeight!.value).toMatchObject({ kind: 'length', dp: 40, css: '2.5rem' });
    expect(button.LabelTracking!.value).toMatchObject({ css: '0.015625rem' });
    expect(button.LeadingSpace!.value).toMatchObject({
      dp: 16,
      css: 'var(--k3-sys-spacing-space200)',
    });
    expect(button.ContainerElevation!.value).toMatchObject({
      kind: 'elevation',
      level: 1,
      css: 'var(--k3-sys-elevation-level1)',
    });
    expect(button.IndicatorShape!.value).toMatchObject({ kind: 'radius', css: '0.1875rem' });
  });

  it('flags tokens K3ui does not define yet', () => {
    expect(button.ContainerShape!.value.missing).toBe('--k3-sys-shape-corner-extra-large-top');
    expect(button.LabelText!.value).toMatchObject({
      kind: 'typescale',
      css: '--k3-sys-typescale-label-large',
    });
    expect(button.LabelText!.value.missing).toBeUndefined();
  });

  it('numbers, easings and ARGB colors', () => {
    expect(state.HoverOpacity!.value).toEqual({ kind: 'number', value: 0.08 });
    expect(state.DurationMedium2!.value).toEqual({ kind: 'number', value: 300 });
    expect(state.EasingEmphasized!.value).toEqual({
      kind: 'easing',
      css: 'cubic-bezier(0.2, 0, 0, 1)',
    });
    expect(state.Scrim!.value).toEqual({ kind: 'color', css: '#00000052' });
  });

  it('TS module: camelCase keys, CSS values, provenance + review notes', () => {
    const ts = toTsModule(objects, { commit: 'c475589af9bd' });
    expect(ts).toContain('@source androidx compose/material3 tokens @ c475589af9bd');
    expect(ts).toContain('export const demoButtonTokens = {');
    expect(ts).toContain('containerHeight: "2.5rem",');
    expect(ts).toContain('hoverOpacity: 0.08,');
    expect(ts).toMatch(/disabledLabelTextColor: .*outdated in Compose on purpose/);
    expect(ts).toMatch(/containerShape: .*not in K3ui tokens/);
    /* No Kotlin vocabulary in the generated keys */
    expect(ts).not.toMatch(/\b\w*Dp\b\s*:/);
    expect(ts).toContain('} as const;');
  });
});
