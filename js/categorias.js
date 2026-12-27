/* Árbol 50/30/20: Bloque -> Categoría -> Subcategoría. Los id son estables: no los cambies. */
'use strict';
const BLOQUES = {
  A: { id: 'A', nombre: 'Gastos básicos', corto: 'Básicos', pct: 0.5, color: '#0A84FF' },
  B: { id: 'B', nombre: 'Ahorro, inversión y deudas', corto: 'Ahorro', pct: 0.3, color: '#30B0A0' },
  C: { id: 'C', nombre: 'Ocio, estilo de vida y salidas', corto: 'Ocio', pct: 0.2, color: '#BF5AF2' }
};
const CATEGORIAS_BASE = [
  ['1', 'A', '🏠', 'Vivienda', ['Alquiler / Hipoteca', 'Gastos de comunidad', 'Electricidad', 'Agua', 'Gas / Calefacción', 'Internet / Fibra', 'Mantenimiento y seguro de hogar']],
  ['2', 'A', '🛒', 'Supermercado y alimentación', ['Carnes y aves', 'Pescados y mariscos', 'Frutas', 'Verduras y hortalizas', 'Lácteos y huevos', 'Panadería y cereales', 'Legumbres / Arroz / Pastas', 'Congelados', 'Aceites / Condimentos y despensa', 'Agua y bebidas básicas', 'Frutos secos y snacks saludables', 'Platos preparados básicos']],
  ['3', 'A', '🧽', 'Limpieza y hogar', ['Lavandería y detergentes', 'Limpieza de cocina y baño', 'Celulosa (papel higiénico / servilletas)', 'Menaje y utensilios', 'Ferretería y bombillas', 'Mascotas (comida y cuidados básicos)']],
  ['4', 'A', '🚆', 'Transporte esencial', ['Transporte público / Abono', 'Trenes y buses interurbanos', 'Combustible', 'Peajes y aparcamiento', 'Mantenimiento / Taller', 'Seguro de vehículo / ITV', 'Taxis / VTC por necesidad']],
  ['5', 'A', '💊', 'Salud y cuidado personal', ['Farmacia y medicamentos', 'Seguro médico', 'Dentista y óptica', 'Consultas médicas / Fisioterapia', 'Higiene personal (gel, champú, dental)', 'Cuidado facial / Protección solar', 'Peluquería / Barbería básica', 'Suplementación esencial']],
  ['6', 'A', '📱', 'Comunicación, educación y trámites', ['Tarifa móvil', 'Suscripciones académicas o laborales', 'Libros y material de estudio', 'Tasas / Impuestos / Trámites', 'Comisiones bancarias']],
  ['7', 'B', '🐷', 'Ahorro y fondos de seguridad', ['Fondo de emergencia', 'Cuenta remunerada', 'Ahorro para viajes planificados', 'Ahorro para vehículo o compras grandes', 'Ahorro para imprevistos médicos/hogar', 'Hucha de metas a corto plazo']],
  ['8', 'B', '📈', 'Inversiones', ['Fondos indexados / ETFs', 'Acciones individuales', 'Renta fija / Letras del Tesoro / Bonos', 'Depósitos a plazo fijo', 'Criptomonedas', 'Plan de pensiones', 'Inversión inmobiliaria / Crowdlending', 'Reinversión de dividendos', 'Herramientas / Formación financiera', 'Liquidez reservada para invertir']],
  ['9', 'B', '💳', 'Pago de deudas', ['Pago de tarjeta de crédito', 'Préstamo personal', 'Financiación a plazos', 'Préstamo de vehículo', 'Préstamo estudiantil', 'Deudas con familiares o amigos', 'Amortización anticipada de capital', 'Intereses y recargos', 'Liquidación de impuestos o atrasos']],
  ['10', 'C', '🍽️', 'Restaurantes y salidas', ['Restaurantes y cenas', 'Cafeterías y desayunos fuera', 'Bares / Copas / Discotecas', 'Comida a domicilio (Delivery)', 'Comida rápida / Snacks en la calle', 'Heladerías y repostería', 'Eventos gastronómicos']],
  ['11', 'C', '🎬', 'Entretenimiento y suscripciones', ['Streaming de vídeo', 'Música en streaming', 'Cine / Teatro / Conciertos', 'Videojuegos', 'Apps y software personal', 'Libros de ocio / Revistas', 'Entradas a eventos deportivos']],
  ['12', 'C', '🥊', 'Deporte, bienestar y hobbies', ['Gimnasio / Club deportivo', 'Piscina / Clases dirigidas', 'Equipamiento deportivo', 'Deportes específicos / Artes marciales', 'Hobbies y proyectos personales', 'Spa / Masajes / Estética extra']],
  ['13', 'C', '🛍️', 'Compras y estilo de vida', ['Ropa y calzado', 'Accesorios y relojes', 'Tecnología y gadgets', 'Decoración del hogar', 'Perfumería y cosmética no esencial', 'Regalos y celebraciones']],
  ['14', 'C', '✈️', 'Viajes y escapadas', ['Escapadas de fin de semana', 'Alojamiento / Hoteles de ocio', 'Vuelos y transporte vacacional', 'Excursiones y souvenirs']],
  ['I', null, '💶', 'Ingresos', ['Nómina / Salario principal', 'Ingresos extra / Freelance', 'Intereses y dividendos', 'Reembolsos / Devoluciones', 'Regalos / Otros ingresos']]
];
