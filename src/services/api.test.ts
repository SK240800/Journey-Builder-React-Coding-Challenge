import { describe, expect, it } from 'vitest';
import { normalizeJourneyGraph } from './api';

const ACTION_BLUEPRINT_GRAPH_SAMPLE = {
  blueprint_id: 'bp_123',
  blueprint_name: 'Customer Onboarding',
  version_id: 'bpv_123',
  version_number: 'v1',
  version_notes: 'Initial draft',
  tenant_id: '1',
  status: 'draft',
  branches: [],
  triggers: [],
  nodes: [
    {
      id: 'form-a-node',
      type: 'form',
      data: {
        component_key: 'form-a-node',
        component_type: 'form',
        component_id: 'form-definition-shared',
        name: 'Form A',
        input_mapping: {},
      },
    },
    {
      id: 'form-b-node',
      type: 'form',
      data: {
        component_key: 'form-b-node',
        component_type: 'form',
        component_id: 'form-definition-branch',
        name: 'Form B',
        input_mapping: {},
      },
    },
    {
      id: 'form-d-node',
      type: 'form',
      data: {
        component_key: 'form-d-node',
        component_type: 'form',
        component_id: 'form-definition-shared',
        name: 'Form D',
        input_mapping: {},
      },
    },
  ],
  edges: [
    { source: 'form-a-node', target: 'form-b-node' },
    { source: 'form-b-node', target: 'form-d-node' },
  ],
  forms: [
    {
      id: 'form-definition-shared',
      name: 'test form',
      description: 'Shared definition',
      is_reusable: true,
      field_schema: {
        type: 'object',
        properties: {
          dynamic_checkbox_group: {
            avantos_type: 'checkbox-group',
            type: 'array',
          },
          button: {
            avantos_type: 'button',
            type: 'object',
          },
          email: {
            avantos_type: 'short-text',
            format: 'email',
            type: 'string',
          },
        },
      },
      ui_schema: {
        type: 'VerticalLayout',
        elements: [
          { type: 'Control', scope: '#/properties/dynamic_checkbox_group', label: 'Dynamic Checkbox Group' },
          { type: 'Button', scope: '#/properties/button', label: 'Button' },
          { type: 'Control', scope: '#/properties/email', label: 'Email' },
        ],
      },
    },
    {
      id: 'form-definition-branch',
      name: 'test form',
      description: 'Branch definition',
      is_reusable: false,
      field_schema: {
        type: 'object',
        properties: {
          dynamic_object: {
            avantos_type: 'object-enum',
            type: 'object',
          },
          multi_select: {
            avantos_type: 'multi-select',
            type: 'array',
          },
        },
      },
      ui_schema: {
        type: 'VerticalLayout',
        elements: [
          { type: 'Control', scope: '#/properties/dynamic_object', label: 'Dynamic Object' },
          { type: 'Control', scope: '#/properties/multi_select', label: 'Multi Select' },
        ],
      },
    },
  ],
};

describe('normalizeJourneyGraph', () => {
  it('joins graph nodes to reusable form definitions from the challenge server payload', () => {
    const graph = normalizeJourneyGraph(ACTION_BLUEPRINT_GRAPH_SAMPLE);

    expect(graph.forms.map((form) => form.name)).toEqual(['Form A', 'Form B', 'Form D']);
    expect(graph.edges).toEqual([
      { from: 'form-a-node', to: 'form-b-node' },
      { from: 'form-b-node', to: 'form-d-node' },
    ]);
    expect(graph.forms.find((form) => form.name === 'Form A')?.fields).toEqual([
      expect.objectContaining({ id: 'dynamic_checkbox_group', label: 'dynamic_checkbox_group', type: 'checkbox-group' }),
      expect.objectContaining({ id: 'button', label: 'button', type: 'button' }),
      expect.objectContaining({ id: 'email', label: 'email', type: 'email' }),
    ]);
    expect(graph.forms.find((form) => form.name === 'Form B')?.fields).toEqual([
      expect.objectContaining({ id: 'dynamic_object', label: 'dynamic_object', type: 'object' }),
      expect.objectContaining({ id: 'multi_select', label: 'multi_select', type: 'multiselect' }),
    ]);
    expect(graph.globalGroups).toHaveLength(2);
  });
});
