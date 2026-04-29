import { DEFAULT_GLOBAL_GROUPS, MOCK_JOURNEY_GRAPH } from '../data/fixtures';
import type {
  FieldType,
  FormField,
  FormPrefillMapping,
  GlobalDataGroup,
  JourneyEdge,
  JourneyForm,
  JourneyGraphLoadResult,
  JourneyGraphResponse,
} from '../types';

const DEFAULT_TENANT_ID = '1';
const DEFAULT_ACTION_BLUEPRINT_ID = 'bp_demo';

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, '');
}

function extractGraphPath(baseUrl: string) {
  const normalized = trimTrailingSlash(baseUrl);

  if (/\/actions\/blueprints\//.test(normalized)) {
    return normalized.endsWith('/graph') ? [normalized] : [`${normalized}/graph`];
  }

  const tenantId = import.meta.env.VITE_TENANT_ID?.trim() || DEFAULT_TENANT_ID;
  const actionBlueprintId = import.meta.env.VITE_ACTION_BLUEPRINT_ID?.trim() || DEFAULT_ACTION_BLUEPRINT_ID;
  const blueprintVersionId = import.meta.env.VITE_BLUEPRINT_VERSION_ID?.trim();
  const basePath = `${normalized}/api/v1/${encodeURIComponent(tenantId)}/actions/blueprints/${encodeURIComponent(actionBlueprintId)}`;

  return blueprintVersionId
    ? [`${basePath}/${encodeURIComponent(blueprintVersionId)}/graph`, `${basePath}/graph`]
    : [`${basePath}/graph`];
}

function resolveEndpointCandidates() {
  if (import.meta.env.VITE_JOURNEY_GRAPH_URL) {
    return [import.meta.env.VITE_JOURNEY_GRAPH_URL];
  }

  if (import.meta.env.VITE_API_BASE_URL) {
    return extractGraphPath(import.meta.env.VITE_API_BASE_URL);
  }

  return [];
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown, fallback: string) {
  return typeof value === 'string' && value.trim().length > 0 ? value : fallback;
}

function normalizeLegacyFieldType(value: unknown): FieldType {
  switch (value) {
    case 'email':
    case 'date':
    case 'button':
    case 'checkbox-group':
    case 'object':
    case 'select':
    case 'multiselect':
      return value;
    default:
      return 'text';
  }
}

function normalizeField(rawField: unknown): FormField {
  if (!isObject(rawField)) {
    return {
      id: 'unknown-field',
      label: 'unknown_field',
      type: 'text',
    };
  }

  const rawId = rawField.id ?? rawField.key ?? rawField.name;
  const label = readString(rawField.label ?? rawField.name ?? rawId, 'unnamed_field');

  return {
    id: readString(rawId, label),
    label,
    type: normalizeLegacyFieldType(rawField.type),
    description: typeof rawField.description === 'string' ? rawField.description : undefined,
  };
}

function normalizePrefillEntry(rawEntry: unknown): FormPrefillMapping | null {
  if (!isObject(rawEntry)) {
    return null;
  }

  const sourceProviderId = readString(rawEntry.sourceProviderId ?? rawEntry.providerId, 'dependency');
  const sourceProviderLabel = readString(rawEntry.sourceProviderLabel ?? rawEntry.providerLabel, 'Dependency forms');
  const sourceGroupLabel = readString(rawEntry.sourceGroupLabel ?? rawEntry.groupLabel, 'Unknown source');
  const sourceFieldLabel = readString(rawEntry.sourceFieldLabel ?? rawEntry.fieldLabel, 'unknown_field');

  return {
    sourceProviderId,
    sourceProviderLabel,
    sourceGroupId: readString(rawEntry.sourceGroupId ?? rawEntry.groupId, sourceGroupLabel),
    sourceGroupLabel,
    sourceFieldId: readString(rawEntry.sourceFieldId ?? rawEntry.fieldId, sourceFieldLabel),
    sourceFieldLabel,
    sourceFieldType: normalizeLegacyFieldType(rawEntry.sourceFieldType ?? rawEntry.fieldType),
    pathLabel: readString(rawEntry.pathLabel, `${sourceGroupLabel}.${sourceFieldLabel}`),
  };
}

function normalizeForm(rawForm: unknown): JourneyForm {
  if (!isObject(rawForm)) {
    throw new Error('Invalid form payload');
  }

  const id = readString(rawForm.id ?? rawForm.key ?? rawForm.name, 'form');
  const fieldSource = Array.isArray(rawForm.fields)
    ? rawForm.fields
    : Array.isArray(rawForm.formFields)
      ? rawForm.formFields
      : [];

  const prefillSource = isObject(rawForm.prefill) ? rawForm.prefill : {};
  const prefillEntries = Object.entries(prefillSource).map(([fieldId, rawEntry]) => [fieldId, normalizePrefillEntry(rawEntry)]);

  return {
    id,
    name: readString(rawForm.name ?? rawForm.label, id),
    description: readString(rawForm.description, 'No description available.'),
    prefillEnabled: rawForm.prefillEnabled !== false,
    fields: fieldSource.map(normalizeField),
    prefill: Object.fromEntries(prefillEntries),
  };
}

