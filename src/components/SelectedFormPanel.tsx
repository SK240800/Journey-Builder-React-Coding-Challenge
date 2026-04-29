import { FieldCard } from './FieldCard';
import type { FormField, JourneyForm } from '../types';

interface SelectedFormPanelProps {
  form: JourneyForm;
  mappedCount: number;
  source: 'mock' | 'remote';
  upstreamCount: number;
  onClearMapping: (fieldId: string) => void;
  onOpenMapping: (field: FormField) => void;
  onTogglePrefill: () => void;
}

export function SelectedFormPanel({
  form,
  mappedCount,
  source,
  upstreamCount,
  onClearMapping,
  onOpenMapping,
  onTogglePrefill,
}: SelectedFormPanelProps) {
  return (
    <section className="panel">
      <div className="row">
        <div>
          <h2>{form.name}</h2>
          <p className="muted">{form.description}</p>
        </div>

        <button
          aria-label={`Toggle prefill for ${form.name}`}
          aria-pressed={form.prefillEnabled}
          className={`toggle${form.prefillEnabled ? ' toggle--on' : ''}`}
          onClick={onTogglePrefill}
          type="button"
        >
          {form.prefillEnabled ? 'Prefill on' : 'Prefill off'}
        </button>
      </div>

      <p className="muted">
        {form.fields.length} fields · {mappedCount} mapped · {upstreamCount} upstream · {source} data
      </p>

      <div className="grid">
        {form.fields.map((field) => (
          <FieldCard
            disabled={!form.prefillEnabled}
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
