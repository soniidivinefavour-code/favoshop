import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Import BrowserRouter from react-router-dom
import { BrowserRouter as Router } from 'react-router-dom';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Router>  {/* <-- Wrap App in Router here */}
      <App />
    </Router>
  </React.StrictMode>
);

reportWebVitals();
