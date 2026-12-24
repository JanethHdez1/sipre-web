import PasswordInput from "../../ui/PasswordInput";
import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import {
  Button,
  Container,
  Modal,
  Row,
  Col,
  Form,
  InputGroup,
} from "react-bootstrap";
import axios from "axios";
import Swal from "sweetalert2";
import { FiEye, FiEyeOff } from "react-icons/fi";

const apiUrl = import.meta.env.VITE_API_URL;

const InfoAdmin = () => {
  const [adminData, setAdminData] = useState({
    nombre: "",
    apellido: "",
    userAdmin: "",
    correo: "",
    id: "",
  });

  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const [newUsername, setNewUsername] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const storedName = localStorage.getItem("name") || "";
    const storedApellido = localStorage.getItem("apellido") || "";
    const storedUserAdmin = localStorage.getItem("userAdmin") || "";
    const storedCorreo = localStorage.getItem("email") || "";
    const storedId = localStorage.getItem("id") || "";

    setAdminData({
      nombre: storedName,
      apellido: storedApellido,
      userAdmin: storedUserAdmin,
      correo: storedCorreo,
      id: storedId,
    });
  }, []);

  const validateUsernameLocally = (username) => {
    const trimmed = (username || "").trim();
    if (!trimmed) return "El nombre de usuario es requerido.";
    if (trimmed.length < 5) return "El nombre de usuario debe tener al menos 5 caracteres.";
    if (/\s/.test(trimmed)) return "El nombre de usuario no puede contener espacios.";
    return null;
  };

  const handleUsernameChange = async () => {
    const validationError = validateUsernameLocally(newUsername);
    if (validationError) {
      await Swal.fire({ icon: "error", title: "Error", text: validationError });
      return;
    }

    const normalizedNew = newUsername.trim().toLowerCase();
    if (normalizedNew === (adminData.userAdmin || "").toLowerCase()) {
      await Swal.fire({ icon: "info", title: "Sin cambios", text: "El nombre de usuario es el mismo al actual." });
      setShowUsernameModal(false);
      return;
    }

    try {
      const confirm = await Swal.fire({
        title: "¿Está seguro de modificar su nombre de usuario?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#198754",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Sí, modificar",
        cancelButtonText: "Cancelar",
      });

      if (!confirm.value) return;

      let exists = false;
      try {
        const res = await axios.get(`${apiUrl}/admin/`);
        const list = res.data?.body || [];
        exists = list.some(
          (a) => (a.userAdmin || "").toString().toLowerCase() === normalizedNew
        );
      } catch {
      }

      if (exists) {
        await Swal.fire({ icon: "error", title: "Nombre existente", text: "El nombre de usuario ya está en uso. Elige otro." });
        return;
      }

      await axios.put(
        `${apiUrl}/admin/${adminData.id}/update-username`,
        null,
        { params: { newUsername: newUsername.trim() } }
      );

      localStorage.setItem("userAdmin", newUsername.trim());
      await Swal.fire({ icon: "success", title: "Actualizado", text: "Nombre de usuario actualizado correctamente.", timer: 1500, showConfirmButton: false });
      setAdminData((s) => ({ ...s, userAdmin: newUsername.trim() }));
      setShowUsernameModal(false);
      setNewUsername("");
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Ocurrió un error al actualizar el nombre de usuario. Intenta de nuevo.",
      });
    }
  };

  const passwordMeetsRequirements = (password) => {
    if (!password) return false;
    const lengthOk = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*()_\-+={}[\]|\\:;"'<>,.?/]/.test(password);
    return lengthOk && hasUpper && hasLower && hasNumber && hasSpecial;
  };

  const handlePasswordChange = async () => {
    if (!newPassword && !confirmNewPassword) {
      await Swal.fire({ icon: "info", title: "Sin cambios", text: "No se modificó la contraseña." });
      setShowPasswordModal(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      await Swal.fire({ icon: "error", title: "Error", text: "Las contraseñas no coinciden." });
      return;
    }

    const problems = [];
    if (newPassword.length < 8) problems.push("mínimo 8 caracteres");
    if (!/[A-Z]/.test(newPassword)) problems.push("al menos 1 mayúscula");
    if (!/[a-z]/.test(newPassword)) problems.push("al menos 1 minúscula");
    if (!/[0-9]/.test(newPassword)) problems.push("al menos 1 número");
    if (!/[!@#$%^&*()_\-+={}[\]|\\:;"'<>,.?/]/.test(newPassword)) problems.push("al menos 1 carácter especial");

    if (problems.length > 0) {
      await Swal.fire({
        icon: "error",
        title: "Contraseña no válida",
        html: `La contraseña debe cumplir: <ul style="text-align:left;">${problems.map(p => `<li>${p}</li>`).join("")}</ul>`
      });
      return;
    }

    try {
      const confirm = await Swal.fire({
        title: "¿Confirmar cambio de contraseña?",
        text: "Se actualizará la contraseña del administrador.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#198754",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Sí, actualizar",
        cancelButtonText: "Cancelar",
      });

      if (!confirm.value) return;

      await axios.put(
        `${apiUrl}/admin/${adminData.id}/update-password`,
        null,
        { params: { currentPassword, newPassword } }
      );

      await Swal.fire({ icon: "success", title: "Contraseña actualizada", showConfirmButton: false, timer: 1500 });
      setShowPasswordModal(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Ocurrió un error al actualizar la contraseña. Intenta de nuevo.",
      });
    }
  };

  const readOnlyInputStyle = {
    backgroundColor: "var(--sipre-surface)",
    color: "var(--bs-body-color)",
    borderColor: "#e9ecef",
  };

  return (
    <Container fluid className="p-3 my-3">
      <Row className="align-items-start gx-4 gy-3">
        <Col xs={12}>
          <h5 className="mb-0">Información del administrador</h5>
        </Col>

        <Col xs={12} md={7} lg={8}>
          <Form>
            <Row>
              <Col xs={12} md={6}>
                <Form.Group className="mb-3" controlId="adminNombre">
                  <Form.Label>Nombre</Form.Label>
                  <Form.Control type="text" readOnly disabled value={adminData.nombre} style={readOnlyInputStyle} />
                </Form.Group>
              </Col>

              <Col xs={12} md={6}>
                <Form.Group className="mb-3" controlId="adminApellido">
                  <Form.Label>Apellidos</Form.Label>
                  <Form.Control minLength={2} maxLength={100} type="text" readOnly disabled value={adminData.apellido} style={readOnlyInputStyle} />
                </Form.Group>
              </Col>

              <Col xs={12} md={6}>
                <Form.Group className="mb-3" controlId="adminUsuario">
                  <Form.Label>Usuario</Form.Label>
                  <Form.Control minLength={5} maxLength={25} type="text" readOnly disabled value={adminData.userAdmin} style={readOnlyInputStyle} />
                </Form.Group>
              </Col>

              <Col xs={12} md={6}>
                <Form.Group className="mb-0" controlId="adminCorreo">
                  <Form.Label>Correo electrónico</Form.Label>
                  <Form.Control type="text" readOnly disabled value={adminData.correo} style={readOnlyInputStyle} />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Col>

        <Col xs={12} md={5} lg={4} className="align-items-center d-flex">
          <div className="flex-column gap-2 w-100 d-flex">
            <Button variant="success" className="w-100" onClick={() => setShowUsernameModal(true)}>
              Cambiar nombre de usuario
            </Button>

            <Button variant="outline-success" className="w-100" onClick={() => setShowPasswordModal(true)}>
              Cambiar contraseña
            </Button>
          </div>
        </Col>
      </Row>

      <Modal
        show={showUsernameModal}
        onHide={() => {
          setShowUsernameModal(false);
          setNewUsername("");
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Cambiar nombre de usuario</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group controlId="newUsername">
              <Form.Label>Nuevo nombre de usuario</Form.Label>
              <Form.Control
                type="text"
                placeholder="Ingresa nuevo nombre de usuario"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                maxLength={50}
                autoFocus
              />
              <Form.Text className="text-muted">Mínimo 5 caracteres. Sin espacios.</Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer className="justify-content-between d-flex">
          <Button variant="success" onClick={handleUsernameChange}>
            Guardar cambios
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setShowUsernameModal(false);
              setNewUsername("");
            }}
          >
            Cancelar
          </Button>
          
        </Modal.Footer>
      </Modal>

      <Modal
        show={showPasswordModal}
        onHide={() => {
          setShowPasswordModal(false);
          setCurrentPassword("");
          setNewPassword("");
          setConfirmNewPassword("");
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Cambiar contraseña</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3" controlId="currentPassword">
              <Form.Label>Contraseña actual</Form.Label>
              <PasswordInput maxLength={72}
                as={Form.Control}
                placeholder="Ingresa tu contraseña actual (si aplica)"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="newPassword">
              <Form.Label>Nueva contraseña</Form.Label>
              <InputGroup>
                <Form.Control minLength={8} maxLength={72}
                  type={showPassword ? "text" : "password"}
                  placeholder="Nueva contraseña"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  aria-describedby="toggle-new-pass"
                />
                <InputGroup.Text
                  id="toggle-new-pass"
                  style={{ cursor: "pointer" }}
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </InputGroup.Text>
              </InputGroup>
              <Form.Text className="text-muted">
                Debe tener mínimo 8 caracteres, 1 mayúscula, 1 minúscula, 1 número y 1 carácter especial.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-0" controlId="confirmNewPassword">
              <Form.Label>Confirmar nueva contraseña</Form.Label>
              <InputGroup>
                <Form.Control minLength={8} maxLength={72}
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Repite la nueva contraseña"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  aria-describedby="toggle-confirm-pass"
                />
                <InputGroup.Text
                  id="toggle-confirm-pass"
                  style={{ cursor: "pointer" }}
                  onClick={() => setShowConfirmPassword((s) => !s)}
                >
                  {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                </InputGroup.Text>
              </InputGroup>
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer className="justify-content-between d-flex">
          <Button variant="success" onClick={handlePasswordChange}>
            Guardar cambios
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setShowPasswordModal(false);
              setCurrentPassword("");
              setNewPassword("");
              setConfirmNewPassword("");
            }}
          >
            Cancelar
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default InfoAdmin;
