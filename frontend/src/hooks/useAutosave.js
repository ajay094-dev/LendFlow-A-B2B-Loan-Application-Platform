import { useEffect, useRef } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { useLoanForm } from '../context/LoanFormContext';

export function useAutosave(watch) {
  const { draft, dispatch, autosave } = useLoanForm();
  const isInitialRender = useRef(true);

  // This debounced function will call our backend mutation
  const debouncedSave = useDebouncedCallback((data) => {
    autosave(data);
  }, 1500); // Debounce for 1.5 seconds

  useEffect(() => {
    const subscription = watch((formData, { name, type }) => {
      // Don't save on the very first render
      if (isInitialRender.current) {
        isInitialRender.current = false;
        return;
      }

      // 1. Immediately update the local state for a snappy UI
      dispatch({ type: 'UPDATE_DRAFT', payload: formData });

      // 2. Debounce the call to the backend
      const fullDraft = { ...draft, ...formData };
      debouncedSave(fullDraft);
    });

    return () => subscription.unsubscribe();
  }, [watch, dispatch, debouncedSave, draft]);

  // The component using this hook will get the status from useLoanForm()
}