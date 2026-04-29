import type { JourneyEdge, JourneyForm, UpstreamForm } from '../types';

function buildReverseAdjacency(edges: JourneyEdge[]) {
  const reverse = new Map<string, string[]>();

  edges.forEach(({ from, to }) => {
    const existing = reverse.get(to) ?? [];
    reverse.set(to, [...existing, from]);
  });

  return reverse;
}

export function getUpstreamForms(
  forms: JourneyForm[],
  edges: JourneyEdge[],
  targetFormId: string,
): UpstreamForm[] {
  const formsById = new Map(forms.map((form) => [form.id, form]));
  const reverse = buildReverseAdjacency(edges);
  const queue: Array<{ id: string; distance: number }> = [{ id: targetFormId, distance: 0 }];
  const visited = new Set<string>([targetFormId]);
  const upstream: UpstreamForm[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const parents = reverse.get(current.id) ?? [];

    parents.forEach((parentId) => {
      if (visited.has(parentId)) {
        return;
      }

      visited.add(parentId);
      queue.push({ id: parentId, distance: current.distance + 1 });

      const form = formsById.get(parentId);
      if (form) {
        upstream.push({
          form,
          distance: current.distance + 1,
        });
      }
    });
  }

  return [...upstream].sort((left, right) => {
    if (left.distance !== right.distance) {
      return left.distance - right.distance;
    }

    return left.form.name.localeCompare(right.form.name);
  });
}

export function getIncomingFormIds(edges: JourneyEdge[], targetFormId: string) {
  return edges.filter((edge) => edge.to === targetFormId).map((edge) => edge.from);
}

export function getOutgoingFormIds(edges: JourneyEdge[], sourceFormId: string) {
  return edges.filter((edge) => edge.from === sourceFormId).map((edge) => edge.to);
}
