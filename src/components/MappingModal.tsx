import { useEffect, useState } from 'react';
import type { FormField, SourceOption, SourceSection } from '../types';

export function MappingModal({
  isOpen,
  field,
  sections,
  onClose,
  onSelect,
}: {
  isOpen: boolean;
  field: FormField | null;
  sections: SourceSection[];
  onClose: () => void;
  onSelect: (option: SourceOption) => void;
}) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedId('');
    }
  }, [isOpen, field?.id]);

  if (!isOpen || !field) {
    return null;
  }

  const filtered = sections
    .map((section) => ({
      ...section,
      groups: section.groups
        .map((group) => ({
          ...group,
          options: group.options.filter((option) =>
            `${group.label} ${option.pathLabel}`.toLowerCase().includes(query.trim().toLowerCase()),
          ),
        }))
        .filter((group) => group.options.length),
    }))
    .filter((section) => section.groups.length);
  const options = filtered.flatMap((section) => section.groups.flatMap((group) => group.options));
  const selected = options.find((option) => option.id === selectedId);

  return (
    <div className="backdrop" role="presentation">
      <section aria-modal="true" className="modal" role="dialog">
        <div className="row">
          <div>
            <h3>{field.label}</h3>
            <p className="muted">Choose a source field.</p>
          </div>
          <button aria-label="Close modal" className="button" onClick={onClose} type="button">
            Close
          </button>
        </div>

        <input
          className="input"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search fields"
          type="search"
          value={query}
        />

        <div className="modal-grid">
          <div className="stack scroll">
            {filtered.length ? (
              filtered.map((section) => (
                <div className="group" key={section.id}>
                  <strong>{section.label}</strong>
                  {section.groups.map((group) => (
                    <div className="stack" key={`${section.id}:${group.id}`}>
                      <span className="muted small">{group.label}</span>
                      {group.options.map((option) => (
                        <button
                          aria-label={`Pick ${option.pathLabel}`}
                          className={`item${selectedId === option.id ? ' item--active' : ''}`}
                          key={option.id}
                          onClick={() => setSelectedId(option.id)}
                          type="button"
                        >
                          {option.pathLabel}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              ))
            ) : (
              <p className="muted">No matching fields.</p>
            )}
          </div>

          <div className="card">
            <strong>{selected?.pathLabel ?? 'No source selected'}</strong>
            {selected ? (
              <p className="small">
                {selected.providerLabel} · {selected.groupLabel} · {selected.field.type}
              </p>
            ) : (
              <p className="small">Select a field to continue.</p>
            )}
          </div>
        </div>

        <div className="row row--end">
          <button className="button" onClick={onClose} type="button">
            Cancel
          </button>
          <button
            className="button button--primary"
            disabled={!selected}
            onClick={() => selected && onSelect(selected)}
            type="button"
          >
            Use source
          </button>
        </div>
      </section>
    </div>
  );
}
