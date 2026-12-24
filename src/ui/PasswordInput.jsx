import React, { useState } from "react";
import { InputGroup } from "react-bootstrap";
import { FiEye, FiEyeOff } from "react-icons/fi";

// "as" permite usar un <input> normal o Form.Control
const PasswordInput = ({ as: Input = "input", ...props }) => {
  const [show, setShow] = useState(false);
  const label = show ? "Ocultar contraseña" : "Mostrar contraseña";

  return (
    <InputGroup className="px-0">
      <Input autoComplete="new-password" {...props} type={show ? "text" : "password"} />
      <button type="button" className="btn btn-outline-secondary" onClick={() => setShow(!show)}
        aria-label={label} title={label}>
        {show ? <FiEyeOff /> : <FiEye />}
      </button>
    </InputGroup>
  );
};

export default PasswordInput;
