import type { GlobalDataGroup, JourneyGraphResponse } from '../types';

export const DEFAULT_GLOBAL_GROUPS: GlobalDataGroup[] = [
  {
    id: 'action-properties',
    label: 'Action Properties',
    fields: [
      { id: 'journey_started_at', label: 'journey_started_at', type: 'date' },
      { id: 'submission_channel', label: 'submission_channel', type: 'select' },
      { id: 'service_tier', label: 'service_tier', type: 'select' },
    ],
  },
  {
    id: 'client-organization',
    label: 'Client Organisation Properties',
    fields: [
      { id: 'client_name', label: 'client_name', type: 'text' },
      { id: 'region', label: 'region', type: 'select' },
      { id: 'preferred_language', label: 'preferred_language', type: 'select' },
    ],
  },
];

export const MOCK_JOURNEY_GRAPH: JourneyGraphResponse = {
  forms: [
    {
      id: 'form-a',
      name: 'Form A',
      description: 'Initial client intake and identity capture.',
      prefillEnabled: true,
      fields: [
        { id: 'name', label: 'name', type: 'text' },
        { id: 'email', label: 'email', type: 'email' },
        { id: 'client_id', label: 'id', type: 'text' },
        { id: 'preferred_language', label: 'preferred_language', type: 'select' },
      ],
      prefill: {},
    },
    {
      id: 'form-b',
      name: 'Form B',
      description: 'Suitability checks and intermediate service details.',
      prefillEnabled: true,
      fields: [
        { id: 'completed_at', label: 'completed_at', type: 'date' },
        { id: 'button', label: 'button', type: 'text' },
        { id: 'dynamic_checkbox_group', label: 'dynamic_checkbox_group', type: 'checkbox-group' },
        { id: 'dynamic_object', label: 'dynamic_object', type: 'object' },
        { id: 'email', label: 'email', type: 'email' },
        { id: 'id', label: 'id', type: 'text' },
        { id: 'multi_select', label: 'multi_select', type: 'multiselect' },
        { id: 'name', label: 'name', type: 'text' },
      ],
      prefill: {
        email: {
          sourceProviderId: 'dependency',
          sourceProviderLabel: 'Dependency forms',
          sourceGroupId: 'form-a',
          sourceGroupLabel: 'Form A',
          sourceFieldId: 'email',
          sourceFieldLabel: 'email',
          sourceFieldType: 'email',
          pathLabel: 'Form A.email',
        },
      },
    },
    {
      id: 'form-c',
      name: 'Form C',
      description: 'Advisory profile and risk calibration.',
      prefillEnabled: true,
      fields: [
        { id: 'advisor_name', label: 'advisor_name', type: 'text' },
        { id: 'client_segment', label: 'client_segment', type: 'select' },
        { id: 'risk_tolerance', label: 'risk_tolerance', type: 'select' },
        { id: 'notes', label: 'notes', type: 'text' },
      ],
      prefill: {},
    },
    {
      id: 'form-d',
      name: 'Form D',
      description: 'Prefill review for downstream servicing inputs.',
      prefillEnabled: true,
      fields: [
        { id: 'dynamic_checkbox_group', label: 'dynamic_checkbox_group', type: 'checkbox-group' },
        { id: 'dynamic_object', label: 'dynamic_object', type: 'object' },
        { id: 'email', label: 'email', type: 'email' },
        { id: 'client_segment', label: 'client_segment', type: 'select' },
        { id: 'routing_preference', label: 'routing_preference', type: 'text' },
      ],
      prefill: {
        email: {
          sourceProviderId: 'dependency',
          sourceProviderLabel: 'Dependency forms',
          sourceGroupId: 'form-a',
          sourceGroupLabel: 'Form A',
          sourceFieldId: 'email',
          sourceFieldLabel: 'email',
          sourceFieldType: 'email',
          pathLabel: 'Form A.email',
        },
      },
    },
    {
      id: 'form-e',
      name: 'Form E',
      description: 'Final review and relationship handoff.',
      prefillEnabled: true,
      fields: [
        { id: 'kickoff_date', label: 'kickoff_date', type: 'date' },
        { id: 'relationship_owner', label: 'relationship_owner', type: 'text' },
        { id: 'client_segment', label: 'client_segment', type: 'select' },
      ],
      prefill: {
        relationship_owner: {
          sourceProviderId: 'dependency',
          sourceProviderLabel: 'Dependency forms',
          sourceGroupId: 'form-c',
          sourceGroupLabel: 'Form C',
          sourceFieldId: 'advisor_name',
          sourceFieldLabel: 'advisor_name',
          sourceFieldType: 'text',
          pathLabel: 'Form C.advisor_name',
        },
      },
    },
  ],
  edges: [
    { from: 'form-a', to: 'form-b' },
    { from: 'form-a', to: 'form-c' },
    { from: 'form-b', to: 'form-d' },
    { from: 'form-c', to: 'form-e' },
  ],
  globalGroups: DEFAULT_GLOBAL_GROUPS,
  sourceProviderIds: ['dependency', 'global'],
};
