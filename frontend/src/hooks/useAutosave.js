import { useEffect, useRef } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { useLoanForm } from '../context/LoanFormContext';

export function useAutosave(watch, stepKey) {
  const { dispatch, autosave } = useLoanForm();
  const isInitialRender = useRef(true);

  const debouncedSave = useDebouncedCallback((payload) => {
    autosave(payload);
  }, 1500);

  useEffect(() => {
    const subscription = watch((formData) => {
      if (isInitialRender.current) {
        isInitialRender.current = false;
        return;
      }
      
      const cleanedData = { ...formData };
      for (const key in cleanedData) {
        if (cleanedData[key] === "") {
          cleanedData[key] = null;
        }
      }

      dispatch({ 
        type: 'UPDATE_STEP_DATA', 
        payload: { step: stepKey, data: cleanedData } 
      });

      const payload = { [stepKey]: cleanedData };
      debouncedSave(payload);
    });

    return () => subscription.unsubscribe();
  }, [watch, dispatch, debouncedSave, stepKey]);
  return { flush: debouncedSave.flush };
}