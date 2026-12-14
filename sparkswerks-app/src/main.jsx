import React from 'react';
import { createRoot } from 'react-dom/client';
import SparkswerksBusinessSuite from './SparkswerksBusinessSuite.tsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SparkswerksBusinessSuite />
  </React.StrictMode>
);
