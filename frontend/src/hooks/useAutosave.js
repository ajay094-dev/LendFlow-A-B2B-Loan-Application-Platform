// src/hooks/useAutosave.js
import { useEffect, useRef } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { useLoanForm } from '../context/LoanFormContext';

export function useAutosave(watch, stepKey) {
  const { autosave, applicationData } = useLoanForm();
  const isInitialRender = useRef(true);

  const debouncedSave = useDebouncedCallback((formData) => {
    const cleanedData = { ...formData };
    for (const key in cleanedData) {
      if (cleanedData[key] === "") {
        cleanedData[key] = null;
      }
    }

    // Prepare the payload for the mutation
    const payload = {
      // This is the data that will be sent to the API
      dataToSave: { [stepKey]: cleanedData },
      // This is the data we will use for the immediate optimistic update
      optimisticData: {
        ...applicationData,
        [stepKey]: cleanedData,
      },
    };
    autosave(payload);

  }, 1500);

  useEffect(() => {
    const subscription = watch((formData) => {
      if (isInitialRender.current) {
        isInitialRender.current = false;
        return;
      }
      debouncedSave(formData);
    });

    return () => {
      subscription.unsubscribe();
      debouncedSave.flush();
    }
  }, [watch, debouncedSave]);

  return { flush: debouncedSave.flush };
}