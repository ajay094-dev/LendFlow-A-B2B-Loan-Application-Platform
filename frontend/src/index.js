import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { ChakraProvider, extendTheme } from '@chakra-ui/react'; // extendTheme from @chakra-ui/react for v2
import { Toaster } from 'react-hot-toast';

// Custom Chakra UI Theme for branding (matching Figma's purple)
const customTheme = extendTheme({
  colors: {
    brand: {
      50: '#F0E6FF', 100: '#D7B3FF', 200: '#BF80FF', 300: '#A64DFF', 400: '#8C1AFF',
      500: '#6F00D3', // A deeper purple for primary elements
      600: '#5A00A6', 700: '#45007A', 800: '#30004F', 900: '#1B0029',
    },
  },
  components: {
    Button: {
      baseStyle: { fontWeight: 'bold' },
      sizes: {
        md: { h: '48px', fontSize: 'lg', px: '32px' },
      },
      variants: {
        solid: (props) => ({
          bg: props.colorScheme === 'brand' ? 'brand.500' : props.bg,
          color: 'white',
          _hover: { bg: props.colorScheme === 'brand' ? 'brand.600' : props._hover?.bg },
        }),
      },
    },
  },
});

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