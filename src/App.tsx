import { FormList } from './components/FormList';
import { MappingModal } from './components/MappingModal';
import { SelectedFormPanel } from './components/SelectedFormPanel';
import { useJourneyBuilder } from './hooks/useJourneyBuilder';

export default function App() {
  const {
    activeField,
    clearMapping,
    closeMapping,
    error,
    formList,
    isLoading,
    mappedCount,
    openMapping,
    result,
    saveMapping,
    selectedForm,
    selectForm,
    sourceSections,
    togglePrefill,
    upstreamCount,
  } = useJourneyBuilder();

  if (isLoading) {
    return <main className="page center">Loading...</main>;
  }

  if (error || !result || !selectedForm) {
    return <main className="page center">{error || 'Unable to load data.'}</main>;
  }

  return (
    <main className="page">
      <header className="header">
        <h1>Journey Builder</h1>
        <p className="muted">Pick a form and map its downstream fields.</p>
        {result.notice ? <p className="notice">{result.notice}</p> : null}
      </header>

      <section className="layout">
        <FormList
          edges={result.data.edges}
          forms={formList}
          onSelect={selectForm}
          selectedFormId={selectedForm.id}
        />

        <SelectedFormPanel
          form={selectedForm}
          mappedCount={mappedCount}
          onClearMapping={clearMapping}
          onOpenMapping={openMapping}
          onTogglePrefill={togglePrefill}
          source={result.source}
          upstreamCount={upstreamCount}
        />
      </section>

      <MappingModal
        field={activeField}
        isOpen={Boolean(activeField)}
        onClose={closeMapping}
        onSelect={saveMapping}
        sections={sourceSections}
      />
    </main>
  );
}
