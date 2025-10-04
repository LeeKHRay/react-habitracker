import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import 'semantic-ui-css/semantic.min.css';
import { ApiProvider } from '@reduxjs/toolkit/query/react';
import { apiSlice } from './app/api/apiSlice';

createRoot(document.getElementById('root')).render(
  <ApiProvider api={apiSlice}>
    {/* <StrictMode> */}
      <App />
    {/* </StrictMode> */}
  </ApiProvider>,
)
