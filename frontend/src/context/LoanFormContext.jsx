import React, { createContext, useContext } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';

const LoanFormContext = createContext();

export function LoanFormProvider({ children }) {
  const queryClient = useQueryClient();

  const { data: applicationData, isLoading } = useQuery(
    'loanApplication',
    async () => {
      const { data } = await axios.get('/api/application/data/');
      return data;
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  const { mutate: autosave, status: saveStatus } = useMutation(
    (payload) => axios.post('/api/application/data/', payload.dataToSave),
    {
      // This function runs BEFORE the API call
      onMutate: async (payload) => {
        // Cancel any outgoing refetches so they don't overwrite our optimistic update
        await queryClient.cancelQueries('loanApplication');

        // Snapshot the previous value
        const previousData = queryClient.getQueryData('loanApplication');

        // Optimistically update to the new value
        queryClient.setQueryData('loanApplication', payload.optimisticData);

        // Return a context object with the snapshotted value
        return { previousData };
      },
      // If the mutation fails, use the context we returned to roll back
      onError: (err, newTodo, context) => {
        queryClient.setQueryData('loanApplication', context.previousData);
      },
      // Always refetch after error or success to make sure our data is correct
      onSettled: () => {
        queryClient.invalidateQueries('loanApplication');
      },
    }
  );

  const value = { applicationData, autosave, saveStatus, isLoading };

  if (isLoading) {
    return <div className="text-center mt-20">Loading Application...</div>;
  }

  return (
    <LoanFormContext.Provider value={value}>
      {children}
    </LoanFormContext.Provider>
  );
}

export const useLoanForm = () => {
  const context = useContext(LoanFormContext);
  if (context === undefined) {
    throw new Error('useLoanForm must be used within a LoanFormProvider');
  }
  return context;
};