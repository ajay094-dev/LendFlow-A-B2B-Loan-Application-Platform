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
    (payload) => axios.post("/api/application/data/", payload.dataToSave),
    {
      onMutate: async (payload) => {
        await queryClient.cancelQueries("loanApplication");

        const previousData = queryClient.getQueryData("loanApplication");

        queryClient.setQueryData("loanApplication", payload.optimisticData);

        return { previousData };
      },
      onError: (err, newTodo, context) => {
        queryClient.setQueryData("loanApplication", context.previousData);
      },
      onSettled: () => {
        queryClient.invalidateQueries("loanApplication");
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