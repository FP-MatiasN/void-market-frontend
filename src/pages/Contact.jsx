import { useState } from 'react';
import { Alert, Button, Container, Form } from 'react-bootstrap';
import { validarContacto } from '../utils/validation';

export default function Contact() {
  const [datos, setDatos] = useState({ nombre: '', email: '', mensaje: '' });
  const [errores, setErrores] = useState({});
  const [enviado, setEnviado] = useState(false);

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  const enviar = (evento) => {
    evento.preventDefault();
    const encontrados = validarContacto(datos);
    setErrores(encontrados);
    setEnviado(Object.keys(encontrados).length === 0);
    if (Object.keys(encontrados).length === 0) setDatos({ nombre: '', email: '', mensaje: '' });
  };

  return (
    <Container className="section" style={{ maxWidth: 640 }}>
      <h1 className="section-title">Contacto</h1>
      <p>¿Dudas sobre un pedido, tallas o cambios? Escríbenos y te respondemos a la brevedad.</p>
      {enviado && <Alert variant="success">Mensaje enviado. ¡Gracias por escribirnos!</Alert>}
      <Form onSubmit={enviar} noValidate>
        <Form.Group className="mb-3">
          <Form.Label htmlFor="c-nombre">Nombre</Form.Label>
          <Form.Control id="c-nombre" name="nombre" value={datos.nombre} onChange={cambiar} isInvalid={!!errores.nombre} />
          <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback>
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label htmlFor="c-email">Correo electrónico</Form.Label>
          <Form.Control id="c-email" name="email" type="email" value={datos.email} onChange={cambiar} isInvalid={!!errores.email} />
          <Form.Control.Feedback type="invalid">{errores.email}</Form.Control.Feedback>
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label htmlFor="c-mensaje">Mensaje</Form.Label>
          <Form.Control id="c-mensaje" name="mensaje" as="textarea" rows={5} value={datos.mensaje} onChange={cambiar} isInvalid={!!errores.mensaje} />
          <Form.Control.Feedback type="invalid">{errores.mensaje}</Form.Control.Feedback>
        </Form.Group>
        <Button type="submit" variant="dark">Enviar mensaje</Button>
      </Form>
    </Container>
  );
}
