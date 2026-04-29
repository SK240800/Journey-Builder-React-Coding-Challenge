import { useEffect, useMemo, useState } from 'react';
import { getUpstreamForms } from '../domain/graph';
import { getAvailableSourceSections } from '../domain/prefillSources';
import { fetchJourneyGraph } from '../services/api';
import type {
  FormField,
  FormPrefillMapping,
  JourneyGraphLoadResult,
  JourneyForm,
  SourceOption,
} from '../types';

const byName = (forms: JourneyForm[]) => [...forms].sort((a, b) => a.name.localeCompare(b.name));
const toFormState = (forms: JourneyForm[]) => Object.fromEntries(forms.map((form) => [form.id, form]));
const firstFormId = (forms: JourneyForm[]) =>
  forms.find((form) => form.name === 'Form D')?.id ?? forms.find((form) => form.id === 'form-d')?.id ?? forms[0]?.id ?? '';
const toMapping = (option: SourceOption): FormPrefillMapping => ({
  sourceProviderId: option.providerId,
  sourceProviderLabel: option.providerLabel,
  sourceGroupId: option.groupId,
  sourceGroupLabel: option.groupLabel,
  sourceFieldId: option.field.id,
  sourceFieldLabel: option.field.label,
  sourceFieldType: option.field.type,
  pathLabel: option.pathLabel,
});

export function useJourneyBuilder() {
  const [result, setResult] = useState<JourneyGraphLoadResult | null>(null);
  const [forms, setForms] = useState<Record<string, JourneyForm>>({});
  const [selectedFormId, setSelectedFormId] = useState('');
  const [activeField, setActiveField] = useState<FormField | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadGraph() {
      try {
        const nextResult = await fetchJourneyGraph();

        if (cancelled) {
          return;
        }

        setResult(nextResult);
        setForms(toFormState(nextResult.data.forms));
        setSelectedFormId(firstFormId(nextResult.data.forms));
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : 'Unknown error');
        }
      }
    }

    void loadGraph();

    return () => {
      cancelled = true;
    };
  }, []);

  const formList = useMemo(() => byName(Object.values(forms)), [forms]);
  const selectedForm = forms[selectedFormId] ?? null;
  const upstreamForms = useMemo(() => {
    if (!result || !selectedForm) {
      return [];
    }

    return getUpstreamForms(formList, result.data.edges, selectedForm.id);
  }, [formList, result, selectedForm]);
  const sourceSections = useMemo(() => {
    if (!result || !selectedForm) {
      return [];
    }

    return getAvailableSourceSections(
      {
        formsById: new Map(formList.map((form) => [form.id, form])),
        targetFormId: selectedForm.id,
        globalGroups: result.data.globalGroups,
        upstreamForms,
      },
      result.data.sourceProviderIds ?? ['dependency', 'global'],
    );
  }, [formList, result, selectedForm, upstreamForms]);
  const mappedCount = useMemo(
    () => selectedForm?.fields.filter((field) => selectedForm.prefill[field.id]).length ?? 0,
    [selectedForm],
  );

  function updateForm(formId: string, updater: (form: JourneyForm) => JourneyForm) {
    setForms((current) => {
      const form = current[formId];
      return form ? { ...current, [formId]: updater(form) } : current;
    });
  }

  function updateSelectedForm(updater: (form: JourneyForm) => JourneyForm) {
    if (selectedForm) {
      updateForm(selectedForm.id, updater);
    }
  }

  function togglePrefill() {
    updateSelectedForm((form) => ({ ...form, prefillEnabled: !form.prefillEnabled }));
  }

  function clearMapping(fieldId: string) {
    updateSelectedForm((form) => ({
      ...form,
      prefill: { ...form.prefill, [fieldId]: null },
    }));
  }

  function openMapping(field: FormField) {
    setActiveField(field);
  }

  function closeMapping() {
    setActiveField(null);
  }

  function saveMapping(option: SourceOption) {
    if (!activeField) {
      return;
    }

    updateSelectedForm((form) => ({
      ...form,
      prefill: { ...form.prefill, [activeField.id]: toMapping(option) },
    }));
    setActiveField(null);
  }

  return {
    activeField,
    clearMapping,
    closeMapping,
    error,
    formList,
    isLoading: !result && !error,
    mappedCount,
    openMapping,
    result,
    saveMapping,
    selectedForm,
    selectForm: setSelectedFormId,
    sourceSections,
    togglePrefill,
    upstreamCount: upstreamForms.length,
  };
}
