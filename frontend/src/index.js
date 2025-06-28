import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { ChakraProvider } from '@chakra-ui/react'; // extendTheme from @chakra-ui/react for v2
import { Toaster } from 'react-hot-toast';
import { customTheme } from './styles/theme';


const root = ReactDOM.createRoot(
  document.getElementById('root')
);
root.render(
  <React.StrictMode>
    <ChakraProvider theme={customTheme}>
      <App />
      <Toaster />
    </ChakraProvider>
  </React.StrictMode>
);