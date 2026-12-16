import { describe, expect, it } from 'vitest';
import {
  createSliderState,
  reduceSlider,
  sliderFraction,
  sliderValueFromFraction,
  snapSliderValue,
  SLIDER_PAGE_STEPS,
} from '../../src/components/inputs/slider.state.js';

describe('slider state (Compose SliderState / slideOnKeyEvents)', () => {
  it('snaps to the step grid', () => {
    const bounds = { min: 0, max: 100, step: 10 };
    expect(snapSliderValue(14, bounds)).toBe(10);
    expect(snapSliderValue(16, bounds)).toBe(20);
    expect(snapSliderValue(-5, bounds)).toBe(0);
  });

  it('round-trips fraction ↔ value', () => {
    const s = createSliderState({ min: 0, max: 100, step: 1 });
    expect(sliderFraction(50, s)).toBe(0.5);
    expect(sliderValueFromFraction(0.5, s)).toBe(50);
  });

  it('steps and pages from the keyboard model', () => {
    let s = createSliderState({ value: 40, step: 5 });
    s = reduceSlider(s, { type: 'step', delta: 5 });
    expect(s.value).toBe(45);
    s = reduceSlider(s, { type: 'page', direction: 1 });
    expect(s.value).toBe(45 + 5 * SLIDER_PAGE_STEPS);
  });

  it('Home / End hit the edges', () => {
    const s = createSliderState({ value: 40, min: 0, max: 100 });
    expect(reduceSlider(s, { type: 'edge', to: 'min' }).value).toBe(0);
    expect(reduceSlider(s, { type: 'edge', to: 'max' }).value).toBe(100);
  });

  it('ignores input when disabled', () => {
    const s = createSliderState({ value: 10, disabled: true });
    expect(reduceSlider(s, { type: 'step', delta: 1 }).value).toBe(10);
  });

  it('keeps range start ≤ end while dragging', () => {
    let s = createSliderState({
      range: true,
      valueStart: 20,
      valueEnd: 80,
      activeHandle: 'start',
    });
    s = reduceSlider(s, { type: 'drag-start', handle: 'start' });
    s = reduceSlider(s, { type: 'drag', fraction: 0.9 });
    expect(s.valueStart).toBeLessThanOrEqual(s.valueEnd);
  });
});
