// Desarrollo de producto (módulo 5 de NovaSociety): montar la landing en Shopify paso a paso.
// La skill /nova-producto-full (Claude) escribe la página (Liquid personalizado) y los prompts de la galería; aquí va solo lo que hago a mano:
// reseñas (Gemini), imágenes, Shopify, Dropify, inventario y Releasit. Contenido de los pasos, prompts y cálculos. Sin DOM.
// Los textos son segmentos: string = texto plano, { b } = negrita.
// En los prompts: {producto} = nombre, {dropi} = ID de Dropi, {precio} = precio de venta, {dosis} = dosis de la etiqueta; [ASÍ] = lo completo yo.
// Un prompt con `ask` ({ k, label, ph }) pide ese dato en un campo y se arma con el botón "Generar prompt".
(() => {
  const core = globalThis.PYL.core;

  // Única fuente de los números de la landing (LANDING, para no chocar con LIMITS de search en index.js).
  const LANDING = {
    subWords: 7,      // subtítulo del título: menos de 7 palabras
    title: 70,        // título del producto (nombre: subtítulo)
    // Ofertas de cantidad de Releasit: descuento en porcentaje (pct) y la 2 preseleccionada; pre = inicio del título.
    offers: [{ qty: 1, pct: 0 }, { qty: 2, pct: 20, pre: 'Oferta:', preselect: true }, { qty: 3, pct: 30, pre: 'MEGA Oferta:' }],
    warranty: 30,     // días de garantía que pongo por defecto en las etiquetas de Releasit
    ownReviews: 6,    // mínimo de reseñas (Gemini) y de imágenes reales para adjuntarles
    store: 'vidanovastore.com', // dominio de la tienda (parte fija de la URL de la product page)
  };


  const STEPS = [
    { k: 'prep', t: 'Antes de empezar', where: 'Buscar producto y Costeo',
      p: ['Monto la página solo con un producto que ya pasó la búsqueda y tiene precio de venta del costeo.'],
      items: [
        { k: 'valid', t: ['El producto pasó ', { b: 'Buscar producto' }, ' (score y semáforo VDO).'] },
        { k: 'cost', t: ['Ya lo costeé: tengo el ', { b: 'precio de venta' }, '.'] },
        { k: 'data', t: ['Tengo el ', { b: 'enlace de Dropi' }, ', el ', { b: 'ID de Dropi' }, ', las ', { b: 'fotos reales' }, ' del producto y sus ', { b: 'especificaciones del proveedor' }, '.'] },
      ],
      tool: ['prep'] },

    { k: 'resenas', t: 'Reseñas', where: 'Gemini · Amazon, AliExpress u otras tiendas',
      p: ['Antes de montar la página preparo las reseñas y sus fotos: la skill las necesita.'],
      ordered: true,
      items: [
        { k: 'gemini', t: ['Le pasé a ', { b: 'Gemini' }, ' el producto y le pedí ', { b: `mínimo ${LANDING.ownReviews} reseñas` }, ' (prompt 1).'] },
        { k: 'fotos', t: ['Busco mínimo ', { b: `${LANDING.ownReviews} imágenes reales del producto` }, ' en ', { b: 'Amazon' }, ', ', { b: 'AliExpress' }, ' u otras tiendas que lo vendan, y las descargo para adjuntarlas a las reseñas. Si no existen, las genero con la IA (prompt 2).'] },
      ],
      prompts: [
        { k: 'gemini', t: '1. Reseñas del producto (Gemini)', text: `Te voy a pasar un producto que voy a vender en Colombia con pago contra entrega: {producto}.\nTe adjunto sus fotos y su información.\nEscríbeme mínimo ${LANDING.ownReviews} reseñas de clientes colombianos, distintas entre sí, con este formato exacto:\n\nNombre Apellido – Ciudad, Departamento ⭐⭐⭐⭐⭐\n"Reseña corta en primera persona, con palabras simples, que cuente cómo lo usa y qué le gustó."\n\nEjemplo:\nJuliana Restrepo – Medellín, Antioquia ⭐⭐⭐⭐⭐\n"Llevo 6 meses de operada y es el único multivitamínico que no me da náuseas ni me cae pesado. Me tomo las dos cápsulas con el desayuno y listo. Súper recomendado."\n\nUsa ciudades de distintas regiones de Colombia, nombres de hombres y mujeres, y no prometas curar ni tratar enfermedades.` },
        { k: 'fotos', t: `2. Fotos del producto para las reseñas (${LANDING.ownReviews} imágenes)`, text: `Te adjunto la foto real de {producto}. Genera ${LANDING.ownReviews} fotos distintas, una por una, con aspecto de foto casual tomada con celular por alguien que recibió el producto en su casa en Colombia (no de estudio ni publicitaria). El producto es exactamente el de la foto de referencia: misma forma, tamaño real, colores, textos y marca; no inventes letras.\nEscenas:\n1. Recién llegado: el producto junto a su caja o bolsa de envío abierta, sobre la mesa del comedor.\n2. En la mano: una mano lo sostiene de frente, con la sala desenfocada al fondo.\n3. En su lugar de uso: sobre [ej. la mesa de noche o el mesón de la cocina], junto a objetos cotidianos [ej. un vaso de agua y unas llaves].\n4. En uso: [la acción de uso, ej. una mano sirve las gotas en un vaso de agua], sin que se vea la cara.\n5. De cerca: la etiqueta de frente y legible, con el producto apoyado en una superficie de madera.\n6. La oferta: [2 o 3] unidades juntas sobre una cama o un sofá, como quien compró varias.\nEn todas: formato vertical 3:4, luz natural de casa o luz cálida de bombillo, encuadre un poco inclinado e imperfecto, enfoque de celular, sin filtros, fondos reales con algo de desorden natural y manos naturales con cinco dedos. Sin texto, sin logos de otras marcas, sin marcas de agua, sin aspecto de render ni de imagen generada por IA.`,
          tip: ['Solo si no encontré ', { b: 'fotos reales' }, ' del producto. Adjunto la ', { b: 'foto real' }, ' y cambio lo que está entre [corchetes]. El texto de las reseñas es el que generé en Gemini.'] },
      ] },

    { k: 'manual', t: 'Generar manual', where: 'Claude (/manual-producto-pdf)',
      p: ['Armo el manual en PDF que regalo con el producto (solo si el regalo es el manual). La skill /manual-producto-pdf solo necesita el producto: si no le doy contenido, investiga sola el tema en internet (ciencia del ingrediente, hábitos, contraindicaciones) y arma la estructura.'],
      prompts: [
        { k: 'manual', t: '1. Mensaje para la skill (/manual-producto-pdf)', text: '/manual-producto-pdf\nProducto: {producto} – ID Dropi {dropi}\nTienda: VidanovaStore\nDosis según la etiqueta: {dosis}\nEntrégamelo por partes: primero capítulos 01 a 04.', ask: { k: 'dose', label: 'Dosis según la etiqueta', ph: 'Ej. 20 gotas al día' }, tip: ['Escribo la ', { b: 'dosis de la etiqueta física' }, ', le doy a ', { b: 'Generar prompt' }, ' y adjunto una ', { b: 'foto de la etiqueta' }, ' (de ahí salen los colores y los ingredientes exactos). Si ya tengo mis capítulos, los pego debajo con la línea ', { b: '«Usa esta estructura:»' }, '.'] },
      ],
      ordered: true,
      items: [
        { k: 'give', t: ['Le pasé a ', { b: '/manual-producto-pdf' }, ' el ', { b: 'producto' }, ' (nombre, foto, ficha, enlace o ID de Dropi) y la ', { b: 'dosis de la etiqueta física' }, ' (prompt 1). Si tengo mi propia estructura o mis capítulos, los pego y los respeta al pie de la letra; lo que no encuentre, me lo pregunta.'] },
        { k: 'pdf', t: ['Recibí el ', { b: 'PDF de 20 a 30 páginas A4' }, ', con letra de 12 pt pensada para gente mayor y en los colores del empaque: portada ilustrada, ', { b: '12 a 16 diagramas propios' }, ' (sin fotos de internet) y un archivo con las fuentes.'] },
        { k: 'check', t: ['Revisé que traiga los ', { b: '10 capítulos' }, ', con cajas de advertencia, consejos y «reglas de oro» en cada uno.'],
          more: { t: 'Los 10 capítulos', groups: [
            ['1', ['El problema']],
            ['2', ['El error común']],
            ['3', ['Hábitos']],
            ['4', ['La ciencia del ingrediente']],
            ['5', ['Por qué el formato es práctico']],
            ['6', ['Guía paso a paso']],
            ['7', ['Nutrición']],
            ['8', ['Estilo de vida']],
            ['9', ['Rutina de mañana y noche']],
            ['10', ['Línea de 8 semanas, con hoja de seguimiento y carta de la tienda']],
          ] } },
      ],
      warn: ['Reglas fijas: ', { b: 'nada de curar, tratar o regenerar' }, '. Siempre trae el aviso de no reemplazar al médico ni suspender medicamentos, y las alergias y contraindicaciones. No usa el logo de la marca.'] },

    { k: 'skill', t: 'Generar la página', where: 'Shopify → Productos → Agregar producto + Claude (/nova-producto-full)',
      p: ['Primero creo el producto en Shopify con un nombre provisional. Después lanzo en Claude, en un proyecto o un chat, la skill /nova-producto-full: investiga el producto y decide sola el público, el ángulo, los textos y los colores, que saca del empaque. Con la página pegada, le pongo al producto los precios y la URL corta.'],
      prompts: [
        { k: 'nova', t: '1. Mensaje para la skill (/nova-producto-full)', text: '/nova-producto-full\nProducto: {producto} — [pega el enlace de otra tienda que lo venda, el de DropKiller o la información del proveedor]\nPrecio de venta: {precio}\nPaís: Colombia\nReseñas: [pega las que generé en Gemini]\nDesarrolla este producto entero.' },
      ],
      ordered: true,
      tool: ['title', 'prices', 'url'],
      items: [
        { k: 'add', t: ['Abrí ', { b: 'Shopify → Productos → Agregar producto' }, ' y le puse un ', { b: 'nombre provisional' }, ' que me sugirió la IA.'] },
        { k: 'nova', t: ['En Claude (proyecto o chat) invoqué ', { b: '/nova-producto-full' }, ' con el ', { b: 'precio de venta' }, ', el ', { b: 'producto' }, ' (enlace de otra tienda que lo venda, el de DropKiller o la información del proveedor) y el ', { b: 'país' }, ' (si no lo pongo, asume Colombia), y le dije «desarrolla este producto entero» (prompt 1).'] },
        { k: 'gallery', t: ['Recibí los ', { b: '6 prompts para Nano Banana Pro' }, ' de la galería.'] },
        { k: 'images', t: ['Generé las imágenes con esos prompts, o le pedí a la skill que las generara ella sola entrando a ', { b: 'Google Flow' }, '.'] },
        { k: 'upload', t: ['Subí las 6 fotos de la galería al producto (', { b: 'Productos → mi producto → Multimedia' }, '), en el orden en que quiero que se vean.'] },
        { k: 'page', t: ['Recibí la ', { b: 'página en un .txt' }, ', ya conectada a Releasit, con su vista previa y la tabla de precios: el tachado sale al doble y los packs de 2 y 3 con ', { b: `${LANDING.offers[1].pct} % y ${LANDING.offers[2].pct} % de descuento` }, '.'] },
        { k: 'liquid', t: ['Pegué el .txt completo en ', { b: 'un solo bloque de Liquid personalizado' }, ' de la plantilla del producto y guardé.'],
          more: { t: 'Cómo lo pego en Shopify', groups: [
            ['1', ['Abro el .txt, selecciono todo (Ctrl+A) y lo copio (Ctrl+C).']],
            ['2', ['En Shopify voy a Tienda online → Editar tema.']],
            ['3', ['Arriba, en el selector de páginas (Página de inicio), elijo Productos y abro la plantilla de mi producto (la del nombre provisional que le puse).']],
            ['4', ['En la columna izquierda «Plantilla»: Agregar sección → Liquid personalizado.']],
            ['5', ['Pego el texto en la caja del Liquid (Ctrl+V). Si avisa del límite de 50.000 caracteres, le pido a la skill que lo compacte.']],
            ['6', ['Arrastro el bloque a donde lo quiero, oculto los bloques del tema que se repiten (título, precio, descripción), abajo a la derecha pongo en 0 px las barras de Relleno de arriba y de abajo, y le doy Guardar.']],
            ['7', ['Verifico que el producto tenga esa plantilla en «Plantilla del tema».']],
            ['8', ['En Incrustaciones de aplicaciones (ícono de aplicaciones en la barra izquierda del editor) dejo Releasit encendido: los botones de la página abren su formulario.']],
          ] } },
        { k: 'comp', t: ['Modifiqué el ', { b: 'precio de comparación' }, ': lo puse al doble, redondeado hacia arriba (sale tachado), y ', { b: 'desmarqué "Cobrar impuestos sobre este producto"' }, '.'] },
        { k: 'stock', t: ['Actualicé el ', { b: 'Inventario' }, ' del producto: primero, en ', { b: 'Editar sucursales' }, ', seleccioné todas las sucursales que aparecen y después desactivé el interruptor ', { b: '"Inventario sin seguimiento"' }, '.'] },
        { k: 'slug', t: ['En ', { b: 'Identificador de URL' }, ' recorto la URL del producto a ', { b: 'una sola palabra' }, ' concisa (ej. products/magnesium).'] },
        { k: 'url', t: ['Tengo la ', { b: 'URL de la product page' }, ' (no la del home).'] },
      ],
      tip: ['Si quiero cambiar algo, le reenvío el código y le digo exactamente qué cambiar y "no cambies nada más".'] },

    { k: 'galeria', t: 'Agregar recursos', where: 'IA de imágenes y Claude · Shopify → Contenido → Archivos',
      p: ['Genero las fotos de la página con la IA. En cada prompt ', { b: 'adjunto la foto real del producto' }, ' para que el empaque salga igual, y cambio lo que está entre [corchetes]. Al final subo todo a Shopify y pongo cada URL en su imagen del código HTML.'],
      prompts: [
        { k: 'anuncio', t: 'Imagen 4 · anuncio estático (skill /anuncio-estatico)', text: '/anuncio-estatico\nTe adjunto 2 imágenes, en este orden:\n1. La referencia: un anuncio que ya está corriendo en la biblioteca de anuncios de Meta.\n2. La foto real de mi producto: {producto}.\nEspecificaciones del proveedor: [pega lo que dice la etiqueta: qué es, para qué sirve, contenido]\nQuiero la misma pieza que la referencia (mismo formato, distribución, íconos y ángulo de copy) con mi producto dentro, con la paleta de mi producto y todo el texto en español de Colombia. En los beneficios, solo lo que afirma la etiqueta, sin prometer curar ni tratar enfermedades.', tip: ['Va en ', { b: '«De esto a esto»' }, '. La skill no hace la imagen: me devuelve un ', { b: 'prompt en inglés' }, '. En el generador subo la referencia, la foto del producto (mejor PNG sin fondo) y pego ese prompt. Si sale mal, le mando el resultado a la skill.'] },
        { k: 'ficha', t: 'Imagen 7 · ficha técnica', text: 'Infografía de ficha técnica, formato cuadrado 1:1 (1080x1080 px), estilo ilustración vectorial plana y limpia, líneas finas y uniformes. Fondo plano blanco hueso, sin texturas. Color principal: el color oscuro del empaque [ej. verde oscuro #1F5F26] para bordes, etiquetas, checks e íconos; textos en gris carbón. Arriba, centrado: el nombre "{producto}" en sans-serif muy gruesa y, debajo, en cursiva entre dos líneas finas, "[qué es en pocas palabras, ej. Suplemento en gotas para tu rutina]". Debajo, dos recuadros de borde redondeado con su etiqueta en una pestaña oscura: a la izquierda "Especificaciones", una lista con check por fila y la palabra clave en negrita: [filas del proveedor, ej. "Contenido: 30 ml", "Envase: vidrio ámbar", "Tapa: gotero medidor", "Frecuencia: una vez al día"]; a la derecha "[Ingredientes o Componentes]", con el producto dibujado de pie, igual a la foto de referencia que adjunto, y a su lado un ícono por cada uno con su nombre debajo: [lista exacta del proveedor]. Debajo, un recuadro ancho "Modo de uso" con los pasos numerados en círculos oscuros, cada uno con una ilustración simple y una frase corta, separados por líneas verticales finas: [pasos de la etiqueta]. Al final, una fila de [4] íconos blancos en círculos del color principal con su texto corto al lado: [atributos reales, ej. "Dosis medida", "Fácil de llevar", "Frasco sellado"]. Solo los datos del proveedor que escribí; no repitas filas ni ingredientes y no agregues ninguno. Todo el texto en español perfecto con tildes correctas: [palabras con tilde, ej. Concentración, día, ámbar]. Sin promesas de salud, sin logos de otras marcas, sin marcas de agua.', tip: ['Copio especificaciones, ingredientes y pasos ', { b: 'tal cual del proveedor' }, '. Si la IA repite una fila, se lo pido corregido.'] },
        { k: 'gif2foto', t: 'Imagen 11 · GIF del segundo beneficio (1. foto inicial)', text: 'Fotografía ultrarrealista, formato cuadrado 1:1. Escena del beneficio de la sección GIF de la página: "[título de la sección que escribió la skill, ej. Cabe donde no cabe un termo]". [El momento inicial de la acción, ej. una mano a punto de guardar {producto} en el bolsillo frontal de un morral gris sobre una mesa de madera, con un termo al lado para comparar el tamaño]. {producto} visible, de frente y con la etiqueta legible. El producto es exactamente el de la foto de referencia que adjunto: misma forma, tamaño real, colores, textos y marca; no inventes letras. Luz natural de ventana, plantas desenfocadas al fondo. Cámara full frame, lente de 35 mm, f/2.8. Deja libre la esquina superior izquierda (ahí la página pone el sello). Piel, manos y texturas reales. Sin texto, sin logos de otras marcas, sin aspecto de render ni de imagen generada por IA.', tip: ['Primero genero esta ', { b: 'foto inicial' }, '. El beneficio sale de la sección GIF de la skill (llevarlo a todas partes, lo fácil que se limpia…).'] },
        { k: 'gif2video', t: 'Imagen 11 · GIF del segundo beneficio (2. animarla en video)', text: 'Anima esta imagen en un video de 4 segundos, formato cuadrado 1:1, con la cámara fija: sin movimiento de cámara ni zoom. [La acción completa, ej. la mano guarda el frasco en el bolsillo del morral, cierra la cremallera y se retira]. Movimientos lentos, naturales y realistas. El producto conserva su forma y su etiqueta en todo momento; la persona, los objetos y el fondo no cambian. Que el último cuadro quede casi igual al primero para que el bucle no se note. Sin texto, sin cortes, sin efectos ni transiciones.', tip: ['Subo la foto a una ', { b: 'IA de video' }, ' con este prompt y paso el video por un convertidor a GIF: cuadrado y de menos de 3 MB.'] },
        { k: 'testimonio', t: 'Imagen 12 · testimonial «Lo que dicen» (skill /anuncio-estatico)', text: '/anuncio-estatico\nTe adjunto 2 imágenes, en este orden:\n1. La referencia: un anuncio tipo testimonial (el producto en una mano al centro, un titular arriba y tarjetas de reseña con 5 estrellas alrededor).\n2. La foto real de mi producto: {producto}.\nAnaliza las dos. Entiende muy bien el concepto de mi marca y extrae los colores exactos de mi envase para la paleta; no uses los colores de la referencia.\nDiséñame el prompt en inglés para replicar esta estructura visual con mi producto, en el mismo formato de la referencia.\nTitular: en español de Colombia, directo y agresivo al dolor principal de mi cliente ideal (el público al que le habla {producto}).\nTestimonios: usa SOLO estas reseñas reales de mis clientes, palabra por palabra. Puedes recortar a un fragmento literal, pero no cambies, mejores ni agregues palabras. Pon primero las que hablan del dolor más fuerte:\n- "[reseña real 1]" — [Nombre, ciudad]\n- "[reseña real 2]" — [Nombre, ciudad]\n- "[reseña real 3]" — [Nombre, ciudad]\n- "[reseña real 4]" — [Nombre, ciudad]\n- "[reseña real 5]" — [Nombre, ciudad]\nEn cada tarjeta, en lugar de una foto de cara, un círculo del color de mi marca con la inicial del nombre. Sin promesas de curar ni tratar enfermedades.', tip: ['Necesita la ', { b: 'foto del producto' }, ', no solo el nombre. Las reseñas me las mandan mis clientes y van ', { b: 'tal cual' }, '.'] },
        { k: 'regalo', t: 'Imagen 13 · miniatura del regalo (si hay)', text: 'Portada vertical en formato 3:4 de [el regalo, ej. una guía digital en PDF] titulada "[título exacto del regalo]", vista de frente como la portada de un libro. Diseño limpio y moderno: fondo del color fuerte del empaque de {producto} [ej. verde #2E7D32], el título grande en tipografía sans-serif gruesa blanca y una ilustración simple [de qué trata el regalo]. Se va a ver en miniatura: pocos elementos, título legible y mucho contraste. Si el regalo es un objeto físico, en cambio: foto ultrarrealista del objeto de frente sobre fondo claro, luz suave de estudio. Texto en español con tildes correctas; ningún texto aparte del título; sin logos de otras marcas.', tip: ['Solo si el producto ', { b: 'trae regalo' }, '. Va en la tarjeta de regalo de arriba de la página. Si es digital, la página dice que llega por WhatsApp al confirmar (eso lo escribe la skill).'] },
      ],
      items: [
        { k: 'anuncio', t: [{ b: 'Imagen 4' }, ': anuncio estático con la skill (referencia + foto del producto → prompt → generador de imágenes).'] },
        { k: 'ficha', t: [{ b: 'Imagen 7' }, ': ficha técnica con las especificaciones, ingredientes y modo de uso del proveedor.'] },
        { k: 'gif2', t: [{ b: 'Imagen 11' }, ': GIF del segundo beneficio (foto inicial → video de 3–5 s → convertido a GIF).'] },
        { k: 'testimonio', t: [{ b: 'Imagen 12' }, ': testimonial con reseñas reales, palabra por palabra (skill → prompt → generador).'] },
        { k: 'regalo', t: [{ b: 'Imagen 13' }, ': miniatura del regalo (solo si el producto trae regalo).'] },
        { k: 'up', t: ['Subí todas las fotos y GIF a ', { b: 'Contenido → Archivos' }, '.'] },
        { k: 'urls', t: ['En ', { b: 'Contenido → Archivos' }, ' copio la URL de cada imagen o GIF subido y la pego en el código HTML, en la imagen que le corresponde.'] },
      ],
      tip: ['En todas adjunto la ', { b: 'foto real del producto' }, '. Si la etiqueta sale con letras inventadas, pego encima la foto real sin fondo en Canva. Si una foto o GIF viene del CDN de otra tienda, la descargo y la subo a mi Shopify: si no, se puede caer.'] },

    { k: 'dropify', t: 'Vincular con Dropi', where: 'Apps → Dropify → Productos',
      p: ['Conecto el producto de Shopify con el de Dropi para que mis órdenes se vinculen con Dropi.'],
      warn: [{ b: 'Sin este paso, los pedidos no llegan a Dropi.' }, ' Se hace con cada producto que lance.'],
      ordered: true,
      items: [
        { k: 'id', t: ['Busco el producto por su ', { b: 'ID de Dropi' }, '.'] },
        { k: 'link', t: ['Elijo ', { b: '"Vincular a un producto que ya exista en tu tienda"' }, ' y selecciono el que creé.'] },
        { k: 'price', t: [{ b: 'Determinar precio' }, ': pongo mi precio de venta (vacío = el sugerido por el proveedor).'] },
        { k: 'save', t: ['Guardo.'] },
      ],
      tool: ['dropify'],
      tip: ['"Importar como producto nuevo" crea otro producto en la tienda: como ya lo creé, uso vincular.'] },

    { k: 'releasit', t: 'Formulario y ofertas', where: 'Apps → Releasit COD Form → Impulsor de ventas',
      p: ['En ', { b: 'Ofertas de cantidad → Añadir oferta' }, ' cargo las 3 ofertas. Toda la compra vive aquí. Abajo tengo, oferta por oferta, lo que va en cada campo.'],
      items: [
        { k: 'prod', t: ['Selecciono el producto y lo agrego.'] },
        { k: 'o1', t: [{ b: 'Oferta 1' }, ': Cantidad ', { b: '1' }, ', Tipo de descuento ', { b: 'Sin descuento' }, '.'] },
        { k: 'o2', t: [{ b: 'Oferta 2' }, ': Cantidad ', { b: '2' }, ', Tipo de descuento ', { b: 'Porcentaje' }, ', Valor del descuento ', { b: '20' }, ' y activo ', { b: '"Preseleccionar esta oferta"' }, '.'] },
        { k: 'o3', t: [{ b: 'Oferta 3' }, ': Cantidad ', { b: '3' }, ', Tipo de descuento ', { b: 'Porcentaje' }, ', Valor del descuento ', { b: '30' }, '.'] },
        { k: 'txt', t: ['En cada oferta pego su ', { b: 'Título' }, ' y su ', { b: 'Texto de la etiqueta' }, ' (letras blancas, fondo verde fosforescente).'] },
        { k: 'img', t: ['Le pongo a cada oferta su ', { b: 'miniatura' }, ' (prompts abajo).'] },      ],
      prompts: [
        { k: 'mini1', t: 'Miniatura oferta 1 · 1 unidad', text: 'Foto de producto ultrarrealista, formato cuadrado 1:1: una sola unidad de {producto} de frente, centrada, sobre un fondo liso de color suave (beige o verde salvia), luz de estudio suave y sombra leve. Mismo empaque, colores y textos de la foto real que adjunto. Encuadre cerrado: el producto ocupa casi toda la imagen porque se verá muy pequeña. Sin texto extra, sin logos de otras marcas.', tip: ['Se ve en miniatura junto a la oferta: ', { b: 'pocos elementos y producto grande' }, '.'] },
        { k: 'mini2', t: 'Miniatura oferta 2 · 2 unidades', text: 'Foto de producto ultrarrealista, formato cuadrado 1:1: dos unidades de {producto} de frente, una al lado de la otra, y delante [el regalo, ej. un cuaderno pequeño] apoyado, sobre el mismo fondo liso de color suave (beige o verde salvia), luz de estudio suave y sombra leve. Mismo empaque, colores y textos de la foto real que adjunto. Encuadre cerrado, todo bien grande. Sin texto extra, sin logos de otras marcas.', tip: ['Si el producto ', { b: 'no trae regalo' }, ', borro la parte del regalo.'] },
        { k: 'mini3', t: 'Miniatura oferta 3 · 3 unidades', text: 'Foto de producto ultrarrealista, formato cuadrado 1:1: tres unidades de {producto} de frente, en fila o en triángulo, y delante [el regalo, ej. un cuaderno pequeño] apoyado, sobre el mismo fondo liso de color suave (beige o verde salvia), luz de estudio suave y sombra leve. Mismo empaque, colores y textos de la foto real que adjunto. Encuadre cerrado, todo bien grande. Sin texto extra, sin logos de otras marcas.', tip: ['Uso el ', { b: 'mismo fondo' }, ' en las 3 miniaturas para que se vean como un juego.'] },
      ],
      tool: ['offer'],
      warn: ['La garantía va en la etiqueta ', { b: 'solo si de verdad la ofrezco' }, ', y el regalo solo si de verdad lo trae. Si el contador del flash llega a cero, cambio la oferta de verdad.'],
      tip: ['Con porcentaje, Releasit tacha el precio de las unidades sin descuento y muestra el precio con descuento (2 × 84.900 = 169.800 → 135.840).'] },

    { k: 'revision', t: 'Revisión final', where: 'Mi página desde el celular', src: 'Criterio NovaSociety',
      p: ['Antes de pautar, abro la página como si fuera un cliente.'],
      items: [
        { k: 'mobile', t: ['La abro ', { b: 'desde el celular' }, ': galería, precio tachado, cinta arriba, deslizador, tabla 7/7 y anillos se ven bien.'] },
        { k: 'imgs', t: ['No hay ', { b: 'imágenes rotas' }, ' (todas cargan desde mi Shopify).'] },
        { k: 'form', t: ['Al tocar comprar abre el formulario de Releasit con las 3 ofertas y es corto, ', { b: 'sin fricción' }, '.'] },
        { k: 'test', t: ['Hago un ', { b: 'pedido de prueba' }, ': reviso que llegue a Shopify y a Dropi, y después lo ', { b: 'cancelo' }, ' para que no lo despachen.'] },
        { k: 'flash', t: ['El contador muestra su fecha y la anoté para cambiar la oferta ese día.'] },
      ],
      tip: ['NovaSociety: si la campaña tiene buen CPPI y no vende, el problema está en ', { b: 'la página, la oferta o el formulario' }, '. Se arregla dándole más confianza a la página y quitando la fricción. Con 200 visitas ya se puede juzgar la página.'] },
  ];

  const key = (s, it) => s.k + '.' + it.k;
  const num = (v) => (v === '' || v == null || !isFinite(Number(v)) || Number(v) <= 0 ? null : Number(v));
  const money = (v) => '$' + Number(v).toLocaleString('es-CO');

  // Reemplaza {producto}, {dropi}, {precio} y {dosis} en un prompt; sin dato queda un texto genérico.
  const fill = (text, vars = {}) => {
    const n = (vars.producto || '').trim(), p = num(vars.precio), d = String(vars.dropi || '').trim(), ds = String(vars.dosis || '').trim();
    return text
      .replace(/el producto \{producto\}/g, n ? 'el producto ' + n : 'el producto')
      .replace(/\{producto\}/g, n || 'el producto')
      .replace(/\{dropi\}/g, d || '[número]')
      .replace(/\{dosis\}/g, ds || '[ej. 20 gotas al día]')
      .replace(/\{precio\}/g, p ? money(p) : '[precio de venta]');
  };

  const words = (s) => ((s || '').trim().match(/\S+/g) || []).length;
  const fullTitle = (name, sub) => [(name || '').trim(), (sub || '').trim()].filter(Boolean).join(': ');

  // Contador de caracteres: ok si cabe en el límite.
  const count = (text, max) => { const len = (text || '').length; return { len, max, ok: len > 0 && len <= max, over: len > max }; };

  // Redondea hacia arriba para que termine igual que el precio (84.900 → todo termina en .900), regla de la skill.
  const roundLike = (v, price) => { const end = price % 1000; return Math.ceil((v - end) / 1000) * 1000 + end; };

  // Precio, tachado (el doble, redondeado) y las ofertas de cantidad tal como las calcula Releasit con
  // descuento en porcentaje: tacha el precio sin descuento de las unidades (strike) y cobra el total.
  function prices(sellPrice) {
    const price = num(sellPrice);
    if (!price) return null;
    const compare = roundLike(price * 2, price);
    const offers = LANDING.offers.map(({ qty, pct }) => {
      const full = price * qty, total = Math.round(full * (1 - pct / 100));
      return { qty, pct, full, total, strike: pct ? full : null, discount: full - total, each: Math.round(total / qty) };
    });
    return { price, compare, offers };
  }

  // Título y texto de la etiqueta de cada oferta de Releasit (como los de FOCUS). Siempre llevan regalo:
  // sin nombre queda [Regalo] para que se note qué falta. La garantía sale si hay días.
  function offerTexts({ name, unit, gift, warranty }) {
    const n = (name || '').trim() || '{product_name}', u = (unit || '').trim() || 'Unidades', g = (gift || '').trim() || '[Regalo]';
    const days = num(warranty), extra = [`${g} GRATIS`, days && `${days} DÍAS DE GARANTÍA`].filter(Boolean);
    return LANDING.offers.map((o) => ({
      ...o,
      title: o.qty === 1 ? n : `${o.pre} ${o.qty} ${u} ${n} + ${o.qty === 2 ? 'GRATIS ' : ''}${g} de Regalo`,
      label: (o.pct ? [`${o.pct}% DE DESCUENTO`, ...extra].join(' + ') : '+ ' + extra.join(' + ')).toUpperCase(),
    }));
  }

  // Parte fija de la URL de la product page: solo cambia lo que va después (el identificador de URL de Shopify).
  const URL_BASE = `https://${LANDING.store}/products/`;

  // Identificador limpio: sin tildes, en minúsculas y sin lo demás de la URL si pegaron la dirección completa.
  function slugify(text) {
    return String(text || '').trim()
      .replace(/^.*\/products\//i, '').replace(/[?#/].*$/, '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }

  // Identificador por defecto: el primer nombre del producto ("Magnesium Complex" → magnesium).
  const defaultSlug = (product) => slugify((product || '').trim().split(/\s+/)[0]);

  // Todo lo que se deriva del estado de la pestaña (para pintar contadores, precios y vistas previas).
  function view(st) {
    const p = st.prod || {}, title = fullTitle(p.name, st.sub), slugAuto = defaultSlug(p.name);
    return {
      name: (p.name || '').trim(), dropi: (p.dropi || '').trim(), cost: num(p.cost),
      sub: { words: words(st.sub), max: LANDING.subWords, ok: words(st.sub) > 0 && words(st.sub) < LANDING.subWords },
      title, titleCount: count(title, LANDING.title),
      offers: offerTexts({ name: p.name, unit: st.unit, gift: st.gift, warranty: st.warranty }),
      prices: prices(p.price),
      // st.slug = identificador escrito a mano; vacío → el primer nombre del producto.
      slug: slugify(st.slug) || slugAuto, slugAuto,
    };
  }

  // Avance: casillas marcadas de cada paso y del total (de STEPS o de otra guía con el mismo formato, ej. core.ads).
  function progress(done, list = STEPS) {
    const d = done || {};
    const steps = list.map((s) => { const n = s.items.filter((it) => d[key(s, it)]).length; return { k: s.k, done: n, total: s.items.length, complete: n === s.items.length }; });
    return { steps, done: steps.reduce((a, s) => a + s.done, 0), total: steps.reduce((a, s) => a + s.total, 0), stepsDone: steps.filter((s) => s.complete).length };
  }

  core.landing = { LANDING, STEPS, URL_BASE, key, fill, words, fullTitle, count, roundLike, prices, offerTexts, slugify, defaultSlug, view, progress };
})();
