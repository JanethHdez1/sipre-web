import React from 'react';

import 'bootstrap/dist/css/bootstrap.min.css';
import AppRouter from './router/AppRouter';
import ThemeToggle from './components/Theme/ThemeToggle';



function App() {
  return (

    <>
      <AppRouter />
      <ThemeToggle />
    </>

  );
}

export default App;
