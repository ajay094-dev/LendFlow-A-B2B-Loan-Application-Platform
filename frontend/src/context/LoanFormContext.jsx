import React, { createContext, useContext, useReducer } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios'; 

const LoanFormContext = createContext();

// A reducer to handle complex state logic cleanly
function formReducer(state, action) {
  switch (action.type) {
    case 'SET_DRAFT':
      // Replace the entire state with data from the server
      return action.payload;
    case 'UPDATE_DRAFT':
      // Merge new field values into the existing state
      return { ...state, ...action.payload };
    default:
      throw new Error(`Unhandled action type: ${action.type}`);
  }
}

// The Provider component that wraps your form
export function LoanFormProvider({ children }) {
  const queryClient = useQueryClient();
  const [draft, dispatch] = useReducer(formReducer, {});

  // 1. Fetch initial draft from the backend when the app loads
  const { isLoading: isDraftLoading } = useQuery(
    'loanDraft', // Unique key for this query
    async () => {
      // In a real app, you'd fetch from your authenticated endpoint
      // const { data } = await axios.get('/api/loan/draft/');
      // For now, we'll simulate by checking localStorage once
      const localData = localStorage.getItem('full_loan_draft');
      return localData ? JSON.parse(localData) : {};
    },
    {
      onSuccess: (data) => {
        if (data) {
          dispatch({ type: 'SET_DRAFT', payload: data });
        }
      },
      refetchOnWindowFocus: false, // Optional: prevent refetching on window focus
    }
  );

  // 2. Create a mutation for autosaving data to the backend
  const { mutate: autosave, status: saveStatus } = useMutation(
    (updatedDraft) => {
      // In a real app, this posts to your API
      // return axios.post('/api/loan/draft/', updatedDraft);
      // For now, we'll save the whole draft to localStorage
      localStorage.setItem('full_loan_draft', JSON.stringify(updatedDraft));
      return Promise.resolve(); // Simulate a successful API call
    },
    {
      onSuccess: () => {
        // Invalidate the query to mark it as fresh
        queryClient.invalidateQueries('loanDraft');
      },
    }
  );

  const value = { draft, dispatch, autosave, saveStatus, isDraftLoading };

  // Show a loading indicator while the initial draft is being fetched
  if (isDraftLoading) {
    return <div className="text-center mt-20">Loading Application...</div>;
  }

  return (
    <LoanFormContext.Provider value={value}>
      {children}
    </LoanFormContext.Provider>
  );
}

// 3. A custom hook to easily access the context
export const useLoanForm = () => {
  const context = useContext(LoanFormContext);
  if (context === undefined) {
    throw new Error('useLoanForm must be used within a LoanFormProvider');
  }
  return context;
};