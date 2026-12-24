import { FiEye, FiEyeOff } from "react-icons/fi";
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import SIPREImage from "../../../public/assets/images/SIPRE1.png";
import SIPRElogo from "../../../public/assets/images/logo2.png";

//RUTA DE LA API
const apiUrl = import.meta.env.VITE_API_URL;


const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await axios.post(`${apiUrl}/admin/login`, {
        userAdmin: username.trim(),
        password,
      });
      ["token", "role", "name", "apellido", "userAdmin", "email", "id"].forEach((key) =>
        localStorage.setItem(key, data[key])
      );
      navigate("/dashboard/divisiones");
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) setError("Usuario o contraseña incorrectos.");
      else if (status === 403) setError("Tu cuenta está desactivada. Contacta al administrador.");
      else setError("No pudimos conectar con el servidor. Intenta de nuevo en unos minutos.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-vh-100 d-flex align-items-center justify-content-center p-3">
      <div className="card login-card w-100 shadow">
        <div className="row g-0">
          <div className="col-md-5 d-none d-md-flex align-items-center justify-content-center login-brand p-4">
            <img src={SIPREImage} alt="" className="img-fluid" />
          </div>
          <form className="col-md-7 p-4 p-lg-5" onSubmit={handleSubmit}>
            <img src={SIPRElogo} alt="SIPRE" width="100" className="mb-3" />
            <h1 className="h3 mb-4">Iniciar sesión</h1>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            <label className="form-label" htmlFor="username">Usuario</label>
            <input maxLength={50} id="username" className="form-control form-control-lg mb-3" autoComplete="username"
              required value={username} onChange={(e) => setUsername(e.target.value)} />
            <label className="form-label" htmlFor="password">Contraseña</label>
            <div className="input-group mb-2">
              <input maxLength={72} id="password" type={showPassword ? "text" : "password"} className="form-control form-control-lg"
                autoComplete="current-password" required value={password}
                onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="btn btn-outline-secondary" aria-pressed={showPassword} aria-label="Mostrar u ocultar contraseña"
                onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            <Link className="small d-inline-block mb-4" style={{ color: "var(--sipre-text-green)" }} to="/recuperar">
              ¿Olvidaste tu contraseña?
            </Link>
            <button type="submit" className="btn btn-sipre btn-lg w-100" disabled={loading}>
              {loading ? "Iniciando sesión…" : "Iniciar sesión"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};

export default Login;
