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
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedId('');
      setExpandedGroups([]);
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
          treeId: `${section.id}:${group.id}`,
          options: group.options.filter((option) =>
            `${group.label} ${option.pathLabel}`.toLowerCase().includes(query.trim().toLowerCase()),
          ),
        }))
        .filter((group) => group.options.length),
    }))
    .filter((section) => section.groups.length);
  const visibleGroupIds = filtered.flatMap((section) => section.groups.map((group) => group.treeId));
  const options = filtered.flatMap((section) => section.groups.flatMap((group) => group.options));
  const selected = options.find((option) => option.id === selectedId);
  const showExpandedGroups = query.trim().length > 0 ? visibleGroupIds : expandedGroups;

  function toggleGroup(groupId: string) {
    setExpandedGroups((current) =>
      current.includes(groupId) ? current.filter((id) => id !== groupId) : [...current, groupId],
    );
  }

  return (
    <div className="backdrop" role="presentation">
      <section aria-modal="true" className="modal" role="dialog">
        <div className="row">
          <div>
            <h3>{field.label}</h3>
            <p className="muted">Choose a source field.</p>
          </div>
          <button aria-label="Close modal" className="field-row__remove" onClick={onClose} type="button">
            X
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
                <div className="group modal-section" key={section.id}>
                  <strong className="modal-section__title">{section.label}</strong>
                  {section.groups.map((group) => (
                    <div className="stack" key={group.treeId}>
                      <button
                        aria-expanded={showExpandedGroups.includes(group.treeId)}
                        className="item tree-toggle"
                        onClick={() => toggleGroup(group.treeId)}
                        type="button"
                      >
                        <span className="tree-toggle__icon">{showExpandedGroups.includes(group.treeId) ? '▾' : '▸'}</span>
                        <span>{group.label}</span>
                      </button>

                      {showExpandedGroups.includes(group.treeId) ? (
                        <div className="stack tree-options">
                          {group.options.map((option) => (
                            <button
                              aria-label={`Pick ${option.pathLabel}`}
                              className={`item tree-option${selectedId === option.id ? ' item--active' : ''}`}
                              key={option.id}
                              onClick={() => setSelectedId(option.id)}
                              type="button"
                            >
                              {option.field.label}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              ))
            ) : (
              <p className="muted">No matching fields.</p>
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
            Select
          </button>
        </div>
      </section>
    </div>
  );
}
