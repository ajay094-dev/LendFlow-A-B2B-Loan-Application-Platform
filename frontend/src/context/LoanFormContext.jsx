import React, { createContext, useContext, useReducer } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';

// The context definition and reducer remain the same
const LoanFormContext = createContext();

function formReducer(state, action) {
  switch (action.type) {
    case 'SET_DRAFT':
      return action.payload;
    case 'UPDATE_DRAFT':
      return { ...state, ...action.payload };
    default:
      throw new Error(`Unhandled action type: ${action.type}`);
  }
}

// The Provider component with updated API calls
export function LoanFormProvider({ children }) {
  const queryClient = useQueryClient();
  const [draft, dispatch] = useReducer(formReducer, {});

  // --- 👇 CHANGE #1: Fetch the draft from the live API ---
  const { isLoading: isDraftLoading } = useQuery(
    'loanDraft',
    async () => {
      // This now calls your Django backend endpoint
      const { data } = await axios.get('/api/loan/draft/');
      return data;
    },
    {
      onSuccess: (data) => {
        // If a draft exists on the server, populate our form state with it
        if (data && Object.keys(data).length > 0) {
          dispatch({ type: 'SET_DRAFT', payload: data });
        }
      },
      refetchOnWindowFocus: false, // Good practice for form data
    }
  );

  // --- 👇 CHANGE #2: Save the draft to the live API ---
  const { mutate: autosave, status: saveStatus } = useMutation(
    (updatedDraft) => {
      // This now sends the data to your Django backend
      return axios.post('/api/loan/draft/', updatedDraft);
    },
    {
      onSuccess: () => {
        // This is a good practice for keeping data fresh, but optional
        queryClient.invalidateQueries('loanDraft');
      },
    }
  );

  const value = { draft, dispatch, autosave, saveStatus, isDraftLoading };

  if (isDraftLoading) {
    return <div className="text-center mt-20">Loading Application...</div>;
  }

  return (
    <LoanFormContext.Provider value={value}>
      {children}
    </LoanFormContext.Provider>
  );
}

// The custom hook remains the same
export const useLoanForm = () => {
  const context = useContext(LoanFormContext);
  if (context === undefined) {
    throw new Error('useLoanForm must be used within a LoanFormProvider');
  }
  return context;
};