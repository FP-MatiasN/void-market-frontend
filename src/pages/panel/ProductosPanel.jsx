// Gestión de productos en el panel.
//   ADMIN    -> crea, edita y elimina
//   VENDEDOR -> solo ve lista y detalle (no le salen los botones de escritura)
// Aparte de ocultar botones, el backend debe responder 403 si un VENDEDOR intenta escribir.

import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row, Spinner, Table } from 'react-bootstrap';
import { CATEGORIAS, ROLES } from '../../config';
import { useAuth } from '../../context/AuthContext';
import { actualizarProducto, crearProducto, eliminarProducto, getProductos } from '../../services/productService';
import { formatPrice } from '../../utils/formatPrice';
import { validarProducto } from '../../utils/validation';

const VACIO = { nombre: '', categoria: '', precio: '', precioAnterior: '', stock: '', tallas: 'S,M,L,XL', imagen: '', descripcion: '' };
const TITULOS = { nuevo: 'Nuevo producto', editar: 'Editar producto', ver: 'Detalle del producto' };

export default function ProductosPanel() {
  const { hasRole } = useAuth();
  const esAdmin = hasRole(ROLES.ADMIN);

  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [dialogo, setDialogo] = useState(null); // null | { modo: 'nuevo' | 'editar' | 'ver', producto? }
  const [form, setForm] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  const soloLectura = dialogo?.modo === 'ver';

  const recargar = useCallback(async () => {
    try {
      setProductos(await getProductos());
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    getProductos()
      .then(setProductos)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  const abrir = (modo, producto) => {
    setErrores({});
    setForm(
      producto
        ? { ...VACIO, ...producto, precioAnterior: producto.precioAnterior ?? '', tallas: producto.tallas.join(',') }
        : VACIO,
    );
    setDialogo({ modo, producto });
  };

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const mensajeError = (e) => (e.status === 403 ? 'No tienes permisos para realizar esta acción.' : e.message);

  const guardar = async (evento) => {
    evento.preventDefault();
    if (!esAdmin || soloLectura) return;
    const encontrados = validarProducto(form);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    const datos = {
      nombre: form.nombre.trim(),
      categoria: form.categoria,
      precio: Number(form.precio),
      precioAnterior: form.precioAnterior === '' ? null : Number(form.precioAnterior),
      stock: Number(form.stock),
      tallas: form.tallas.split(',').map((t) => t.trim()).filter(Boolean),
      imagen: form.imagen.trim(),
      descripcion: form.descripcion.trim(),
    };

    setGuardando(true);
    try {
      if (dialogo.modo === 'nuevo') await crearProducto(datos);
      else await actualizarProducto(dialogo.producto.id, datos);
      setDialogo(null);
      await recargar();
    } catch (e) {
      setError(mensajeError(e));
      setDialogo(null);
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (producto) => {
    if (!window.confirm(`¿Eliminar "${producto.nombre}"?`)) return;
    try {
      await eliminarProducto(producto.id);
      await recargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h5 mb-0">Productos</h2>
        {esAdmin && <Button variant="dark" onClick={() => abrir('nuevo')}>Nuevo producto</Button>}
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
      {cargando && <div className="text-center py-5"><Spinner animation="border" role="status" /></div>}

      {!cargando && (
        <Table responsive hover className="align-middle">
          <thead>
            <tr><th>ID</th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th /></tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>{p.categoria}</td>
                <td>{formatPrice(p.precio)}</td>
                <td>{p.stock}</td>
                <td className="text-end text-nowrap">
                  {esAdmin ? (
                    <>
                      <Button size="sm" variant="outline-dark" className="me-2" onClick={() => abrir('editar', p)}>Editar</Button>
                      <Button size="sm" variant="outline-danger" onClick={() => eliminar(p)}>Eliminar</Button>
                    </>
                  ) : (
                    <Button size="sm" variant="outline-dark" onClick={() => abrir('ver', p)}>Ver detalle</Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal show={dialogo !== null} onHide={() => setDialogo(null)} centered>
        <Form onSubmit={guardar} noValidate>
          <Modal.Header closeButton>
            <Modal.Title>{dialogo ? TITULOS[dialogo.modo] : ''}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <fieldset disabled={soloLectura}>
              <Form.Group className="mb-3">
                <Form.Label htmlFor="p-nombre">Nombre</Form.Label>
                <Form.Control id="p-nombre" name="nombre" value={form.nombre} onChange={cambiar} isInvalid={!!errores.nombre} />
                <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback>
              </Form.Group>
              <Row>
                <Col sm={6}>
                  <Form.Group className="mb-3">
                    <Form.Label htmlFor="p-categoria">Categoría</Form.Label>
                    <Form.Select id="p-categoria" name="categoria" value={form.categoria} onChange={cambiar} isInvalid={!!errores.categoria}>
                      <option value="">Elige…</option>
                      {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
                    </Form.Select>
                    <Form.Control.Feedback type="invalid">{errores.categoria}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col sm={6}>
                  <Form.Group className="mb-3">
                    <Form.Label htmlFor="p-stock">Stock</Form.Label>
                    <Form.Control id="p-stock" name="stock" type="number" min={0} value={form.stock} onChange={cambiar} isInvalid={!!errores.stock} />
                    <Form.Control.Feedback type="invalid">{errores.stock}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col sm={6}>
                  <Form.Group className="mb-3">
                    <Form.Label htmlFor="p-precio">Precio</Form.Label>
                    <Form.Control id="p-precio" name="precio" type="number" min={0} value={form.precio} onChange={cambiar} isInvalid={!!errores.precio} />
                    <Form.Control.Feedback type="invalid">{errores.precio}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col sm={6}>
                  <Form.Group className="mb-3">
                    <Form.Label htmlFor="p-anterior">Precio anterior (opcional)</Form.Label>
                    <Form.Control id="p-anterior" name="precioAnterior" type="number" min={0} value={form.precioAnterior} onChange={cambiar} />
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label htmlFor="p-tallas">Tallas (separadas por coma)</Form.Label>
                <Form.Control id="p-tallas" name="tallas" value={form.tallas} onChange={cambiar} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label htmlFor="p-imagen">URL de la imagen</Form.Label>
                <Form.Control id="p-imagen" name="imagen" value={form.imagen} onChange={cambiar} isInvalid={!!errores.imagen} />
                <Form.Control.Feedback type="invalid">{errores.imagen}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group>
                <Form.Label htmlFor="p-descripcion">Descripción</Form.Label>
                <Form.Control id="p-descripcion" name="descripcion" as="textarea" rows={3} value={form.descripcion} onChange={cambiar} />
              </Form.Group>
            </fieldset>
          </Modal.Body>
          <Modal.Footer>
            {soloLectura ? (
              <Button variant="dark" onClick={() => setDialogo(null)}>Cerrar</Button>
            ) : (
              <>
                <Button variant="outline-secondary" onClick={() => setDialogo(null)}>Cancelar</Button>
                <Button type="submit" variant="dark" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</Button>
              </>
            )}
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
