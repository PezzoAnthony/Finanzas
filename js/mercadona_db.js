/* Catálogo inicial de Mercadona. Precios ORIENTATIVOS (no son oficiales): se corrigen solos al registrar el precio real.
   Formato de línea: nombre|marca/tipo|subcategoria_id|precio_referencia|unidad */
'use strict';
const MERCADONA_DB = `
Pechuga de pollo entera|Fresco|2.1|6.95|kg
Pechuga de pollo fileteada|Fresco|2.1|4.20|bandeja
Contramuslos de pollo|Fresco|2.1|3.60|bandeja
Muslos de pollo|Fresco|2.1|3.10|bandeja
Alitas de pollo|Fresco|2.1|3.00|bandeja
Pollo entero|Fresco|2.1|5.50|unidad
Pechuga de pavo fileteada|Fresco|2.1|4.50|bandeja
Carne picada mixta|Fresco|2.1|3.75|bandeja
Carne picada de vacuno|Fresco|2.1|4.95|bandeja
Burger meat de pollo|Fresco|2.1|3.20|bandeja
Filetes de ternera|Fresco|2.1|5.90|bandeja
Lomo de cerdo fileteado|Fresco|2.1|3.80|bandeja
Costillas de cerdo|Fresco|2.1|4.40|bandeja
Salchichas frescas de pollo|Fresco|2.1|2.40|bandeja
Jamón cocido extra|Hacendado|2.1|2.30|paquete
Pechuga de pavo en lonchas|Hacendado|2.1|2.10|paquete
Jamón serrano en lonchas|Hacendado|2.1|2.60|paquete
Chorizo en lonchas|Hacendado|2.1|1.50|paquete
Lomitos de salmón|Fresco|2.2|6.50|bandeja
Filetes de merluza|Fresco|2.2|5.20|bandeja
Lubina|Fresco|2.2|4.50|unidad
Dorada|Fresco|2.2|4.50|unidad
Gambón|Fresco|2.2|6.00|bandeja
Mejillones frescos|Fresco|2.2|2.95|malla
Calamar limpio|Fresco|2.2|5.50|bandeja
Salmón ahumado|Hacendado|2.2|2.95|paquete
Atún claro en aceite de oliva pack 6|Hacendado|2.2|5.40|pack
Atún claro al natural pack 6|Hacendado|2.2|4.80|pack
Sardinas en aceite|Hacendado|2.2|1.20|lata
Mejillones en escabeche|Hacendado|2.2|2.10|pack
Plátano de Canarias|Fresco|2.3|2.30|kg
Banana|Fresco|2.3|1.50|kg
Manzana Golden|Fresco|2.3|2.20|kg
Manzana Royal Gala|Fresco|2.3|2.30|kg
Pera conferencia|Fresco|2.3|2.40|kg
Naranjas de mesa|Fresco|2.3|3.50|malla
Mandarinas|Fresco|2.3|2.80|malla
Limones|Fresco|2.3|1.80|malla
Fresas|Fresco|2.3|2.50|tarrina
Arándanos|Fresco|2.3|2.60|tarrina
Kiwi verde|Fresco|2.3|3.50|kg
Aguacate|Fresco|2.3|2.50|malla
Uva blanca sin semillas|Fresco|2.3|2.50|bandeja
Melón|Fresco|2.3|3.50|unidad
Sandía|Fresco|2.3|4.50|unidad
Piña|Fresco|2.3|2.50|unidad
Tomate rama|Fresco|2.4|2.20|kg
Tomate cherry|Fresco|2.4|1.35|tarrina
Lechuga iceberg|Fresco|2.4|1.00|unidad
Ensalada brotes tiernos|Fresco|2.4|1.10|bolsa
Espinacas frescas|Fresco|2.4|1.35|bolsa
Cebollas|Fresco|2.4|1.80|malla
Ajos|Fresco|2.4|1.40|malla
Patatas|Fresco|2.4|4.50|malla 3 kg
Zanahorias|Fresco|2.4|0.90|bolsa
Calabacín|Fresco|2.4|2.00|kg
Berenjena|Fresco|2.4|2.20|kg
Pimiento rojo|Fresco|2.4|2.60|kg
Pimiento verde|Fresco|2.4|2.20|kg
Pepino|Fresco|2.4|0.60|unidad
Brócoli|Fresco|2.4|1.50|unidad
Champiñones laminados|Fresco|2.4|1.45|bandeja
Calabaza troceada|Fresco|2.4|1.80|bandeja
Leche entera 6 x 1 L|Hacendado|2.5|5.76|pack
Leche semidesnatada 6 x 1 L|Hacendado|2.5|5.46|pack
Leche desnatada 6 x 1 L|Hacendado|2.5|5.22|pack
Leche sin lactosa 6 x 1 L|Hacendado|2.5|5.94|pack
Leche proteínas 1 L|Hacendado|2.5|1.40|brick
Bebida de avena|Hacendado|2.5|0.95|brick
Bebida de soja|Hacendado|2.5|0.90|brick
Huevos frescos L docena|Huevos|2.5|2.50|docena
Huevos camperos M|Huevos|2.5|1.80|6 uds
Claras de huevo pasteurizadas|Hacendado|2.5|1.60|botella
Yogur natural pack 6|Hacendado|2.5|1.05|pack
Yogur griego natural pack 6|Hacendado|2.5|1.65|pack
Yogur +Proteínas natural|Hacendado|2.5|1.80|pack
Queso fresco batido 0%|Hacendado|2.5|1.25|tarrina
Kéfir natural|Hacendado|2.5|1.30|botella
Queso fresco de Burgos|Hacendado|2.5|1.80|pack
Queso semicurado en cuña|Hacendado|2.5|3.60|cuña
Queso en lonchas|Hacendado|2.5|2.10|paquete
Mozzarella fresca|Hacendado|2.5|0.95|bola
Queso rallado|Hacendado|2.5|1.50|bolsa
Mantequilla|Hacendado|2.5|2.40|pastilla
Nata para cocinar|Hacendado|2.5|1.20|pack
Barra de pan|Horno|2.6|0.55|unidad
Pan de molde integral|Hacendado|2.6|1.40|paquete
Pan de molde blanco|Hacendado|2.6|1.20|paquete
Pan de hamburguesa|Hacendado|2.6|1.10|paquete
Tortillas de trigo|Hacendado|2.6|1.30|paquete
Picos de pan|Hacendado|2.6|1.00|bolsa
Copos de avena|Hacendado|2.6|1.05|paquete
Cereales de maíz|Hacendado|2.6|1.25|caja
Muesli crunchy|Hacendado|2.6|2.20|bolsa
Galletas María|Hacendado|2.6|1.35|paquete
Tortitas de arroz|Hacendado|2.6|1.00|paquete
Harina de trigo|Hacendado|2.6|0.75|kg
Arroz redondo 1 kg|Hacendado|2.7|1.30|paquete
Arroz basmati 1 kg|Hacendado|2.7|2.10|paquete
Arroz integral|Hacendado|2.7|1.60|paquete
Vasitos de arroz cocido|Hacendado|2.7|1.25|pack
Espaguetis|Hacendado|2.7|0.95|paquete
Macarrones|Hacendado|2.7|0.95|paquete
Pasta integral|Hacendado|2.7|1.10|paquete
Fideos|Hacendado|2.7|0.75|paquete
Lentejas cocidas|Hacendado|2.7|0.75|bote
Garbanzos cocidos|Hacendado|2.7|0.75|bote
Alubias cocidas|Hacendado|2.7|0.85|bote
Lentejas secas|Hacendado|2.7|1.70|paquete
Cuscús|Hacendado|2.7|1.20|paquete
Quinoa|Hacendado|2.7|1.95|paquete
Guisantes congelados|Hacendado|2.8|1.60|bolsa
Judías verdes congeladas|Hacendado|2.8|1.50|bolsa
Menestra de verduras congelada|Hacendado|2.8|1.80|bolsa
Salteado de verduras congelado|Hacendado|2.8|1.80|bolsa
Pizza congelada jamón y queso|Hacendado|2.8|2.20|unidad
Croquetas de jamón congeladas|Hacendado|2.8|2.00|bolsa
Varitas de merluza|Hacendado|2.8|2.40|caja
Filetes de merluza congelados|Hacendado|2.8|4.20|bolsa
Gambas peladas congeladas|Hacendado|2.8|4.50|bolsa
Patatas fritas congeladas|Hacendado|2.8|1.75|bolsa
Helado de vainilla|Hacendado|2.8|2.50|tarrina
Aceite de oliva virgen extra 1 L|Hacendado|2.9|4.95|botella
Aceite de oliva suave 1 L|Hacendado|2.9|4.55|botella
Aceite de girasol 1 L|Hacendado|2.9|1.65|botella
Vinagre de Jerez|Hacendado|2.9|1.20|botella
Sal fina|Hacendado|2.9|0.45|paquete
Azúcar blanco|Hacendado|2.9|1.10|kg
Pimienta negra molida|Hacendado|2.9|1.10|bote
Orégano|Hacendado|2.9|0.80|bote
Pimentón dulce|Hacendado|2.9|0.95|bote
Tomate frito|Hacendado|2.9|1.05|pack
Tomate triturado|Hacendado|2.9|0.95|bote
Mayonesa|Hacendado|2.9|1.45|bote
Kétchup|Hacendado|2.9|1.20|bote
Caldo de pollo|Hacendado|2.9|1.05|brick
Café molido natural|Hacendado|2.9|3.20|paquete
Café en cápsulas|Hacendado|2.9|2.90|caja
Cacao soluble|Hacendado|2.9|2.60|bote
Miel|Hacendado|2.9|3.30|bote
Mermelada de fresa|Hacendado|2.9|1.45|bote
Agua mineral 6 x 1,5 L|Bronchales|2.10|1.50|pack
Agua mineral 8 L|Fresco|2.10|1.10|garrafa
Refresco de cola zero 2 L|Hacendado|2.10|0.95|botella
Zumo de naranja exprimido|Hacendado|2.10|2.40|botella
Gaseosa|Hacendado|2.10|0.45|botella
Cerveza pack 12|Steinburg|2.10|4.20|pack
Bebida isotónica|Hacendado|2.10|0.80|botella
Nueces peladas|Hacendado|2.11|2.60|bolsa
Almendras tostadas|Hacendado|2.11|2.50|bolsa
Anacardos|Hacendado|2.11|2.70|bolsa
Cacahuetes|Hacendado|2.11|1.20|bolsa
Crema de cacahuete|Hacendado|2.11|2.40|bote
Chocolate negro 85%|Hacendado|2.11|1.40|tableta
Hummus clásico|Hacendado|2.12|1.20|tarrina
Gazpacho|Hacendado|2.12|1.80|brick
Tortilla de patatas|Hacendado|2.12|2.45|unidad
Ensaladilla rusa|Hacendado|2.12|1.80|tarrina
Crema de verduras|Hacendado|2.12|1.70|brick
Lasaña boloñesa|Hacendado|2.12|2.70|bandeja
Pizza fresca|Hacendado|2.12|3.10|unidad
Sushi variado|Listo para comer|2.12|6.00|bandeja
Detergente líquido ropa|Bosque Verde|3.1|3.90|botella
Detergente en cápsulas|Bosque Verde|3.1|4.00|bolsa
Suavizante concentrado|Bosque Verde|3.1|1.70|botella
Quitamanchas|Bosque Verde|3.1|2.20|bote
Lavavajillas a mano|Bosque Verde|3.2|1.10|botella
Pastillas lavavajillas|Bosque Verde|3.2|3.50|bolsa
Limpiador multiusos|Bosque Verde|3.2|1.20|spray
Friegasuelos|Bosque Verde|3.2|1.25|botella
Lejía|Bosque Verde|3.2|0.90|botella
Limpiacristales|Bosque Verde|3.2|1.20|spray
Quitagrasas|Bosque Verde|3.2|1.60|spray
Gel WC|Bosque Verde|3.2|1.00|botella
Estropajos|Bosque Verde|3.2|0.90|pack
Bayetas de microfibra|Bosque Verde|3.2|1.40|pack
Papel higiénico 12 rollos|Bosque Verde|3.3|3.90|pack
Papel de cocina|Bosque Verde|3.3|2.10|pack
Servilletas|Bosque Verde|3.3|1.00|paquete
Pañuelos de papel|Bosque Verde|3.3|1.10|pack
Bolsas de basura|Bosque Verde|3.4|1.30|rollo
Papel de aluminio|Bosque Verde|3.4|1.40|rollo
Film transparente|Bosque Verde|3.4|1.00|rollo
Papel de horno|Bosque Verde|3.4|1.20|rollo
Pilas AA|Bosque Verde|3.5|2.80|pack
Bombilla LED|Ferretería|3.5|2.50|unidad
Pienso para perro|Compy|3.6|4.50|saco
Pienso para gato|Compy|3.6|3.20|bolsa
Arena para gatos|Compy|3.6|2.30|saco
Gel de baño|Deliplus|5.5|1.30|bote
Champú|Deliplus|5.5|1.80|bote
Acondicionador|Deliplus|5.5|1.80|bote
Pasta de dientes|Deliplus|5.5|1.20|tubo
Cepillo de dientes|Deliplus|5.5|1.50|pack
Enjuague bucal|Deliplus|5.5|1.75|botella
Desodorante|Deliplus|5.5|1.40|bote
Jabón de manos|Deliplus|5.5|1.00|bote
Maquinillas de afeitar|Deliplus|5.5|2.50|pack
Espuma de afeitar|Deliplus|5.5|1.50|bote
Compresas|Deliplus|5.5|1.40|paquete
Crema hidratante facial|Deliplus|5.6|3.50|tarro
Limpiador facial|Deliplus|5.6|2.50|bote
Protector solar facial SPF50|Deliplus|5.6|5.00|tubo
Protector solar corporal SPF50|Deliplus|5.6|6.00|bote
Crema corporal|Deliplus|5.6|2.50|bote
Tiritas|Deliplus|5.1|1.50|caja
Proteína en polvo|Hacendado|5.8|12.00|bote
`.trim().split('\n').map(linea => {
  const [nombre, marca, subcategoria_id, precio, unidad] = linea.split('|');
  return { nombre, marca, subcategoria_id, precio_referencia: Number(precio), unidad };
});
