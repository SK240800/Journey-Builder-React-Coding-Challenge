export type FieldType =
  | 'text'
  | 'email'
  | 'date'
  | 'button'
  | 'checkbox-group'
  | 'object'
  | 'select'
  | 'multiselect';

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  description?: string;
}

export interface FormPrefillMapping {
  sourceProviderId: string;
  sourceProviderLabel: string;
  sourceGroupId: string;
  sourceGroupLabel: string;
  sourceFieldId: string;
  sourceFieldLabel: string;
  sourceFieldType: FieldType;
  pathLabel: string;
}

export interface JourneyForm {
  id: string;
  name: string;
  description: string;
  fields: FormField[];
  prefillEnabled: boolean;
  prefill: Record<string, FormPrefillMapping | null>;
}

export interface JourneyEdge {
  from: string;
  to: string;
}

export interface GlobalDataGroup {
  id: string;
  label: string;
  fields: FormField[];
}

export interface JourneyGraphResponse {
  forms: JourneyForm[];
  edges: JourneyEdge[];
  globalGroups: GlobalDataGroup[];
  sourceProviderIds?: string[];
}

export interface JourneyGraphLoadResult {
  data: JourneyGraphResponse;
  source: 'remote' | 'mock';
  notice?: string;
}

export interface UpstreamForm {
  form: JourneyForm;
  distance: number;
}

export interface SourceOption {
  id: string;
  providerId: string;
  providerLabel: string;
  groupId: string;
  groupLabel: string;
  field: FormField;
  pathLabel: string;
  distance?: number;
}

export interface SourceGroup {
  id: string;
  label: string;
  providerId: string;
  providerLabel: string;
  options: SourceOption[];
  distance?: number;
}

export interface SourceSection {
  id: string;
  label: string;
  description: string;
  groups: SourceGroup[];
}

export interface PrefillSourceContext {
  formsById: Map<string, JourneyForm>;
  targetFormId: string;
  globalGroups: GlobalDataGroup[];
  upstreamForms: UpstreamForm[];
}
