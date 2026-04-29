import { getOutgoingFormIds, getUpstreamForms } from '../domain/graph';
import type { JourneyEdge, JourneyForm } from '../types';

export function FormList({
  forms,
  edges,
  selectedFormId,
  onSelect,
}: {
  forms: JourneyForm[];
  edges: JourneyEdge[];
  selectedFormId: string;
  onSelect: (formId: string) => void;
}) {
  return (
    <aside className="panel">
      <h2>Forms</h2>
      <div className="stack">
        {forms.map((form) => (
          <button
            className={`item${selectedFormId === form.id ? ' item--active' : ''}`}
            key={form.id}
            onClick={() => onSelect(form.id)}
            type="button"
          >
            <strong className="item__name">{form.name}</strong>
            <span className="item__meta muted">
              {form.fields.length} fields · {getUpstreamForms(forms, edges, form.id).length} up ·{' '}
              {getOutgoingFormIds(edges, form.id).length} down
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}
