import type { JourneyForm } from '../types';

export function FormList({
  forms,
  selectedFormId,
  onSelect,
}: {
  forms: JourneyForm[];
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
          </button>
        ))}
      </div>
    </aside>
  );
}
