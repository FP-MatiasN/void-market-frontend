import { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Badge,
    Button,
    Col,
    Form,
    Modal,
    Row,
    Spinner,
    Table
} from 'react-bootstrap';
import {
    actualizarProducto,
    crearProducto,
    eliminarProducto,
    reactivarProducto,
    getAdminProductos,
    getCategorias,
    getSubcategorias
} from '../../services/productService';
import { formatPrice } from '../../utils/formatPrice';

const LIMITE = 2147483647;

function formularioVacio() {
    return {
        nombre: '',
        categoriaId: '',
        subcategoriaId: '',
        precio: '',
        imagenUrl: '',
        descripcion: '',
        activo: true,
        inventario: [
            { talla: '', stock: '0' }
        ]
    };
}

export default function ProductosPanel() {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [subcategorias, setSubcategorias] = useState([]);

    const [busqueda, setBusqueda] = useState('');
    const [filtroCategoria, setFiltroCategoria] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('');

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');
    const [errorFormulario, setErrorFormulario] = useState('');
    const [errores, setErrores] = useState({});

    const [dialogo, setDialogo] = useState(null);
    const [form, setForm] = useState(formularioVacio);

    const recargar = useCallback(async () => {
        const datos = await getAdminProductos();

        setProductos(
            [...datos].sort((a, b) => a.id - b.id)
        );
    }, []);

    useEffect(() => {
      let activo = true;

      Promise.all([
        getAdminProductos(),
        getCategorias(),
        getSubcategorias()
      ])
        .then(([listaProductos, listaCategorias, listaSubcategorias]) => {
            if (!activo) return;

            setProductos(
                [...listaProductos].sort((a, b) => a.id - b.id)
            );

            setCategorias(listaCategorias);
            setSubcategorias(listaSubcategorias);
        })
        .catch((e) => {
            if (activo) setError(e.message);
        })
        .finally(() => {
            if (activo) setCargando(false);
        });

    return () => {
        activo = false;
    };
}, []);

    const productosFiltrados = productos.filter((p) => {
        const coincideNombre = p.nombre
            .toLowerCase()
            .includes(busqueda.trim().toLowerCase());

        const coincideCategoria =
            !filtroCategoria ||
            String(p.categoriaId) === filtroCategoria;

        const coincideEstado =
            !filtroEstado ||
            (filtroEstado === 'activo' && p.activo) ||
            (filtroEstado === 'inactivo' && !p.activo);

        return coincideNombre &&
            coincideCategoria &&
            coincideEstado;
    });

    const subcategoriasDisponibles = subcategorias.filter(
        (s) => String(s.categoriaId) === form.categoriaId
    );

    const stockTotal = form.inventario.reduce(
        (suma, item) => suma + (Number(item.stock) || 0),
        0
    );

    const abrir = (producto = null) => {
        setErrores({});
        setErrorFormulario('');
        setError('');
        setExito('');

        if (producto) {
            setForm({
                nombre: producto.nombre,
                categoriaId: String(producto.categoriaId),
                subcategoriaId: String(producto.subcategoriaId),
                precio: String(producto.precio),
                imagenUrl: producto.imagenUrl ?? '',
                descripcion: producto.descripcion ?? '',
                activo: producto.activo,
                inventario: producto.tallas.map((talla) => ({
                    talla,
                    stock: String(
                        producto.stockPorTalla[talla]
                    )
                }))
            });

            setDialogo({
                modo: 'editar',
                id: producto.id
            });

        } else {
            setForm(formularioVacio());

            setDialogo({
                modo: 'nuevo'
            });
        }
    };

    const cerrar = () => {
        if (!guardando) {
            setDialogo(null);
        }
    };

    const cambiar = (e) => {
        const { name, value } = e.target;

        setForm((anterior) => ({
            ...anterior,
            [name]: value,
            ...(name === 'categoriaId'
                ? { subcategoriaId: '' }
                : {})
        }));

        setErrores((anterior) => ({
            ...anterior,
            [name]: ''
        }));

        setErrorFormulario('');
    };

    const cambiarInventario = (indice, campo, valor) => {
        setForm((anterior) => ({
            ...anterior,
            inventario: anterior.inventario.map((item, i) =>
                i === indice
                    ? { ...item, [campo]: valor }
                    : item
            )
        }));

        setErrores((anterior) => ({
            ...anterior,
            inventario: ''
        }));
    };

    const agregarTalla = () => {
        setForm((anterior) => {
            if (anterior.inventario.length >= 10) {
                return anterior;
            }

            return {
                ...anterior,
                inventario: [
                    ...anterior.inventario,
                    { talla: '', stock: '0' }
                ]
            };
        });
    };

    const quitarTalla = (indice) => {
        setForm((anterior) => {
            if (anterior.inventario.length <= 1) {
                return anterior;
            }

            return {
                ...anterior,
                inventario: anterior.inventario.filter(
                    (_, i) => i !== indice
                )
            };
        });
    };

    const validar = () => {
        const encontrados = {};

        if (!form.nombre.trim()) {
            encontrados.nombre = 'Ingresa el nombre del producto.';
        }

        if (!form.categoriaId) {
            encontrados.categoriaId = 'Selecciona una categoría.';
        }

        if (!form.subcategoriaId) {
            encontrados.subcategoriaId = 'Selecciona una subcategoría.';
        }

        const precio = Number(form.precio);

        if (
            !Number.isInteger(precio) ||
            precio <= 0 ||
            precio > LIMITE
        ) {
            encontrados.precio = 'Ingresa un precio entero mayor a cero.';
        }

        try {
            const url = new URL(form.imagenUrl.trim());

            if (!['http:', 'https:'].includes(url.protocol)) {
                throw new Error();
            }
        } catch {
            encontrados.imagenUrl = 'Ingresa una URL válida.';
        }

        const nombres = new Set();

        for (const item of form.inventario) {
            const talla = item.talla.trim().toUpperCase();
            const stock = Number(item.stock);

            if (!talla || talla.length > 10) {
                encontrados.inventario =
                    'Cada talla debe tener entre 1 y 10 caracteres.';
                break;
            }

            if (nombres.has(talla)) {
                encontrados.inventario =
                    'No se permiten tallas duplicadas.';
                break;
            }

            nombres.add(talla);

            if (
                item.stock === '' ||
                !Number.isInteger(stock) ||
                stock < 0 ||
                stock > LIMITE
            ) {
                encontrados.inventario =
                    'El stock debe ser un número entero desde cero.';
                break;
            }
        }

        if (stockTotal > LIMITE) {
            encontrados.inventario =
                'El stock total supera el máximo permitido.';
        }

        return encontrados;
    };

    const guardar = async (e) => {
        e.preventDefault();

        if (guardando || !dialogo) return;

        const encontrados = validar();

        setErrores(encontrados);
        setErrorFormulario('');

        if (Object.keys(encontrados).length > 0) {
            return;
        }

        const datos = {
            nombre: form.nombre.trim(),
            descripcion: form.descripcion.trim(),
            precio: Number(form.precio),
            imagenUrl: form.imagenUrl.trim(),
            activo: form.activo,
            subcategoriaId: Number(form.subcategoriaId),
            stockPorTalla: Object.fromEntries(
                form.inventario.map((item) => [
                    item.talla.trim().toUpperCase(),
                    Number(item.stock)
                ])
            )
        };

        setGuardando(true);

        try {
            if (dialogo.modo === 'nuevo') {
                await crearProducto(datos);
                setExito('Producto creado correctamente.');
            } else {
                await actualizarProducto(dialogo.id, datos);
                setExito('Producto actualizado correctamente.');
            }

            setDialogo(null);

            try {
                await recargar();
            } catch {
                setError(
                    'Producto guardado, pero no se pudo actualizar la lista.'
                );
            }

        } catch (e) {
            setErrorFormulario(e.message);
        } finally {
            setGuardando(false);
        }
    };

    const cambiarEstado = async (producto) => {
        const accion = producto.activo
            ? 'desactivar'
            : 'reactivar';

        if (
            !window.confirm(
                `¿Deseas ${accion} "${producto.nombre}"?`
            )
        ) {
            return;
        }

        setGuardando(true);
        setError('');
        setExito('');

        try {
            if (producto.activo) {
                await eliminarProducto(producto.id);
                setExito('Producto desactivado correctamente.');
            } else {
                await reactivarProducto(producto.id);
                setExito('Producto reactivado correctamente.');
            }

            await recargar();

        } catch (e) {
            setError(e.message);
        } finally {
            setGuardando(false);
        }
    };

    return (
        <>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <h2 className="h5 mb-0">
                    Administración de productos
                </h2>

                <Button
                    variant="dark"
                    disabled={guardando || cargando}
                    onClick={() => abrir()}
                >
                    Nuevo producto
                </Button>
            </div>

            {error && (
                <Alert
                    variant="danger"
                    dismissible
                    onClose={() => setError('')}
                >
                    {error}
                </Alert>
            )}

            {exito && (
                <Alert
                    variant="success"
                    dismissible
                    onClose={() => setExito('')}
                >
                    {exito}
                </Alert>
            )}

            <Row className="g-3 mb-4">
                <Col md={6}>
                    <Form.Control
                        placeholder="Buscar producto..."
                        aria-label="Buscar producto"
                        value={busqueda}
                        onChange={(e) =>
                            setBusqueda(e.target.value)
                        }
                    />
                </Col>

                <Col md={3}>
                    <Form.Select
                        aria-label="Filtrar categoría"
                        value={filtroCategoria}
                        onChange={(e) =>
                            setFiltroCategoria(e.target.value)
                        }
                    >
                        <option value="">
                            Todas las categorías
                        </option>

                        {categorias.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.nombre}
                            </option>
                        ))}
                    </Form.Select>
                </Col>

                <Col md={3}>
                    <Form.Select
                        aria-label="Filtrar estado"
                        value={filtroEstado}
                        onChange={(e) =>
                            setFiltroEstado(e.target.value)
                        }
                    >
                        <option value="">Todos los estados</option>
                        <option value="activo">Activos</option>
                        <option value="inactivo">Inactivos</option>
                    </Form.Select>
                </Col>
            </Row>

            {cargando ? (
                <div className="text-center py-5">
                    <Spinner animation="border" role="status" />
                </div>
            ) : (
                <>
                    <p className="small text-muted">
                        {productosFiltrados.length} productos encontrados
                    </p>

                    <Table responsive hover className="align-middle">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Producto</th>
                                <th>Categoría</th>
                                <th>Precio</th>
                                <th>Inventario</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {productosFiltrados.map((p) => (
                                <tr key={p.id}>
                                    <td>{p.id}</td>

                                    <td>
                                        <div className="d-flex align-items-center gap-2">
                                            <img
                                                src={p.imagen}
                                                alt={p.nombre}
                                                className="cart-thumb"
                                            />

                                            <span>{p.nombre}</span>
                                        </div>
                                    </td>

                                    <td>
                                        {p.categoria}

                                        <div className="small text-muted">
                                            {p.subcategoria}
                                        </div>
                                    </td>

                                    <td className="text-nowrap">
                                        {formatPrice(p.precio)}
                                    </td>

                                    <td>
                                        <strong>{p.stock} unidades</strong>

                                        <div className="d-flex flex-wrap gap-1 mt-2">
                                            {p.tallas.map((talla) => (
                                                <Badge
                                                    key={talla}
                                                    bg={
                                                        p.stockPorTalla[talla] === 0
                                                            ? 'danger'
                                                            : 'dark'
                                                    }
                                                >
                                                    {talla}: {p.stockPorTalla[talla]}
                                                </Badge>
                                            ))}
                                        </div>
                                    </td>

                                    <td>
                                        <Badge
                                            bg={p.activo
                                                ? 'success'
                                                : 'secondary'}
                                        >
                                            {p.activo
                                                ? 'Activo'
                                                : 'Inactivo'}
                                        </Badge>
                                    </td>

                                    <td>
                                        <div className="d-flex flex-wrap gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline-secondary"
                                                disabled={guardando}
                                                onClick={() => abrir(p)}
                                            >
                                                Editar
                                            </Button>

                                            <Button
                                                size="sm"
                                                variant={p.activo
                                                    ? 'outline-danger'
                                                    : 'outline-success'}
                                                disabled={guardando}
                                                onClick={() => cambiarEstado(p)}
                                            >
                                                {p.activo
                                                    ? 'Desactivar'
                                                    : 'Reactivar'}
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {productosFiltrados.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="text-center py-4"
                                    >
                                        No se encontraron productos.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </>
            )}

            <Modal
                show={dialogo !== null}
                onHide={cerrar}
                centered
                size="lg"
                scrollable
                backdrop={guardando ? 'static' : true}
                keyboard={!guardando}
                data-bs-theme="dark"
            >
                <Form
                  onSubmit={guardar}
                  noValidate
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    flex: '1 1 auto',
                    minHeight: 0,
                    overflow: 'hidden'
                  }}
                >
                    <Modal.Header closeButton={!guardando}>
                        <Modal.Title>
                            {dialogo?.modo === 'nuevo'
                                ? 'Nuevo producto'
                                : 'Editar producto'}
                        </Modal.Title>
                    </Modal.Header>

                    <Modal.Body>
                        {errorFormulario && (
                            <Alert variant="danger">
                                {errorFormulario}
                            </Alert>
                        )}

                        <fieldset disabled={guardando}>
                            <Row className="g-3">
                                <Col xs={12}>
                                    <Form.Group controlId="p-nombre">
                                        <Form.Label>
                                            Nombre del producto
                                        </Form.Label>

                                        <Form.Control
                                            name="nombre"
                                            maxLength={80}
                                            value={form.nombre}
                                            onChange={cambiar}
                                            isInvalid={!!errores.nombre}
                                        />

                                        <Form.Control.Feedback type="invalid">
                                            {errores.nombre}
                                        </Form.Control.Feedback>
                                    </Form.Group>
                                </Col>

                                <Col md={6}>
                                    <Form.Group controlId="p-categoria">
                                        <Form.Label>Categoría</Form.Label>

                                        <Form.Select
                                            name="categoriaId"
                                            value={form.categoriaId}
                                            onChange={cambiar}
                                            isInvalid={!!errores.categoriaId}
                                        >
                                            <option value="">
                                                Selecciona una categoría
                                            </option>

                                            {categorias.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.nombre}
                                                </option>
                                            ))}
                                        </Form.Select>

                                        <Form.Control.Feedback type="invalid">
                                            {errores.categoriaId}
                                        </Form.Control.Feedback>
                                    </Form.Group>
                                </Col>

                                <Col md={6}>
                                    <Form.Group controlId="p-subcategoria">
                                        <Form.Label>Subcategoría</Form.Label>

                                        <Form.Select
                                            name="subcategoriaId"
                                            value={form.subcategoriaId}
                                            onChange={cambiar}
                                            disabled={!form.categoriaId}
                                            isInvalid={!!errores.subcategoriaId}
                                        >
                                            <option value="">
                                                Selecciona una subcategoría
                                            </option>

                                            {subcategoriasDisponibles.map((s) => (
                                                <option key={s.id} value={s.id}>
                                                    {s.nombre}
                                                </option>
                                            ))}
                                        </Form.Select>

                                        <Form.Control.Feedback type="invalid">
                                            {errores.subcategoriaId}
                                        </Form.Control.Feedback>
                                    </Form.Group>
                                </Col>

                                <Col md={6}>
                                    <Form.Group controlId="p-precio">
                                        <Form.Label>Precio CLP</Form.Label>

                                        <Form.Control
                                            name="precio"
                                            type="number"
                                            min={1}
                                            step={1}
                                            value={form.precio}
                                            onChange={cambiar}
                                            isInvalid={!!errores.precio}
                                        />

                                        <Form.Control.Feedback type="invalid">
                                            {errores.precio}
                                        </Form.Control.Feedback>
                                    </Form.Group>
                                </Col>

                                <Col md={6}>
                                    <Form.Group controlId="p-stock">
                                        <Form.Label>
                                            Stock total
                                        </Form.Label>

                                        <Form.Control
                                            value={stockTotal}
                                            readOnly
                                            disabled
                                        />

                                        <Form.Text>
                                            Calculado automáticamente.
                                        </Form.Text>
                                    </Form.Group>
                                </Col>

                                <Col xs={12}>
                                    <hr />

                                    <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                                        <h3 className="h6 mb-0">
                                            Inventario por talla
                                        </h3>

                                        <Button
                                            size="sm"
                                            variant="outline-secondary"
                                            disabled={form.inventario.length >= 10}
                                            onClick={agregarTalla}
                                        >
                                            + Agregar talla
                                        </Button>
                                    </div>

                                    {form.inventario.map((item, i) => (
                                        <Row
                                            key={i}
                                            className="g-2 mb-3 align-items-end"
                                        >
                                            <Col xs={5}>
                                                <Form.Group>
                                                    <Form.Label>
                                                        Talla
                                                    </Form.Label>

                                                    <Form.Control
                                                        aria-label={`Talla ${i + 1}`}
                                                        placeholder="Ej. S, M, 38"
                                                        maxLength={10}
                                                        value={item.talla}
                                                        onChange={(e) =>
                                                            cambiarInventario(
                                                                i,
                                                                'talla',
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </Form.Group>
                                            </Col>

                                            <Col xs={5}>
                                                <Form.Group>
                                                    <Form.Label>
                                                        Unidades
                                                    </Form.Label>

                                                    <Form.Control
                                                        aria-label={`Stock talla ${i + 1}`}
                                                        type="number"
                                                        min={0}
                                                        step={1}
                                                        value={item.stock}
                                                        onChange={(e) =>
                                                            cambiarInventario(
                                                                i,
                                                                'stock',
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </Form.Group>
                                            </Col>

                                            <Col xs={2}>
                                                <Button
                                                    variant="outline-danger"
                                                    className="w-100 px-1"
                                                    aria-label={`Quitar talla ${i + 1}`}
                                                    disabled={form.inventario.length <= 1}
                                                    onClick={() => quitarTalla(i)}
                                                >
                                                    ×
                                                </Button>
                                            </Col>
                                        </Row>
                                    ))}

                                    {errores.inventario && (
                                        <p className="text-danger small">
                                            {errores.inventario}
                                        </p>
                                    )}

                                    <hr />
                                </Col>

                                <Col xs={12}>
                                    <Form.Group controlId="p-imagen">
                                        <Form.Label>
                                            URL de la imagen
                                        </Form.Label>

                                        <Form.Control
                                            name="imagenUrl"
                                            type="url"
                                            maxLength={200}
                                            value={form.imagenUrl}
                                            onChange={cambiar}
                                            isInvalid={!!errores.imagenUrl}
                                        />

                                        <Form.Control.Feedback type="invalid">
                                            {errores.imagenUrl}
                                        </Form.Control.Feedback>
                                    </Form.Group>

                                    {form.imagenUrl.startsWith('https://') && (
                                        <div className="text-center mt-3">
                                            <img
                                                src={form.imagenUrl}
                                                alt="Vista previa del producto"
                                                style={{
                                                    width: 150,
                                                    height: 150,
                                                    objectFit: 'contain',
                                                    background: '#080808'
                                                }}
                                            />
                                        </div>
                                    )}
                                </Col>

                                <Col xs={12}>
                                    <Form.Group controlId="p-descripcion">
                                        <Form.Label>
                                            Descripción
                                        </Form.Label>

                                        <Form.Control
                                            as="textarea"
                                            name="descripcion"
                                            rows={3}
                                            maxLength={500}
                                            value={form.descripcion}
                                            onChange={cambiar}
                                        />

                                        <Form.Text>
                                            {form.descripcion.length}/500 caracteres
                                        </Form.Text>
                                    </Form.Group>
                                </Col>

                                <Col xs={12}>
                                    <Form.Check
                                        type="switch"
                                        id="p-activo"
                                        label="Producto visible en la tienda"
                                        checked={form.activo}
                                        onChange={(e) =>
                                            setForm((anterior) => ({
                                                ...anterior,
                                                activo: e.target.checked
                                            }))
                                        }
                                    />
                                </Col>
                            </Row>
                        </fieldset>
                    </Modal.Body>

                    <Modal.Footer>
                        <Button
                            variant="outline-secondary"
                            disabled={guardando}
                            onClick={cerrar}
                        >
                            Cancelar
                        </Button>

                        <Button
                            type="submit"
                            variant="dark"
                            disabled={guardando}
                        >
                            {guardando
                                ? 'Guardando...'
                                : 'Guardar producto'}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    );
}