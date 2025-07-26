import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; 
import App from './App'; 
import axios from 'axios';
import ReactGA from 'react-ga4';

// --- GA4 INITIALIZATION ---
const GA4_MEASUREMENT_ID = "G-ML8PEFZQZ3"; 
ReactGA.initialize(GA4_MEASUREMENT_ID);
// --------------------------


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



const root = ReactDOM.createRoot(document.getElementById('root'));


root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);