function normalizeEdge(rawEdge: unknown): JourneyEdge {
  if (!isObject(rawEdge)) {
    throw new Error('Invalid edge payload');
  }

  return {
    from: readString(rawEdge.from ?? rawEdge.source ?? rawEdge.parent, 'unknown-source'),
    to: readString(rawEdge.to ?? rawEdge.target ?? rawEdge.child, 'unknown-target'),
  };
}

function normalizeGlobalGroup(rawGroup: unknown): GlobalDataGroup {
  if (!isObject(rawGroup)) {
    throw new Error('Invalid global group payload');
  }

  const fields = Array.isArray(rawGroup.fields) ? rawGroup.fields.map(normalizeField) : [];

  return {
    id: readString(rawGroup.id ?? rawGroup.key ?? rawGroup.label, 'global-group'),
    label: readString(rawGroup.label ?? rawGroup.name, 'Global group'),
    fields,
  };
}

function extractFieldKeyFromScope(scope: string) {
  const match = scope.match(/#\/properties\/([^/]+)/);
  return match?.[1] ?? null;
}

function collectUiFieldOrder(uiNode: unknown, fieldKeys: string[] = []) {
  if (!isObject(uiNode)) {
    return fieldKeys;
  }

  if (typeof uiNode.scope === 'string') {
    const fieldKey = extractFieldKeyFromScope(uiNode.scope);
    if (fieldKey && !fieldKeys.includes(fieldKey)) {
      fieldKeys.push(fieldKey);
    }
  }

  if (Array.isArray(uiNode.elements)) {
    uiNode.elements.forEach((element) => collectUiFieldOrder(element, fieldKeys));
  }

  return fieldKeys;
}

function normalizeSchemaFieldType(rawField: unknown): FieldType {
  if (!isObject(rawField)) {
    return 'text';
  }

  const avantosType = rawField.avantos_type;
  const fieldType = rawField.type;
  const format = rawField.format;

  if (avantosType === 'button') {
    return 'button';
  }

  if (avantosType === 'checkbox-group') {
    return 'checkbox-group';
  }

  if (avantosType === 'object-enum' || fieldType === 'object') {
    return 'object';
  }

  if (avantosType === 'multi-select') {
    return 'multiselect';
  }

  if (format === 'email') {
    return 'email';
  }

  if (format === 'date') {
    return 'date';
  }

  return 'text';
}

function normalizeFieldsFromDefinition(rawDefinition: unknown): FormField[] {
  if (!isObject(rawDefinition)) {
    return [];
  }

  const fieldSchema = isObject(rawDefinition.field_schema) ? rawDefinition.field_schema : {};
  const properties = isObject(fieldSchema.properties) ? fieldSchema.properties : {};
  const orderedFieldKeys = collectUiFieldOrder(rawDefinition.ui_schema);
  const allFieldKeys = [...new Set([...orderedFieldKeys, ...Object.keys(properties)])];

  return allFieldKeys.map((fieldKey) => {
    const rawField = properties[fieldKey];

    return {
      id: fieldKey,
      label: fieldKey,
      type: normalizeSchemaFieldType(rawField),
      description: isObject(rawField) && typeof rawField.title === 'string' ? rawField.title : undefined,
    };
  });
}

function normalizeExistingInputMapping(
  rawInputMapping: unknown,
  nodeNamesById: Map<string, string>,
): Record<string, FormPrefillMapping | null> {
  if (!isObject(rawInputMapping)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(rawInputMapping).map(([targetFieldId, rawExpression]) => {
      if (isObject(rawExpression) && rawExpression.type === 'form_data' && typeof rawExpression.field_path === 'string') {
        const pathParts = rawExpression.field_path.split('.');
        const sourceFieldId = pathParts.at(-1);
        const sourceGroupId = pathParts.length > 1 ? pathParts.slice(0, -1).join('.') : null;
        const sourceGroupLabel = sourceGroupId ? nodeNamesById.get(sourceGroupId) ?? sourceGroupId : 'Unknown source';

        if (sourceGroupId && sourceFieldId) {
          return [
            targetFieldId,
            {
              sourceProviderId: 'dependency',
              sourceProviderLabel: 'Dependency forms',
              sourceGroupId,
              sourceGroupLabel,
              sourceFieldId,
              sourceFieldLabel: sourceFieldId,
              sourceFieldType: 'text',
              pathLabel: `${sourceGroupLabel}.${sourceFieldId}`,
            } satisfies FormPrefillMapping,
          ];
        }
      }

      return [targetFieldId, null];
    }),
  );
}

function normalizeActionBlueprintGraph(payload: Record<string, unknown>): JourneyGraphResponse {
  const nodesSource = Array.isArray(payload.nodes) ? payload.nodes : [];
  const formDefinitionsSource = Array.isArray(payload.forms) ? payload.forms : [];
  const edgesSource = Array.isArray(payload.edges) ? payload.edges : [];
  const formDefinitionsById = new Map(
    formDefinitionsSource
      .filter(isObject)
      .map((definition) => [readString(definition.id, ''), definition] as const),
  );
  const nodeNamesById = new Map<string, string>();

  nodesSource.forEach((rawNode) => {
    if (!isObject(rawNode) || !isObject(rawNode.data)) {
      return;
    }

    const nodeId = readString(rawNode.id, '');
    const nodeName = readString(rawNode.data.name, nodeId);

    if (nodeId) {
      nodeNamesById.set(nodeId, nodeName);
    }
  });

  const forms = nodesSource.flatMap((rawNode) => {
    if (!isObject(rawNode) || !isObject(rawNode.data)) {
      return [];
    }

    const nodeData = rawNode.data;
    const nodeType = readString(rawNode.type ?? nodeData.component_type, '');
    if (nodeType !== 'form') {
      return [];
    }

    const nodeId = readString(rawNode.id ?? nodeData.component_key, 'form');
    const componentId = readString(nodeData.component_id, '');
    const rawDefinition = formDefinitionsById.get(componentId);
    const rawPrefill = isObject(nodeData.prefill) ? nodeData.prefill : nodeData.input_mapping;
    const normalizedPrefill = isObject(nodeData.prefill)
      ? Object.fromEntries(Object.entries(nodeData.prefill).map(([fieldId, rawEntry]) => [fieldId, normalizePrefillEntry(rawEntry)]))
      : normalizeExistingInputMapping(rawPrefill, nodeNamesById);

    return [
      {
        id: nodeId,
        name: readString(nodeData.name, nodeId),
        description: readString(rawDefinition?.description, 'No description available.'),
        prefillEnabled: nodeData.prefillEnabled !== false,
        fields: normalizeFieldsFromDefinition(rawDefinition),
        prefill: normalizedPrefill,
      } satisfies JourneyForm,
    ];
  });

  return {
    forms,
    edges: edgesSource.map(normalizeEdge),
    globalGroups: DEFAULT_GLOBAL_GROUPS,
    sourceProviderIds: ['dependency', 'global'],
  };
}

export function normalizeJourneyGraph(payload: unknown): JourneyGraphResponse {
  if (!isObject(payload)) {
    throw new Error('The journey graph response was not an object');
  }

  if (Array.isArray(payload.nodes) && Array.isArray(payload.forms) && Array.isArray(payload.edges)) {
    return normalizeActionBlueprintGraph(payload);
  }

  const formsSource = Array.isArray(payload.forms)
    ? payload.forms
    : Array.isArray(payload.nodes)
      ? payload.nodes
      : [];

  const edgesSource = Array.isArray(payload.edges)
    ? payload.edges
    : Array.isArray(payload.connections)
      ? payload.connections
      : [];

  const globalGroupsSource = Array.isArray(payload.globalGroups)
    ? payload.globalGroups
    : Array.isArray(payload.globals)
      ? payload.globals
      : [];

  return {
    forms: formsSource.map(normalizeForm),
    edges: edgesSource.map(normalizeEdge),
    globalGroups: globalGroupsSource.length > 0 ? globalGroupsSource.map(normalizeGlobalGroup) : DEFAULT_GLOBAL_GROUPS,
    sourceProviderIds: Array.isArray(payload.sourceProviderIds)
      ? payload.sourceProviderIds.filter((value): value is string => typeof value === 'string')
      : ['dependency', 'global'],
  };
}

export async function fetchJourneyGraph(): Promise<JourneyGraphLoadResult> {
  const endpoints = resolveEndpointCandidates();

  if (endpoints.length === 0) {
    return {
      data: MOCK_JOURNEY_GRAPH,
      source: 'mock',
      notice:
        'Using bundled challenge data. Set VITE_JOURNEY_GRAPH_URL, or set VITE_API_BASE_URL plus blueprint env vars to hit the challenge server or the versioned Core API graph endpoint.',
    };
  }

  const errors: string[] = [];

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const payload = await response.json();

      return {
        data: normalizeJourneyGraph(payload),
        source: 'remote',
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      errors.push(`${endpoint} (${message})`);
    }
  }

  return {
    data: MOCK_JOURNEY_GRAPH,
    source: 'mock',
    notice: `Remote fetch failed for all configured endpoints: ${errors.join('; ')}. Falling back to bundled challenge data.`,
  };
}
