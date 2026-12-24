import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../components/Admin/Dashboard';
import ConsultaDivisiones from '../components/Divisiones/ConsultaDivisiones';
import ConsultaTrabajadores from '../components/Trabajadores/ConsultaTrabajadores';
import Login from '../components/Auth/Login';
import ConsultaAdministradores from '../components/Admin/ConsultaAdministradores';
import ConsultaCompras from '../components/Compras/ConsultaCompras';
import RecuperarContra from '../components/Auth/RecuperarContra';
import InfoAdmin from '../components/Admin/InfoAdmin';
import ReporteCharts from '../components/Charts/ReporteCharts';
import ConsultaTransacciones from '../components/Transacciones/ConsultaTransacciones';
import CambiarContra from '../components/Auth/CambiarContra';
import CambiarContraWorker from '../components/Auth/CambiarContraWorker';


const PrivateRoute = ({ element }) => {
  const isAuthenticated = localStorage.getItem('token') !== null;
  return isAuthenticated ? element : <Navigate to="/" />;
};

// Solo el rol 2 administra a otros administradores (igual que el menú)
const RoleRoute = ({ role, element }) =>
  localStorage.getItem('role') === role ? element : <Navigate to="/dashboard/divisiones" replace />;

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/recuperar" element={<RecuperarContra />} />
        <Route path='/cambiar-contra' element={<CambiarContra/>} />
        <Route path='/cambiar-contra-trabajador' element={<CambiarContraWorker/>}/>
        <Route path="/dashboard" element={<PrivateRoute element={<Dashboard />} />}>
          <Route index element={<Navigate to="divisiones" replace />} />
          <Route path="divisiones" element={<PrivateRoute element={<ConsultaDivisiones />} />} />
          <Route path="trabajadores" element={<PrivateRoute element={<ConsultaTrabajadores />} />} />
          <Route path="administradores" element={<RoleRoute role="2" element={<ConsultaAdministradores />} />} />
          <Route path="compras" element={<PrivateRoute element={<ConsultaCompras />} />} />
          <Route path="transacciones" element={<PrivateRoute element={<ConsultaTransacciones />} />} />
          <Route path="infoadmin" element={<PrivateRoute element={<InfoAdmin />} />} />
          <Route path="reporte" element={<PrivateRoute element={<ReporteCharts />} />} />
          
          {/* Añade otras rutas hijas según necesites */}
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter;