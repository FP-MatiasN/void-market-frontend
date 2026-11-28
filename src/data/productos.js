// Productos de ejemplo para el modo sin backend (VITE_USE_MOCK=true).
// Las imágenes están alojadas en ImgBB (link directo, termina en .jpg).
// Tienen la misma forma que debería devolver la API (ver docs/API.md).

const TALLAS = ['S', 'M', 'L', 'XL'];

const productos = [
  { id: 1, nombre: 'Polerón Oversize Heavy Negro', categoria: 'Polerones', precio: 54990, precioAnterior: 62990, stock: 12, tallas: TALLAS, imagen: 'https://i.ibb.co/wZhqk6qL/1poleron.jpg', descripcion: 'Polerón oversize de algodón pesado, con capucha y bolsillo canguro. Calce holgado.' },
  { id: 2, nombre: 'Polerón Zip Washed Gris', categoria: 'Polerones', precio: 57990, precioAnterior: null, stock: 8, tallas: TALLAS, imagen: 'https://i.ibb.co/6JBM79gD/2poleron.jpg', descripcion: 'Polerón con cierre completo y lavado ácido. Cada prenda tiene un tono ligeramente distinto.' },
  { id: 3, nombre: 'Polerón Canguro Esencial Crema', categoria: 'Polerones', precio: 49990, precioAnterior: null, stock: 15, tallas: TALLAS, imagen: 'https://i.ibb.co/wF0sGXSz/3poleron.jpg', descripcion: 'El básico de la temporada, en algodón suave y corte regular.' },
  { id: 4, nombre: 'Polera Boxy Logo Negra', categoria: 'Poleras', precio: 19990, precioAnterior: 24990, stock: 30, tallas: TALLAS, imagen: 'https://i.ibb.co/3y0S7zRV/4polera.jpg', descripcion: 'Polera de corte boxy con logo bordado al pecho. 100% algodón.' },
  { id: 5, nombre: 'Polera Gráfica Spray Blanca', categoria: 'Poleras', precio: 21990, precioAnterior: null, stock: 18, tallas: TALLAS, imagen: 'https://i.ibb.co/PZ7Jd1vs/5polera.jpg', descripcion: 'Estampado gráfico en la espalda, estilo spray. Calce oversize.' },
  { id: 6, nombre: 'Polera Oversize Lavada Verde', categoria: 'Poleras', precio: 22990, precioAnterior: null, stock: 10, tallas: TALLAS, imagen: 'https://i.ibb.co/Zp9qXTd0/6polera.jpg', descripcion: 'Polera lavada con acabado vintage y cuello reforzado.' },
  { id: 7, nombre: 'Polera Manga Larga Rib', categoria: 'Poleras', precio: 24990, precioAnterior: null, stock: 0, tallas: TALLAS, imagen: 'https://i.ibb.co/m51rfL9D/7polera.jpg', descripcion: 'Manga larga de tejido acanalado, ajustada al cuerpo.' },
  { id: 8, nombre: 'Cargo Relaxed Arena', categoria: 'Pantalones', precio: 44990, precioAnterior: null, stock: 9, tallas: TALLAS, imagen: 'https://i.ibb.co/vxJspRJd/8pantalon.jpg', descripcion: 'Pantalón cargo de corte relajado con bolsillos laterales y botapié ajustable.' },
  { id: 9, nombre: 'Jogger Heavy Negro', categoria: 'Pantalones', precio: 39990, precioAnterior: 44990, stock: 14, tallas: TALLAS, imagen: 'https://i.ibb.co/DHDLc8Gz/9panatalon.jpg', descripcion: 'Jogger de algodón pesado, cintura elástica con cordón y puños acanalados.' },
  { id: 10, nombre: 'Short Cargo Verde Oliva', categoria: 'Pantalones', precio: 29990, precioAnterior: null, stock: 0, tallas: TALLAS, imagen: 'https://i.ibb.co/yc7pcMrP/10short.jpg', descripcion: 'Short cargo hasta la rodilla, ideal para verano.' },
  { id: 11, nombre: 'Gorro Beanie Básico', categoria: 'Accesorios', precio: 12990, precioAnterior: null, stock: 25, tallas: ['Única'], imagen: 'https://i.ibb.co/JRFtWBSv/11beanie.jpg', descripcion: 'Gorro de punto con doblez. Talla única.' },
  { id: 12, nombre: 'Mochila Urbana 20L', categoria: 'Accesorios', precio: 34990, precioAnterior: null, stock: 7, tallas: ['Única'], imagen: 'https://i.ibb.co/yBQsH3M7/12mochila.jpg', descripcion: 'Mochila de 20 litros con compartimento para notebook y bolsillo frontal.' },
];

export default productos;
