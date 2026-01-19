
// This file remains the primary entry point for the Web Preview to ensure 
// the interactive drawing canvas and real-time audio features function at 
// maximum performance. The Python implementation is available in main.py 
// for backend-integrated or local Python environments.

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<App />);
}
