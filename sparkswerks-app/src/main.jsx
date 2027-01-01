import React from 'react';
import { createRoot } from 'react-dom/client';
import './lib/theme.js';
import './index.css';
import './addons/addons.css';
// The add-ons define the editable lists the app reads while it loads, so they come first.
import './addons/suite.js';
import './addons/home-files.js';
import SparkswerksBusinessSuite from './SparkswerksBusinessSuite.tsx';
import AuthGate from './auth/AuthGate.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthGate>
      <SparkswerksBusinessSuite />
    </AuthGate>
  </React.StrictMode>
);
