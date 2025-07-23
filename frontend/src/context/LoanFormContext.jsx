import React, { createContext, useContext, useReducer } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';

const LoanFormContext = createContext();

function formReducer(state, action) {
  switch (action.type) {
    case 'SET_APPLICATION':
      return action.payload;
    case 'UPDATE_STEP_DATA':
      // action.payload will be { step: 'funding_info', data: {...} }
      return {
        ...state,
        [action.payload.step]: {
          ...state[action.payload.step],
          ...action.payload.data,
        }
      };
    default:
      throw new Error(`Unhandled action type: ${action.type}`);
  }
}

export function LoanFormProvider({ children }) {
  const queryClient = useQueryClient();
  const [applicationData, dispatch] = useReducer(formReducer, {});

  const { isLoading } = useQuery(
    'loanApplication',
    async () => {
      const { data } = await axios.get('/api/application/data/');
      return data;
    },
    {
      onSuccess: (data) => {
        if (data && Object.keys(data).length > 0) {
          dispatch({ type: 'SET_APPLICATION', payload: data });
        }
      },
      refetchOnWindowFocus: false,
    }
  );

  const { mutate: autosave, status: saveStatus } = useMutation(
    (payload) => axios.post('/api/application/data/', payload),
    {
      onSuccess: (data) => {
        dispatch({ type: 'SET_APPLICATION', payload: data });
        queryClient.setQueryData('loanApplication', data);
      },
    }
  );

  const value = { applicationData, dispatch, autosave, saveStatus, isLoading };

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