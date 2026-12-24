import React, { useState, useEffect } from "react";
import { Button, Container, Modal, Row, Form, Card, Col, InputGroup } from "react-bootstrap";
import { AiFillEdit } from "react-icons/ai";
import { HiArrowSmRight, HiArrowSmLeft } from "react-icons/hi";
import { FaPlus } from "react-icons/fa";
import { FiEye, FiEyeOff } from "react-icons/fi";
import "bootstrap/dist/css/bootstrap.min.css";
import { useTable, usePagination, useGlobalFilter } from "react-table";
import axios from 'axios';
import Swal from 'sweetalert2';
import { useFormik } from "formik";
import * as Yup from 'yup';

const apiUrl = import.meta.env.VITE_API_URL;

const ConsultaAdministradores = () => {
  const [administradores, setAdministradores] = useState([]);
  const [editAdministradorId, setEditAdministradorId] = useState(null);
  const [selectedAdministrador, setSelectedAdministrador] = useState(null);
  const [show, setShow] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const fetchAdministradores = async () => {
      try {
        const response = await axios.get(`${apiUrl}/admin/`);
        setAdministradores(response.data.body);
      } catch (error) {
        console.error('Error al obtener las divisiones:', error);
      }
    };

    fetchAdministradores();
  }, []);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validationSchema = Yup.object().shape({
    name: Yup
      .string()
      .required('El nombre es requerido')
      .min(5, 'El nombre no puede tener menos de 5 caracteres'),
    apellido: Yup
      .string()
      .required('Los apellidos son requeridos')
      .min(5, 'Los apellidos no pueden tener menos de 5 caracteres'),
    userAdmin: Yup
      .string()
      .required('El usuario es requerido')
      .min(5, 'El usuario no puede tener menos de 5 caracteres')
      .test('existingUserAdmin', 'Usuario existente. Ingresa un nuevo usuario', function (value) {
        const lowerCaseUserAdmin = value.toLowerCase();
        return !administradores.find(administrador => administrador.userAdmin.toLowerCase() === lowerCaseUserAdmin);
      }),
    email: Yup
      .string()
      .required('El correo electrónico es requerido')
      .min(5, 'El correo electrónico no puede tener menos de 5 caracteres')
      .matches(emailRegex, 'El correo electrónico no tiene un formato válido')
      .test('emailExists', 'El correo electrónico ya está en uso', function (value) {
        return !administradores.some(administrador => administrador.email === value);
      }),
    password: Yup
      .string()
      .required('La contraseña es requerida')
      .min(8, 'La contraseña no puede tener menos de 8 caracteres')
      .matches(
        /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_])(?!.*\s).*$/,
        'La contraseña debe contener al menos 1 número, 1 letra mayúscula, 1 letra minúscula, 1 carácter especial y no debe contener espacios en blanco'
      )
  });

  const formik = useFormik({
    initialValues: {
      name: '',
      apellido: '',
      userAdmin: '',
      email: '',
      password: '',
      status: true,
    },
    validationSchema: validationSchema,
    onSubmit: (values) => {
      handleAdd(values);
    },
  });

  const columns = React.useMemo(
    () => [
      {
        Header: 'Nombre',
        accessor: 'name',
      },
      {
        Header: 'Apellido',
        accessor: 'apellido',
      },
      {
        Header: 'Usuario',
        accessor: 'userAdmin',
      },
      {
        Header: 'Correo',
        accessor: 'email',
      },
      {
        Header: 'Estatus',
        accessor: 'status',
        Cell: ({ value, row }) => (
          <div
            className="justify-content-center align-items-center d-flex"
            style={{ height: "100%" }}
          >
            <span className="badge" style={getCellStyle(value ? 'Activo' : 'Inactivo', row.original.status)}>
              {value ? 'Activo' : 'Inactivo'}
            </span>
          </div>
        ),
      },
      {
        Header: 'Acciones',
        Cell: ({ row }) => (
          <Button variant="warning" size="sm" onClick={() => handleEditShow(row.original.id)}>
            <AiFillEdit />
          </Button>
        ),
      },
    ],
    []
  );

  const getCellStyle = (status) => {
    const baseStyle = {
      padding: "8px 15px",
      borderRadius: "25px",
      fontSize: "0.75rem",
      fontWeight: "bold",
      display: "inline-block",
      minWidth: "70px",
      textAlign: "center",
      transition: "all 0.3s ease",
    };

    if (status === "Activo") {
      return {
        ...baseStyle,
        backgroundColor: "rgba(45, 117, 65, 0.15)",
        color: "var(--sipre-text-green)",
      };
    } else {
      return {
        ...baseStyle,
        backgroundColor: "rgba(211, 51, 51, 0.15)",
        color: "#d33",
      };
    }
  };

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    page,
    nextPage,
    previousPage,
    canNextPage,
    canPreviousPage,
    pageOptions,
    state,
    setGlobalFilter,
  } = useTable(
    {
      columns,
      data: administradores,
      initialState: { pageSize: 10 },
    },
    useGlobalFilter,
    usePagination
  );

  const { globalFilter, pageIndex } = state;

  const handleClose = () => {
    formik.resetForm();
    setShow(false);
  };

  const handleShow = () => setShow(true);

  const handleAdd = async () => {
    try {
      const response = await axios.get(`${apiUrl}/admin/`);

      await axios.post(`${apiUrl}/admin/`, formik.values);

      await Swal.fire({
        icon: 'success',
        title: 'Administrador agregado',
        text: 'El administrador se agregó correctamente.',
        confirmButtonColor: '#2D7541',
        didClose: () => {
          window.location.reload();
        }
      });
    } catch (error) {
      console.error('Error al agregar el administrador:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Ocurrió un error al agregar al administrador. Por favor, inténtalo de nuevo.',
        confirmButtonColor: '#2D7541',
      });
    }
    setShow(false);
  };

  const handleEditClose = () => {
    setShowEdit(false);
    setEditAdministradorId(null);
    setSelectedAdministrador(null);
  };

  const handleEditShow = async (id) => {
    try {
      const response = await axios.get(`${apiUrl}/admin/${id}`);
      setSelectedAdministrador(response.data.body);
      setEditAdministradorId(id);
      setShowEdit(true);
    } catch (error) {
      console.error('Error al obtener el administrador para editar:', error);
    }
  };

  const handleEditSave = async () => {
    try {
      if (selectedAdministrador.status === false) {
        const result = await Swal.fire({
          title: '¿Estás seguro?',
          text: 'Si desactivas al administrador perderá el acceso a la plataforma.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#2D7541',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Sí, desactivar administrador'
        });

        if (!result.isConfirmed) {
          return;
        }
      }

      await axios.put(`${apiUrl}/admin/${editAdministradorId}`, selectedAdministrador);

      await Swal.fire({
        icon: 'success',
        title: 'Administrador modificado',
        text: 'El administrador se modificó correctamente.',
        confirmButtonColor: '#2D7541',
        didClose: () => {
          window.location.reload();
        }
      });
    } catch (error) {
      console.error('Error al modificar el administrador:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Ocurrió un error al modificar al administrador. Por favor, inténtalo de nuevo.',
        confirmButtonColor: '#2D7541',
      });
    }
    setShowEdit(false);
  };

  const [search, setSearch] = useState(globalFilter || "");

  const filteredAdministradores = React.useMemo(() => {
    const q = (search || "").trim().toLowerCase();
    if (!q) return administradores;
    return administradores.filter((admin) => {
      const name = String(admin.name || "").toLowerCase();
      const apellido = String(admin.apellido || "").toLowerCase();
      const userAdmin = String(admin.userAdmin || "").toLowerCase();
      const email = String(admin.email || "").toLowerCase();
      const status = admin.status ? "activo" : "inactivo";
      return (
        name.includes(q) ||
        apellido.includes(q) ||
        userAdmin.includes(q) ||
        email.includes(q) ||
        status.includes(q)
      );
    });
  }, [administradores, search]);

  return (
    <>
      <div className="container-fluid p-3 my-3">
        <Row className="mb-3 align-items-center">
          <Col xs={12} md={4} className="mb-2 mb-md-0 d-grid d-md-block">
            <Button variant="success" onClick={handleShow}>
              Añadir Administrador <FaPlus />
            </Button>
          </Col>

          <Col xs={12} md={{ span: 5, offset: 3 }}>
            <Form.Group>
              <Form.Control maxLength={100}
                type="text"
                placeholder="Buscar administrador..."
                value={search}
                onChange={(e) => {
                  const v = e.target.value;
                  setSearch(v);
                  setGlobalFilter && setGlobalFilter(v);
                }}
              />
            </Form.Group>
          </Col>
        </Row>
      </div>

      <div className="container-fluid d-none d-md-block">
        <div className="row">
          <div className="col-12">
            <table
              {...getTableProps()}
              className="table table-hover"
              style={{
                borderCollapse: "collapse",
                width: "100%",
                marginTop: "20px",
              }}
            >
              <thead className="thead-light">
                {headerGroups.map((headerGroup) => (
                  <tr
                    key={headerGroup.id}
                    {...headerGroup.getHeaderGroupProps()}
                  >
                    {headerGroup.headers.map((column) => (
                      <th
                        key={column.id}
                        className="text-center"
                        {...column.getHeaderProps()}
                      >
                        {column.render("Header")}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="text-center" {...getTableBodyProps()}>
                {filteredAdministradores.map((admin) => (
                  <tr key={admin.id}>
                    <td>{admin.name}</td>
                    <td>{admin.apellido}</td>
                    <td>{admin.userAdmin}</td>
                    <td>{admin.email}</td>
                    <td>
                      <div
                        className="justify-content-center align-items-center d-flex"
                        style={{ height: "100%" }}
                      >
                        <span
                          className="badge"
                          style={getCellStyle(
                            admin.status ? "Activo" : "Inactivo"
                          )}
                        >
                          {admin.status ? "Activo" : "Inactivo"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <Button
                        variant="warning"
                        size="sm"
                        onClick={() => handleEditShow(admin.id)}
                      >
                        <AiFillEdit />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Row className="mt-3 align-items-center">
            <Col
              xs={12}
              md={6}
              className="mb-2 mb-md-0 text-center text-md-start"
            >
              <span>
                Página{" "}
                <strong>
                  {pageIndex + 1} de {pageOptions.length}
                </strong>{" "}
              </span>
            </Col>
            <Col
              xs={12}
              md={6}
              className="justify-content-center justify-content-md-end d-flex"
            >
              <Button
                variant="outline-success"
                onClick={() => previousPage()}
                disabled={!canPreviousPage}
                className="me-2"
                size="sm"
              >
                <HiArrowSmLeft /> Anterior
              </Button>
              <Button
                variant="success"
                onClick={() => nextPage()}
                disabled={!canNextPage}
                size="sm"
              >
                Siguiente <HiArrowSmRight />
              </Button>
            </Col>
          </Row>
        </div>
      </div>

      <div className="container d-block d-md-none">
        <div className="row">
          {filteredAdministradores.map((admin) => (
            <React.Fragment key={admin.id}>
              <div className="col-12 mb-3">
                <Card>
                  <Card.Body>
                    <Card.Title className="justify-content-between align-items-center d-flex">
                      <div>
                        <strong>{admin.name} {admin.apellido}</strong>
                        <div className="text-muted">{admin.userAdmin}</div>
                      </div>
                      <div>
                        <span
                          className="me-2"
                          style={getCellStyle(admin.status ? "Activo" : "Inactivo")}
                        >
                          {admin.status ? "Activo" : "Inactivo"}
                        </span>
                      </div>
                    </Card.Title>
                    <Card.Text as="div">
                      <div>
                        <strong>Correo:</strong> {admin.email}
                      </div>
                    </Card.Text>
                    <div className="justify-content-between mt-2 d-flex">
                      <div>
                        <Button
                          variant="warning"
                          size="sm"
                          onClick={() => handleEditShow(admin.id)}
                          className="me-2"
                        >
                          <AiFillEdit />
                        </Button>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </div>

              {admin.id === filteredAdministradores[filteredAdministradores.length - 1]?.id && (
                <div className="col-12">
                  <Row className="mt-3 align-items-center">
                    <Col xs={12} className="mb-2 text-center">
                      <span>
                        Página{" "}
                        <strong>
                          {pageIndex + 1} de {pageOptions.length || 1}
                        </strong>
                      </span>
                    </Col>
                    <Col xs={12} className="justify-content-center d-flex">
                      <Button
                        variant="outline-success"
                        onClick={() => previousPage()}
                        disabled={!canPreviousPage}
                        className="me-2"
                        size="sm"
                      >
                        <HiArrowSmLeft /> Anterior
                      </Button>
                      <Button
                        variant="success"
                        onClick={() => nextPage()}
                        disabled={!canNextPage}
                        size="sm"
                      >
                        Siguiente <HiArrowSmRight />
                      </Button>
                    </Col>
                  </Row>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <Modal show={show} onHide={handleClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>Añadir Administrador</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Container>
            <Form onSubmit={formik.handleSubmit}>
              <Row className="mb-3">
                <Form.Label className="mb-2 fw-semibold">Nombre:</Form.Label>
                <Form.Control minLength={2} maxLength={100}
                  type="text"
                  placeholder=""
                  name="name"
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={
                    formik.touched.name && formik.errors.name
                      ? "is-invalid"
                      : formik.touched.name
                        ? "is-valid"
                        : ""
                  }
                />
                {formik.touched.name && formik.errors.name && (
                  <div className="invalid-feedback d-block">{formik.errors.name}</div>
                )}
              </Row>
              <Row className="mb-3">
                <Form.Label className="mb-2 fw-semibold">Apellidos:</Form.Label>
                <Form.Control minLength={2} maxLength={100}
                  type="text"
                  placeholder=""
                  name="apellido"
                  value={formik.values.apellido}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={
                    formik.touched.apellido && formik.errors.apellido
                      ? "is-invalid"
                      : formik.touched.apellido
                        ? "is-valid"
                        : ""
                  }
                />
                {formik.touched.apellido && formik.errors.apellido && (
                  <div className="invalid-feedback d-block">{formik.errors.apellido}</div>
                )}
              </Row>
              <Row className="mb-3">
                <Form.Label className="mb-2 fw-semibold">Usuario:</Form.Label>
                <Form.Control minLength={5} maxLength={25}
                  type="text"
                  placeholder=""
                  name="userAdmin"
                  value={formik.values.userAdmin}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={
                    formik.touched.userAdmin && formik.errors.userAdmin
                      ? "is-invalid"
                      : formik.touched.userAdmin
                        ? "is-valid"
                        : ""
                  }
                />
                {formik.touched.userAdmin && formik.errors.userAdmin && (
                  <div className="invalid-feedback d-block">{formik.errors.userAdmin}</div>
                )}
              </Row>
              <Row className="mb-3">
                <Form.Label className="mb-2 fw-semibold">Correo electrónico:</Form.Label>
                <Form.Control minLength={5} maxLength={100}
                  type="text"
                  placeholder=""
                  name="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={
                    formik.touched.email && formik.errors.email
                      ? "is-invalid"
                      : formik.touched.email
                        ? "is-valid"
                        : ""
                  }
                />
                {formik.touched.email && formik.errors.email && (
                  <div className="invalid-feedback d-block">{formik.errors.email}</div>
                )}
              </Row>
              <Row className="mb-3">
                <Form.Label className="mb-2 fw-semibold">Contraseña</Form.Label>
                <InputGroup>
                  <Form.Control minLength={8} maxLength={72}
                    type={showPassword ? "text" : "password"}
                    placeholder="Contraseña"
                    name="password"
                    value={formik.values.password}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    aria-describedby="toggle-new-pass"
                    className={
                      formik.touched.password && formik.errors.password
                        ? "is-invalid"
                        : formik.touched.password
                          ? "is-valid"
                          : ""
                    }
                  />
                  <InputGroup.Text
                    id="toggle-new-pass"
                    style={{ cursor: "pointer" }}
                    onClick={() => setShowPassword((s) => !s)}
                    role="button"
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </InputGroup.Text>
                </InputGroup>
                {formik.touched.password && formik.errors.password && (
                  <div className="invalid-feedback d-block">{formik.errors.password}</div>
                )}
              </Row>
            </Form>
          </Container>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={formik.handleSubmit}>
            Crear
          </Button>
          <Button variant="secondary" onClick={handleClose}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showEdit} onHide={handleEditClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>Modificar administrador</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Container>
            <Row className="mb-3">
              <Form.Label className="mb-2 fw-semibold">Nombre:</Form.Label>
              <Form.Control minLength={2} maxLength={100}
                type="text"
                placeholder=""
                value={selectedAdministrador?.name || ''}
                onChange={(e) => setSelectedAdministrador({ ...selectedAdministrador, name: e.target.value })}
                disabled={selectedAdministrador?.status === false}
              />
            </Row>
            <Row className="mb-3">
              <Form.Label className="mb-2 fw-semibold">Apellidos:</Form.Label>
              <Form.Control minLength={2} maxLength={100}
                type="text"
                placeholder=""
                value={selectedAdministrador?.apellido || ''}
                onChange={(e) => setSelectedAdministrador({ ...selectedAdministrador, apellido: e.target.value })}
                disabled={selectedAdministrador?.status === false}
              />
            </Row>
            <Row className="mb-3">
              <Form.Label className="mb-2 fw-semibold">Usuario:</Form.Label>
              <Form.Control minLength={5} maxLength={25}
                type="text"
                placeholder=""
                value={selectedAdministrador?.userAdmin || ''}
                onChange={(e) => setSelectedAdministrador({ ...selectedAdministrador, userAdmin: e.target.value })}
                disabled={selectedAdministrador?.status === false}
              />
            </Row>
            <Row className="mb-3">
              <Form.Label className="mb-2 fw-semibold">Correo electrónico:</Form.Label>
              <Form.Control minLength={5} maxLength={100}
                type="text"
                placeholder=""
                value={selectedAdministrador?.email || ''}
                onChange={(e) => setSelectedAdministrador({ ...selectedAdministrador, email: e.target.value })}
                disabled={selectedAdministrador?.status === false}
              />
            </Row>
            <Row className="mb-3">
              <Form.Label className="mb-2 fw-semibold">Estatus:</Form.Label>
              <Form.Control
                as="select"
                value={selectedAdministrador?.status ? 'Activo' : 'Inactivo'}
                onChange={(e) => setSelectedAdministrador({ ...selectedAdministrador, status: e.target.value === 'Activo' })}
              >
                <option>Activo</option>
                <option>Inactivo</option>
              </Form.Control>
            </Row>
          </Container>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={handleEditSave}>
            Guardar cambios
          </Button>
          <Button variant="secondary" onClick={handleEditClose}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ConsultaAdministradores;
