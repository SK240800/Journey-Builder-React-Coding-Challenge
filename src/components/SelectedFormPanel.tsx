import { FieldCard } from './FieldCard';
import type { FormField, JourneyForm } from '../types';

interface SelectedFormPanelProps {
  form: JourneyForm;
  onClearMapping: (fieldId: string) => void;
  onOpenMapping: (field: FormField) => void;
  onTogglePrefill: () => void;
}

export function SelectedFormPanel({
  form,
  onClearMapping,
  onOpenMapping,
  onTogglePrefill,
}: SelectedFormPanelProps) {
  return (
    <section className="panel">
      <div className="row">
        <h2>{form.name}</h2>

        <div className="toggle-wrap">
          <span className="small">Prefill</span>
          <button
            aria-checked={form.prefillEnabled}
            aria-label={`Toggle prefill for ${form.name}`}
            className={`switch${form.prefillEnabled ? ' switch--on' : ''}`}
            onClick={onTogglePrefill}
            role="switch"
            type="button"
          >
            <span className="switch__thumb" />
          </button>
        </div>
      </div>

      <div className="stack">
        {form.fields.map((field) => (
          <FieldCard
            canMap={form.prefillEnabled}
            field={field}
            key={field.id}
            mapping={form.prefill[field.id]}
            onClear={() => onClearMapping(field.id)}
            onMap={() => onOpenMapping(field)}
          />
        ))}
      </div>
    </section>
  );
}
