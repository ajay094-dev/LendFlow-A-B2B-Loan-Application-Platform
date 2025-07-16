import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // Imports global styles
import App from './App'; // Imports the main App component

// In src/index.js or src/App.js
import axios from 'axios';

// --- THIS IS THE CRITICAL CONFIGURATION ---

axios.defaults.baseURL = 'http://localhost:8000';
axios.defaults.withCredentials = true;

// This tells axios to automatically read a cookie named 'csrftoken'
// and send it in the 'X-CSRFToken' header on unsafe methods (POST, etc.)
axios.defaults.xsrfCookieName = 'csrftoken';
axios.defaults.xsrfHeaderName = 'X-CSRFToken';

// --- END OF CRITICAL CONFIGURATION ---

// This is the root DOM node where your React app will be mounted.
const root = ReactDOM.createRoot(document.getElementById('root'));

// Renders the main App component into the root DOM node.
// React.StrictMode is a wrapper that helps find potential problems in an app.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);