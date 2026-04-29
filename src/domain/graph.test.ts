import { describe, expect, it } from 'vitest';
import { MOCK_JOURNEY_GRAPH } from '../data/fixtures';
import type { JourneyForm } from '../types';
import { getUpstreamForms } from './graph';

describe('getUpstreamForms', () => {
  it('returns direct and transitive ancestors with distances', () => {
    const upstream = getUpstreamForms(MOCK_JOURNEY_GRAPH.forms, MOCK_JOURNEY_GRAPH.edges, 'form-d');

    expect(upstream).toEqual([
      expect.objectContaining({
        form: expect.objectContaining({ id: 'form-b' }),
        distance: 1,
      }),
      expect.objectContaining({
        form: expect.objectContaining({ id: 'form-a' }),
        distance: 2,
      }),
    ]);
  });

  it('returns each ancestor only once in a diamond graph', () => {
    const forms: JourneyForm[] = [
      { id: 'form-a', name: 'Form A', description: '', fields: [], prefillEnabled: true, prefill: {} },
      { id: 'form-b', name: 'Form B', description: '', fields: [], prefillEnabled: true, prefill: {} },
      { id: 'form-c', name: 'Form C', description: '', fields: [], prefillEnabled: true, prefill: {} },
      { id: 'form-d', name: 'Form D', description: '', fields: [], prefillEnabled: true, prefill: {} },
    ];
    const edges = [
      { from: 'form-a', to: 'form-b' },
      { from: 'form-a', to: 'form-c' },
      { from: 'form-b', to: 'form-d' },
      { from: 'form-c', to: 'form-d' },
    ];

    const upstream = getUpstreamForms(forms, edges, 'form-d');

    expect(upstream).toEqual([
      expect.objectContaining({ form: expect.objectContaining({ id: 'form-b' }), distance: 1 }),
      expect.objectContaining({ form: expect.objectContaining({ id: 'form-c' }), distance: 1 }),
      expect.objectContaining({ form: expect.objectContaining({ id: 'form-a' }), distance: 2 }),
    ]);
  });

  it('returns an empty list when a form has no upstream dependencies', () => {
    expect(getUpstreamForms(MOCK_JOURNEY_GRAPH.forms, MOCK_JOURNEY_GRAPH.edges, 'form-a')).toEqual([]);
  });
});
