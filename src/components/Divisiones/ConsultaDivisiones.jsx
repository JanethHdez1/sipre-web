import React, { useState, useEffect } from "react";
import {
  Button,
  Container,
  Modal,
  Row,
  Form,
  Card,
  Col,
} from "react-bootstrap";
import { AiFillEdit } from "react-icons/ai";
import { HiArrowSmRight, HiArrowSmLeft } from "react-icons/hi";
import { FaPlus, FaFileAlt } from "react-icons/fa";
import "bootstrap/dist/css/bootstrap.min.css";
import { useTable, usePagination, useGlobalFilter } from "react-table";
import axios from "axios";
import Swal from "sweetalert2";
import { useFormik } from "formik";
import * as Yup from "yup";

// RUTA DE LA API
const apiUrl = import.meta.env.VITE_API_URL;

const ConsultaDivisiones = () => {
  const [divisiones, setDivisiones] = useState([]);
  const [editDivisionId, setEditDivisionId] = useState(null);
  const [selectedDivision, setSelectedDivision] = useState(null);
  const [show, setShow] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const fetchDivisiones = async () => {
    try {
      const response = await axios.get(`${apiUrl}/division/`);
      setDivisiones(response.data.body || []);
    } catch (error) {
      console.error("Error al obtener las divisiones:", error);
      setDivisiones([]);
    }
  };

  useEffect(() => {
    fetchDivisiones();
  }, []);

  const validationSchema = Yup.object().shape({
    name: Yup.string()
      .required("El nombre es requerido")
      .max(50, "El nombre no puede tener más de 50 caracteres")
      .min(5, "El nombre no puede tener menos de 5 caracteres")
      .test(
        "existingName",
        "Nombre existente. Ingresa un nuevo nombre",
        function (value) {
          if (!value) return true;
          const lowerCaseName = String(value).trim().toLowerCase();
          return !divisiones.some(
            (division) =>
              String(division.name || "")
                .trim()
                .toLowerCase() === lowerCaseName
          );
        }
      ),
    siglas: Yup.string()
      .required("Las siglas son requeridas")
      .max(6, "Las siglas no pueden tener más de 6 caracteres")
      .min(2, "Las siglas no pueden tener menos de 2 caracteres")
      .test(
        "existingSiglas",
        "Siglas existentes. Ingresa nuevas siglas",
        function (value) {
          if (!value) return true;
          const lowerCaseSiglas = String(value).trim().toLowerCase();
          return !divisiones.some(
            (division) =>
              String(division.siglas || "")
                .trim()
                .toLowerCase() === lowerCaseSiglas
          );
        }
      ),
    saldo: Yup.string()
      .required("El monto es requerido")
      .test("saldo-validation", "El monto debe ser mayor que cero", (saldo) => {
        if (saldo === undefined || saldo === null || saldo === "") return false;
        const sanitized = String(saldo).replace(/,/g, ".").trim();
        const saldoNumber = parseFloat(sanitized);
        return !Number.isNaN(saldoNumber) && saldoNumber > 0;
      }),
  });

  const formik = useFormik({
    initialValues: {
      name: "",
      siglas: "",
      saldo: "",
      status: true,
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      await handleAdd(values);
      setSubmitting(false);
    },
  });

  // Generación PDF
  const generatePDF = async (id) => {
    try {
      const response = await axios.get(`${apiUrl}/buys/generatePDF/${id}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "compras.pdf");
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error al generar el PDF:", error);
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo generar el PDF.",
        confirmButtonColor: "#2D7541",
      });
    }
  };

  const columns = React.useMemo(
    () => [
      { Header: "División", accessor: "name" },
      { Header: "Sigla", accessor: "siglas" },
      { Header: "Monto", accessor: "saldo" },
      {
        Header: "Estatus",
        accessor: "status",
        Cell: ({ value, row }) => (
          <div
            className="justify-content-center align-items-center d-flex"
            style={{ height: "100%" }}
          >
            <span
              className="badge"
              style={getCellStyle(
                value ? "Activo" : "Inactivo",
                row.original.status
              )}
            >
              {value ? "Activo" : "Inactivo"}
            </span>
          </div>
        ),
      },
      {
        Header: "Acciones",
        Cell: ({ row }) => (
          <Button
            variant="warning"
            size="sm"
            onClick={() => handleEditShow(row.original.id)}
          >
            <AiFillEdit />
          </Button>
        ),
      },
    ],
    [divisiones]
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
      // Inactivo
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
      data: divisiones,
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

  const handleShow = () => {
    formik.resetForm();
    setShow(true);
  };

  // Crear división
  const handleAdd = async (values) => {
    try {
      const payload = {
        ...values,
        status: true,
        saldototal: values.saldo, // si tu backend espera saldototal
      };

      const response = await axios.post(`${apiUrl}/division/`, payload);

      await Swal.fire({
        icon: "success",
        title: "División agregada",
        text: "La división se agregó correctamente.",
        confirmButtonColor: "#2D7541",
      });

      await fetchDivisiones();
      setShow(false);
    } catch (error) {
      console.error("Error al agregar la división:", error);
      await Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error?.response?.data?.message ||
          "Ocurrió un error al agregar la división. Por favor, inténtalo de nuevo.",
        confirmButtonColor: "#2D7541",
      });
    }
  };

  // obtener datos y abrir modal de edición
  const handleEditShow = async (id) => {
    try {
      const response = await axios.get(`${apiUrl}/division/${id}`);
      setSelectedDivision(response.data.body);
      setEditDivisionId(id);
      setShowEdit(true);
    } catch (error) {
      console.error("Error al obtener la división para editar:", error);
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo obtener la división seleccionada.",
        confirmButtonColor: "#2D7541",
      });
    }
  };

  const validateEditUniqueness = (division) => {
    const name = String(division.name || "")
      .trim()
      .toLowerCase();
    const siglas = String(division.siglas || "")
      .trim()
      .toLowerCase();
    const id = division.id;

    const otherWithSameName = divisiones.find(
      (d) =>
        String(d.name || "")
          .trim()
          .toLowerCase() === name && d.id !== id
    );
    if (otherWithSameName)
      return {
        ok: false,
        field: "name",
        msg: "Nombre ya existe en otra división.",
      };

    const otherWithSameSiglas = divisiones.find(
      (d) =>
        String(d.siglas || "")
          .trim()
          .toLowerCase() === siglas && d.id !== id
    );
    if (otherWithSameSiglas)
      return {
        ok: false,
        field: "siglas",
        msg: "Siglas ya existen en otra división.",
      };

    return { ok: true };
  };

  const handleEditSave = async () => {
    try {
      if (
        !selectedDivision?.name ||
        String(selectedDivision.name).trim().length < 5
      ) {
        await Swal.fire({
          icon: "warning",
          title: "Nombre inválido",
          text: "El nombre debe tener al menos 5 caracteres.",
          confirmButtonColor: "#2D7541",
        });
        return;
      }
      if (
        !selectedDivision?.siglas ||
        String(selectedDivision.siglas).trim().length < 2
      ) {
        await Swal.fire({
          icon: "warning",
          title: "Siglas inválidas",
          text: "Las siglas deben tener al menos 2 caracteres.",
          confirmButtonColor: "#2D7541",
        });
        return;
      }

      const uniqueCheck = validateEditUniqueness(selectedDivision);
      if (!uniqueCheck.ok) {
        await Swal.fire({
          icon: "warning",
          title: "Validación",
          text: uniqueCheck.msg,
          confirmButtonColor: "#2D7541",
        });
        return;
      }

      if (selectedDivision.status === false) {
        const result = await Swal.fire({
          title: "¿Estás seguro?",
          text: "Si inactivas la división, quitarás el saldo a todos los trabajadores que le pertenecen.",
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#2D7541",
          cancelButtonColor: "#d33",
          confirmButtonText: "Sí, inactivar división",
        });

        if (!result.isConfirmed) return;
      }

      const response = await axios.put(
        `${apiUrl}/division/${editDivisionId}`,
        selectedDivision
      );

      await Swal.fire({
        icon: "success",
        title: "División modificada",
        text: "La división se modificó correctamente.",
        confirmButtonColor: "#2D7541",
      });

      await fetchDivisiones();
      setShowEdit(false);
      setEditDivisionId(null);
      setSelectedDivision(null);
    } catch (error) {
      console.error("Error al modificar la división:", error);
      await Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error?.response?.data?.message ||
          "Ocurrió un error al modificar la división. Por favor, inténtalo de nuevo.",
        confirmButtonColor: "#2D7541",
      });
    }
  };

  const [search, setSearch] = useState(globalFilter || "");

  const filteredDivisiones = React.useMemo(() => {
    const q = (search || "").trim().toLowerCase();
    if (!q) return divisiones;
    return divisiones.filter((d) => {
      const name = String(d.name || "").toLowerCase();
      const siglas = String(d.siglas || "").toLowerCase();
      const saldo = String(d.saldo || "").toLowerCase();
      const status = d.status ? "activo" : "inactivo";
      return (
        name.includes(q) ||
        siglas.includes(q) ||
        saldo.includes(q) ||
        status.includes(q)
      );
    });
  }, [divisiones, search]);

  const [editTouched, setEditTouched] = useState({ name: false, siglas: false });
  const [editErrors, setEditErrors] = useState({});

  useEffect(() => {
    if (showEdit) {
      setEditTouched({ name: false, siglas: false });
      setEditErrors({});
    }
  }, [showEdit, selectedDivision]);

  const validateEditFields = (values) => {
    if (!values) return {};
    const errors = {};
    const name = String(values.name || "").trim();
    const siglas = String(values.siglas || "").trim();

    if (!name || name.length < 5) {
      errors.name = "El nombre debe tener al menos 5 caracteres.";
    } else {
      const uniqueCheck = validateEditUniqueness(values);
      if (!uniqueCheck.ok && uniqueCheck.field === "name") {
        errors.name = uniqueCheck.msg;
      }
    }

    if (!siglas || siglas.length < 2) {
      errors.siglas = "Las siglas deben tener al menos 2 caracteres.";
    } else {
      const uniqueCheck = validateEditUniqueness(values);
      if (!uniqueCheck.ok && uniqueCheck.field === "siglas") {
        errors.siglas = uniqueCheck.msg;
      }
    }

    return errors;
  };

  // keep editErrors in sync when the selectedDivision changes
  useEffect(() => {
    setEditErrors(validateEditFields(selectedDivision));
  }, [selectedDivision]);

  return (
    <>
      <div className="container-fluid p-3 my-3">
        <Row className="mb-3 align-items-center">
          <Col xs={12} md={4} className="mb-2 mb-md-0 d-grid d-md-block">
            <Button variant="success" onClick={handleShow}>
              Añadir División <FaPlus />
            </Button>
          </Col>

          <Col xs={12} md={{ span: 5, offset: 3 }}>
            <Form.Group>
              <Form.Control maxLength={100}
                type="text"
                placeholder="Buscar división..."
                value={search}
                onChange={(e) => {
                  const v = e.target.value;
                  setSearch(v);
                  // keep react-table global filter in sync (optional)
                  setGlobalFilter && setGlobalFilter(v);
                }}
              />
            </Form.Group>
          </Col>
        </Row>
      </div>

      {/* Tabla para computadoras */}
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
                {filteredDivisiones.map((div) => (
                  <tr key={div.id}>
                    <td>{div.name}</td>
                    <td>{div.siglas}</td>
                    <td>{div.saldo}</td>
                    <td>
                      <div
                        className="justify-content-center align-items-center d-flex"
                        style={{ height: "100%" }}
                      >
                        <span
                          className="badge"
                          style={getCellStyle(
                            div.status ? "Activo" : "Inactivo"
                          )}
                        >
                          {div.status ? "Activo" : "Inactivo"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <Button
                        variant="warning"
                        size="sm"
                        onClick={() => handleEditShow(div.id)}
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

      {/* cards para móviles */}
      <div className="container d-block d-md-none">
        <div className="row">
          {filteredDivisiones.map((div) => (
            <React.Fragment key={div.id}>
            <div className="col-12 mb-3">
              <Card>
                <Card.Body>
                  <Card.Title className="justify-content-between align-items-center d-flex">
                    <div>
                      <strong>{div.name}</strong>
                      <div className="text-muted">{div.siglas}</div>
                    </div>
                    <div>
                      <span
                        className="me-2"
                        style={getCellStyle(div.status ? "Activo" : "Inactivo")}
                      >
                        {div.status ? "Activo" : "Inactivo"}
                      </span>
                    </div>
                  </Card.Title>
                  <Card.Text as="div">
                    <div>
                      <strong>Monto:</strong> {div.saldo}
                    </div>
                  </Card.Text>
                  <div className="justify-content-between mt-2 d-flex">
                    <div>
                      <Button
                        variant="warning"
                        size="sm"
                        onClick={() => handleEditShow(div.id)}
                        className="me-2"
                      >
                        <AiFillEdit />
                      </Button>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </div>
            
            {div.id === filteredDivisiones[filteredDivisiones.length - 1]?.id && (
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
          <Modal.Title>Añadir división</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Container>
            <Form onSubmit={formik.handleSubmit}>
              <Row className="mb-3">
                <Form.Label className="mb-2 fw-semibold">
                  Nombre de la división:
                </Form.Label>
                <Form.Control minLength={2} maxLength={100}
                  type="text"
                  placeholder="División Ejemplo"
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
                  <div className="invalid-feedback d-block">
                    {formik.errors.name}
                  </div>
                )}
              </Row>

              <Row className="mb-3">
                <Form.Label className="mb-2 fw-semibold">Siglas:</Form.Label>
                <Form.Control minLength={2} maxLength={10}
                  type="text"
                  placeholder="SIGLAS"
                  name="siglas"
                  value={formik.values.siglas}
                  onChange={(e) => {
                    const value = e.target.value.toUpperCase();
                    formik.setFieldValue("siglas", value);
                  }}
                  onBlur={formik.handleBlur}
                  className={
                    formik.touched.siglas && formik.errors.siglas
                      ? "is-invalid"
                      : formik.touched.siglas
                      ? "is-valid"
                      : ""
                  }
                />
                {formik.touched.siglas && formik.errors.siglas && (
                  <div className="invalid-feedback d-block">
                    {formik.errors.siglas}
                  </div>
                )}
              </Row>

              <Row className="mb-3">
                <Form.Label className="mb-2 fw-semibold">Monto:</Form.Label>
                <Form.Control
                  type="text"
                  maxLength="12"
                  placeholder="0.00"
                  name="saldo"
                  value={formik.values.saldo}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  onKeyDown={(e) => {
                    if (e.ctrlKey || e.metaKey) return;
                    if (
                      [
                        "Backspace",
                        "Delete",
                        "ArrowLeft",
                        "ArrowRight",
                        "Tab",
                      ].includes(e.key)
                    )
                      return;
                    const regex = /^[0-9.]$/;
                    if (!regex.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  onPaste={(e) => {
                    const clipboard = (
                      e.clipboardData || window.clipboardData
                    ).getData("text");
                    if (!/^[0-9.,\s]+$/.test(clipboard)) {
                      e.preventDefault();
                    }
                  }}
                  className={
                    formik.touched.saldo && formik.errors.saldo
                      ? "is-invalid"
                      : formik.touched.saldo
                      ? "is-valid"
                      : ""
                  }
                />
                {formik.touched.saldo &&
                formik.errors &&
                formik.errors.saldo ? (
                  <div className="text-danger">{formik.errors.saldo}</div>
                ) : null}
              </Row>
            </Form>
          </Container>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="success"
            onClick={() => formik.handleSubmit()}
            disabled={formik.isSubmitting}
          >
            Crear
          </Button>
          <Button variant="secondary" onClick={handleClose}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showEdit} onHide={() => setShowEdit(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Modificar división</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Container>
            <Row className="mb-2">
              <label>Nombre de la división:</label>
              <Form.Control minLength={2} maxLength={100}
                type="text"
                placeholder=""
                value={selectedDivision?.name || ""}
                onChange={(e) => {
                  const newDiv = { ...selectedDivision, name: e.target.value };
                  setSelectedDivision(newDiv);
                  setEditErrors(validateEditFields(newDiv));
                }}
                onBlur={() =>
                  setEditTouched((t) => ({ ...t, name: true }))
                }
                className={
                  editTouched.name && editErrors.name
                    ? "is-invalid"
                    : editTouched.name
                    ? "is-valid"
                    : ""
                }
                disabled={selectedDivision?.status === false}
              />
              {editTouched.name && editErrors.name && (
                <div className="invalid-feedback d-block">{editErrors.name}</div>
              )}
            </Row>

            <Row className="mb-2">
              <label>Siglas:</label>
              <Form.Control minLength={2} maxLength={10}
                type="text"
                placeholder=""
                value={selectedDivision?.siglas || ""}
                onChange={(e) => {
                  const newDiv = {
                    ...selectedDivision,
                    siglas: e.target.value.toUpperCase(),
                  };
                  setSelectedDivision(newDiv);
                  setEditErrors(validateEditFields(newDiv));
                }}
                onBlur={() =>
                  setEditTouched((t) => ({ ...t, siglas: true }))
                }
                className={
                  editTouched.siglas && editErrors.siglas
                    ? "is-invalid"
                    : editTouched.siglas
                    ? "is-valid"
                    : ""
                }
                disabled={selectedDivision?.status === false}
              />
              {editTouched.siglas && editErrors.siglas && (
                <div className="invalid-feedback d-block">{editErrors.siglas}</div>
              )}
            </Row>

            <Row className="mb-2">
              <Form.Control
                type="hidden"
                value={selectedDivision?.saldo || ""}
                onChange={(e) =>
                  setSelectedDivision({
                    ...selectedDivision,
                    saldo: e.target.value,
                  })
                }
              />
            </Row>

            <Row className="mb-2">
              <label>Estatus:</label>
              <Form.Control
                as="select"
                value={selectedDivision?.status ? "Activo" : "Inactivo"}
                onChange={(e) =>
                  setSelectedDivision({
                    ...selectedDivision,
                    status: e.target.value === "Activo",
                  })
                }
              >
                <option>Activo</option>
                <option>Inactivo</option>
              </Form.Control>
            </Row>
          </Container>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="success"
            onClick={handleEditSave}
            disabled={Object.keys(editErrors).length > 0}
          >
            Guardar cambios
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setShowEdit(false);
              setSelectedDivision(null);
            }}
          >
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ConsultaDivisiones;
