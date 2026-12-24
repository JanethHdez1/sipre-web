import ThemeToggle from "../Theme/ThemeToggle";
import {
  FaList,
  FaUsers,
  FaUserTie,
  FaChartPie,
  FaRegUserCircle,
  FaShoppingBag,
  FaCreditCard,
} from "react-icons/fa";
import { NavLink, Outlet, useNavigate } from "react-router-dom"; 
import { IoIosLogOut } from "react-icons/io";
import Swal from "sweetalert2";
import { useState, useEffect, useRef } from "react"; 
import PropTypes from "prop-types";
import SIPREImage from "../../../public/assets/images/SIPRE1.png";


const Dashboard = () => {
  const navigate = useNavigate();

  // 🌟 ESTADO ÚNICO PARA EL HOVER
  const [hoveredItem, setHoveredItem] = useState(null); // Contiene la clave del elemento hovereado (ej: 'divisiones')
  
  // 🌟 REF PARA EL TIMEOUT (Fix de mouse rápido)
  const hoverTimeoutRef = useRef(null); 

  const [userRole, setUserRole] = useState(0);

  useEffect(() => {
    // Obtener el rol del usuario del almacenamiento local
    const storedRole = localStorage.getItem("role");
    if (storedRole) {
      setUserRole(parseInt(storedRole));
    }
    
    // 🌟 Cleanup del timeout al desmontar el componente
    return () => {
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
        }
    };
  }, []);

  // 🌟 FUNCIÓN ÚNICA PARA ENTRAR AL HOVER
  const handleHover = (key) => {
    // 1. Cancelar cualquier timeout de salida pendiente (Fix de mouse rápido)
    if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = null;
    }
    // 2. Establecer el estado a la clave del elemento
    setHoveredItem(key);
  };

  // 🌟 FUNCIÓN ÚNICA PARA SALIR DEL HOVER
  const handleMouseOut = () => {
    // 1. Iniciar un timeout para retrasar la desactivación (Fix de mouse rápido)
    const timeoutId = setTimeout(() => {
        setHoveredItem(null); // Desactivar el hover
    }, 100); // 100ms de retraso

    // 2. Guardar el ID del timeout para poder cancelarlo si el mouse vuelve a entrar
    hoverTimeoutRef.current = timeoutId;
  };
  
  const handleLogout = () => {
    // ... (Tu lógica de Logout sin cambios)
    Swal.fire({
      title: "¿Estás seguro?",
      text: "Esta acción cerrará tu sesión actual",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#2D7541",
      cancelButtonColor: "#d33",
      confirmButtonText: "Sí, cerrar sesión",
      cancelButtonText: "Cancelar",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("name");
        localStorage.removeItem("apellido");
        localStorage.removeItem("email");
        localStorage.removeItem("role");
        localStorage.removeItem("token");
        localStorage.removeItem("id");
        localStorage.removeItem("userAdmin");
        navigate("/");
      }
    });
  };
  
  // Obtener el nombre y apellido del localStorage
  const storedName = localStorage.getItem("name");
  const storedApellido = localStorage.getItem("apellido");

  // Estilo base de los enlaces para evitar repetirlos
  const linkBaseStyle = {
    color: "var(--sipre-text-green)",
    marginRight: "20px",
    fontSize: "1.2em",
  };

  // 🌟 FUNCIÓN ÚNICA DE ESTILO QUE VERIFICA HOVER O ACTIVO
  const menuLinkStyle = (key, isActive) => ({
    // El estilo se aplica si está 'hovereado' o si la ruta está 'activa'
    borderLeft: (hoveredItem === key || isActive) ? "6px solid #2D7541" : "none",
    backgroundColor: (hoveredItem === key || isActive) ? "var(--sipre-hover)" : "transparent",
    paddingLeft: "16px",
  });

  const logoutButtonStyle = (isHover) => ({
    border: isHover ? "2px solid #2D7541" : "none",
    backgroundColor: isHover ? "var(--sipre-surface)" : "transparent",
    borderRadius: isHover ? "5px" : "0",
    padding: "5px 10px",
    display: "flex",
    alignItems: "center",
    transition: "all 0.3s ease",
    color: "var(--sipre-text-green)",
  });

  const SidebarContent = (props) => {
    // Función para manejar el cierre del Offcanvas en móvil al hacer clic en un enlace
    const handleLinkClick = () => {
        // En móvil, la navegación cierra el menú
        if (window.innerWidth < 992) {
             // Esto requiere que tengas un elemento que cierre el Offcanvas de Bootstrap.
             // Una solución común es disparar el evento de cierre o usar una referencia.
             // Si usas Bootstrap 5, puedes usar el objeto Offcanvas para cerrarlo:
             // const offcanvasEl = document.getElementById('offcanvasNavbar');
             // const bsOffcanvas = new bootstrap.Offcanvas(offcanvasEl);
             // bsOffcanvas.hide();
             // Por simplicidad, asumimos que la navegación a la nueva ruta en móvil ya cierra el menú
        }
        handleMouseOut(); // Desactiva el estado de hover inmediatamente.
    };
    
    // Función para el NavLink que verifica si la ruta está activa
    const getNavLinkClass = ({ isActive }) => {
        return `nav-link d-flex align-items-center ${isActive ? 'active-override' : ''}`;
    };

    return (
      <ul className={`nav flex-column ${props.className || ""}`}>
        <h6 className="fw-bold" style={{ color: "grey", padding: "5px" }}>
          Gestión
        </h6>

        {/* División (Clave: 'divisiones') */}
        <li className="nav-item">
          <NavLink // 🌟 Usamos NavLink
            className={getNavLinkClass}
            to="/dashboard/divisiones"
            onMouseEnter={() => handleHover('divisiones')} // 👈 Usa la clave
            onMouseLeave={handleMouseOut} // 👈 Usa la función única
            // 🌟 Aplicamos el estilo condicionalmente
            style={({ isActive }) => menuLinkStyle('divisiones', isActive)}
            onClick={handleLinkClick} 
          >
            <FaList style={linkBaseStyle} />
            <span style={{ color: "var(--sipre-text-green)" }}>Divisiones</span>
          </NavLink>
        </li>

        {/* Trabajadores (Clave: 'trabajadores') */}
        <li className="nav-item">
          <NavLink
            className={getNavLinkClass}
            to="/dashboard/trabajadores"
            onMouseEnter={() => handleHover('trabajadores')}
            onMouseLeave={handleMouseOut}
            style={({ isActive }) => menuLinkStyle('trabajadores', isActive)}
            onClick={handleLinkClick}
          >
            <FaUsers style={linkBaseStyle} />
            <span style={{ color: "var(--sipre-text-green)" }}>Trabajadores</span>
          </NavLink>
        </li>

        {/* Administradores (solo para rol 2) (Clave: 'administradores') */}
        {userRole === 2 && (
          <li className="nav-item">
            <NavLink
              className={getNavLinkClass}
              to="/dashboard/administradores"
              onMouseEnter={() => handleHover('administradores')}
              onMouseLeave={handleMouseOut}
              style={({ isActive }) => menuLinkStyle('administradores', isActive)}
              onClick={handleLinkClick}
            >
              <FaUserTie style={linkBaseStyle} />
              <span style={{ color: "var(--sipre-text-green)" }}>Administradores</span>
            </NavLink>
          </li>
        )}

        {/* Centro de Reporte (Clave: 'reporte') */}
        <li className="nav-item">
          <NavLink
            className={getNavLinkClass}
            to="/dashboard/reporte"
            onMouseEnter={() => handleHover('reporte')}
            onMouseLeave={handleMouseOut}
            style={({ isActive }) => menuLinkStyle('reporte', isActive)}
            onClick={handleLinkClick}
          >
            <FaChartPie style={linkBaseStyle} />
            <span style={{ color: "var(--sipre-text-green)" }}>Centro de Reporte</span>
          </NavLink>
        </li>

        {/* Compras (Clave: 'compras') */}
        <li className="nav-item">
          <NavLink
            className={getNavLinkClass}
            to="/dashboard/compras"
            onMouseEnter={() => handleHover('compras')}
            onMouseLeave={handleMouseOut}
            style={({ isActive }) => menuLinkStyle('compras', isActive)}
            onClick={handleLinkClick}
          >
            <FaShoppingBag style={linkBaseStyle} />
            <span style={{ color: "var(--sipre-text-green)" }}>Compras</span>
          </NavLink>
        </li>

        {/* Transacciones (Clave: 'transacciones') */}
        <li className="nav-item">
          <NavLink
            className={getNavLinkClass}
            to="/dashboard/transacciones"
            onMouseEnter={() => handleHover('transacciones')}
            onMouseLeave={handleMouseOut}
            style={({ isActive }) => menuLinkStyle('transacciones', isActive)}
            onClick={handleLinkClick}
          >
            <FaCreditCard style={linkBaseStyle} />
            <span style={{ color: "var(--sipre-text-green)" }}>Transacciones</span>
          </NavLink>
        </li>

        <h6 className="fw-bold" style={{ color: "grey", padding: "10px" }}>
          Usuario:
        </h6>

        {/* Usuario Info (Clave: 'usuario') */}
        <li className="nav-item">
          <NavLink
            className={getNavLinkClass}
            to="/dashboard/infoadmin"
            onMouseEnter={() => handleHover('usuario')}
            onMouseLeave={handleMouseOut}
            style={({ isActive }) => menuLinkStyle('usuario', isActive)}
            onClick={handleLinkClick}
          >
            <FaRegUserCircle style={linkBaseStyle} />
            <span style={{ color: "var(--sipre-text-green)" }}>
              {storedName} {storedApellido}
            </span>
          </NavLink>
        </li>
      </ul>
    );
  };

  SidebarContent.propTypes = {
    className: PropTypes.string,
  };

  return (
    <div className="container-fluid p-0 h-100">
      <div className="h-100 row g-0">
        
        {/* Sidebar para pantallas grandes */}
        <div
          className="col-lg-2 d-none d-lg-block"
          style={{
            backgroundColor: "var(--sipre-surface)",
            borderRight: "2px solid #ddd",
            height: "100vh",
            paddingTop: "30px",
            boxShadow: "2px 0px 4px rgba(0,0,0,0.1)",
          }}
        >
          {/* ... (Logo y Título sin cambios) ... */}
          <div className="container-fluid mb-4">
            <div className="justify-content-center align-items-center row">
              <div className="col-12 text-center">
                <img
                  src={SIPREImage}
                  alt="Logo"
                  style={{ width: "100px", marginBottom: "10px" }}
                />
                <h2
                  className="fw-bold"
                  style={{
                    fontSize: "1.7em",
                    marginBottom: "5px",
                    color: "var(--sipre-text-green)"
                  }}
                >
                  SIPRE
                </h2>
                <p
                  style={{
                    color: "grey",
                    fontSize: "0.7em",
                    marginBottom: "10px",
                  }}
                >
                  Préstamos empresariales
                </p>
              </div>
            </div>
          </div>
          <SidebarContent />
        </div>

        {/* Contenido Principal y Navbar Superior */}
        <div className="col-12 col-lg-10 p-0">
          
          <nav
            className="navbar navbar-light d-none d-lg-block"
            style={{
              backgroundColor: "var(--sipre-surface)",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              padding: "10px 20px",
              position: "sticky", 
              top: 0,
              zIndex: 1020
            }}
          >
            <div className="container-fluid">
              <h2
                className="mb-0 navbar-brand"
                style={{ color: "var(--sipre-text-green)" }}
              >
                Administración
              </h2>

              <div>
                <ThemeToggle inline />
                <button
                  onClick={handleLogout}
                  onMouseEnter={() => handleHover('logout')}
                  onMouseLeave={handleMouseOut}
                  style={logoutButtonStyle(hoveredItem === 'logout')}
                >
                  <IoIosLogOut style={{ marginRight: "10px", fontSize: "1.5em" }} />
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            </div>
          </nav>
          
          {/* Navbar visible en móvil */}
          <nav 
            className="navbar navbar-light d-lg-none"
            style={{
              backgroundColor: "var(--sipre-surface)",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              padding: "10px",
              position: "sticky", 
              top: 0,
              zIndex: 1020
            }}
          >
            <div className="container-fluid">
              {/* Botón de Hamburguesa para Offcanvas */}
              <button
                className="navbar-toggler"
                type="button"
                data-bs-toggle="offcanvas"
                data-bs-target="#offcanvasNavbar"
                aria-controls="offcanvasNavbar"
                style={{ border: "none" }}
              >
                <span className="navbar-toggler-icon"></span>
              </button>
              
              <h2
                className="m-0 navbar-brand"
                style={{ color: "var(--sipre-text-green)", fontSize: "1.5rem" }}
              >
                Administración
              </h2>

              {/* Botón de Logout Móvil */}
              <ThemeToggle inline />
              <button
                onClick={handleLogout}
                style={{ background: 'none', border: 'none', color: "var(--sipre-text-green)", padding: 0 }}
              >
                <IoIosLogOut style={{ fontSize: "2em" }} />
              </button>
            </div>
          </nav>

          {/* Offcanvas (Menú Lateral Móvil) */}
          <div 
            className="offcanvas offcanvas-start" 
            tabIndex="-1" 
            id="offcanvasNavbar" 
            aria-labelledby="offcanvasNavbarLabel"
          >
            <div className="offcanvas-header" style={{ borderBottom: "1px solid #ddd" }}>
                <div className="align-items-center d-flex">
                    <img
                        src={SIPREImage}
                        alt="Logo"
                        style={{ width: "50px", marginRight: "10px" }}
                    />
                    <h5 className="offcanvas-title fw-bold" id="offcanvasNavbarLabel" style={{ color: "var(--sipre-text-green)" }}>
                        SIPRE
                    </h5>
                </div>
              <button 
                type="button" 
                className="text-reset btn-close" 
                data-bs-dismiss="offcanvas" 
                aria-label="Close"
              ></button>
            </div>
            <div className="offcanvas-body">
              <SidebarContent className="offcanvas-links" />
            </div>
          </div>
          
          <div className="container-fluid">
            <div className="content" style={{ padding: "20px" }}>
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;