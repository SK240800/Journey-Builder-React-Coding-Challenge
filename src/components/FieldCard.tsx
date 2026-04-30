import type { FormField, FormPrefillMapping } from '../types';

export function FieldCard({
  field,
  mapping,
  canMap,
  onMap,
  onClear,
}: {
  field: FormField;
  mapping: FormPrefillMapping | null | undefined;
  canMap: boolean;
  onMap: () => void;
  onClear: () => void;
}) {
  return (
    <article className={`field-row${mapping ? ' field-row--mapped' : ''}${!mapping ? ' field-row--empty' : ''}`}>
      <button
        aria-label={mapping ? `Edit mapping for ${field.label}` : `Map ${field.label}`}
        className="field-row__main"
        disabled={!canMap}
        onClick={onMap}
        type="button"
      >
        <span className="field-row__text">
          {mapping ? `${field.label}: ${mapping.pathLabel}` : field.label}
        </span>
      </button>

      {mapping ? (
        <button aria-label={`Remove mapping for ${field.label}`} className="field-row__remove" onClick={onClear} type="button">
          X
        </button>
      ) : null}
    </article>
  );
}
