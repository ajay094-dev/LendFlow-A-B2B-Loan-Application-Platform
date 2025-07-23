import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // Imports global styles
import App from './App'; // Imports the main App component

// In src/index.js or src/App.js
import axios from 'axios';

// --- START: PERMANENT AXIOS CONFIGURATION ---

// 1. Set the base URL and enable credentials for all requests
axios.defaults.baseURL = 'http://localhost:8000';
axios.defaults.withCredentials = true;

// 2. Helper function to read the CSRF token from the browser's cookies
function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      // Does this cookie string begin with the name we want?
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

// 3. Use an interceptor to attach the CSRF token to every POST/PUT/DELETE request
axios.interceptors.request.use(config => {
  // We only need to attach the token for "unsafe" methods
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(config.method.toUpperCase())) {
    const csrfToken = getCookie('csrftoken');
    if (csrfToken) {
      config.headers['X-CSRFToken'] = csrfToken;
    }
  }
  return config;
});


// This is the root DOM node where your React app will be mounted.
const root = ReactDOM.createRoot(document.getElementById('root'));

// Renders the main App component into the root DOM node.
// React.StrictMode is a wrapper that helps find potential problems in an app.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);