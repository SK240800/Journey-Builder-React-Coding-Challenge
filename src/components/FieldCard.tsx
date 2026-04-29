import type { FormField, FormPrefillMapping } from '../types';

export function FieldCard({
  field,
  mapping,
  disabled,
  onMap,
  onClear,
}: {
  field: FormField;
  mapping: FormPrefillMapping | null | undefined;
  disabled: boolean;
  onMap: () => void;
  onClear: () => void;
}) {
  return (
    <article className="card">
      <div className="row field-header">
        <div className="field-copy">
          <strong className="field-name">{field.label}</strong>
          <div className="muted small">{field.type}</div>
        </div>
        <span className="pill">{mapping ? 'Mapped' : 'Empty'}</span>
      </div>

      <p className="small field-text">{mapping?.pathLabel ?? 'No mapping selected.'}</p>

      <div className="row row--gap">
        <button className="button" disabled={disabled} onClick={onMap} type="button">
          {mapping ? 'Edit mapping' : 'Map field'}
        </button>
        {mapping ? (
          <button
            aria-label={`Clear mapping for ${field.label}`}
            className="button"
            disabled={disabled}
            onClick={onClear}
            type="button"
          >
            Clear
          </button>
        ) : null}
      </div>
    </article>
  );
}
