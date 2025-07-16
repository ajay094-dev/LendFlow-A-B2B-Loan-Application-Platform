import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // Imports global styles
import App from './App'; // Imports the main App component

// This is the root DOM node where your React app will be mounted.
const root = ReactDOM.createRoot(document.getElementById('root'));

// Renders the main App component into the root DOM node.
// React.StrictMode is a wrapper that helps find potential problems in an app.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);