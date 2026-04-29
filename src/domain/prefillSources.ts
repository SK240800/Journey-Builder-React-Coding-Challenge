import type {
  PrefillSourceContext,
  SourceGroup,
  SourceOption,
  SourceSection,
} from '../types';

export interface PrefillSourceProvider {
  id: string;
  label: string;
  getSections: (context: PrefillSourceContext) => SourceSection[];
}

function createGroupOptions(
  providerId: string,
  providerLabel: string,
  groupId: string,
  groupLabel: string,
  distance: number | undefined,
  fields: PrefillSourceContext['globalGroups'][number]['fields'],
): SourceOption[] {
  return fields.map((field) => ({
    id: `${providerId}:${groupId}:${field.id}`,
    providerId,
    providerLabel,
    groupId,
    groupLabel,
    field,
    pathLabel: `${groupLabel}.${field.label}`,
    distance,
  }));
}

const dependencyProvider: PrefillSourceProvider = {
  id: 'dependency',
  label: 'Dependency forms',
  getSections: ({ upstreamForms }) => {
    const directGroups: SourceGroup[] = upstreamForms
      .filter((upstream) => upstream.distance === 1)
      .map(({ form, distance }) => ({
        id: form.id,
        label: form.name,
        providerId: 'dependency',
        providerLabel: 'Dependency forms',
        distance,
        options: createGroupOptions(
          'dependency',
          'Dependency forms',
          form.id,
          form.name,
          distance,
          form.fields,
        ),
      }));

    const transitiveGroups: SourceGroup[] = upstreamForms
      .filter((upstream) => upstream.distance > 1)
      .map(({ form, distance }) => ({
        id: form.id,
        label: form.name,
        providerId: 'dependency',
        providerLabel: 'Dependency forms',
        distance,
        options: createGroupOptions(
          'dependency',
          'Dependency forms',
          form.id,
          form.name,
          distance,
          form.fields,
        ),
      }));

    return [
      {
        id: 'direct-dependencies',
        label: 'Direct dependencies',
        description: 'Fields from forms that feed directly into the selected form.',
        groups: directGroups,
      },
      {
        id: 'transitive-dependencies',
        label: 'Transitive dependencies',
        description: 'Fields from ancestors further upstream in the journey DAG.',
        groups: transitiveGroups,
      },
    ].filter((section) => section.groups.length > 0);
  },
};

const globalProvider: PrefillSourceProvider = {
  id: 'global',
  label: 'Global data',
  getSections: ({ globalGroups }) => [
    {
      id: 'global-data',
      label: 'Global data',
      description: 'Action-level or organization-level data that can be reused anywhere.',
      groups: globalGroups.map((group) => ({
        id: group.id,
        label: group.label,
        providerId: 'global',
        providerLabel: 'Global data',
        options: createGroupOptions('global', 'Global data', group.id, group.label, undefined, group.fields),
      })),
    },
  ],
};

const providerRegistry = new Map<string, PrefillSourceProvider>([
  [dependencyProvider.id, dependencyProvider],
  [globalProvider.id, globalProvider],
]);

export function getAvailableSourceSections(
  context: PrefillSourceContext,
  providerIds: string[],
): SourceSection[] {
  return providerIds.flatMap((providerId) => providerRegistry.get(providerId)?.getSections(context) ?? []);
}
