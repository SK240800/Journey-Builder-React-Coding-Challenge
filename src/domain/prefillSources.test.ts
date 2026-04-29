import { describe, expect, it } from 'vitest';
import { MOCK_JOURNEY_GRAPH } from '../data/fixtures';
import { getUpstreamForms } from './graph';
import { getAvailableSourceSections } from './prefillSources';

describe('getAvailableSourceSections', () => {
  it('groups options by direct, transitive, and global data sources', () => {
    const formsById = new Map(MOCK_JOURNEY_GRAPH.forms.map((form) => [form.id, form]));
    const upstreamForms = getUpstreamForms(MOCK_JOURNEY_GRAPH.forms, MOCK_JOURNEY_GRAPH.edges, 'form-d');

    const sections = getAvailableSourceSections(
      {
        formsById,
        targetFormId: 'form-d',
        globalGroups: MOCK_JOURNEY_GRAPH.globalGroups,
        upstreamForms,
      },
      ['dependency', 'global'],
    );

    expect(sections.map((section) => section.id)).toEqual([
      'direct-dependencies',
      'transitive-dependencies',
      'global-data',
    ]);
    expect(sections[0].groups[0]?.label).toBe('Form B');
    expect(sections[1].groups[0]?.label).toBe('Form A');
    expect(sections[2].groups.map((group) => group.label)).toContain('Action Properties');
  });
});
