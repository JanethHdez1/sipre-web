import './ui/validar';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './theme.css';
import './ui/ui'; 
import './api/auth';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
