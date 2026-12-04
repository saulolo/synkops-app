# SPEC 31 — Desarrollo: reseñas con Gemini antes de generar la página

> **Estado:** Implementado
> **Depende de:** SPEC 00 (Desarrollo · Landing en Shopify: `core/landing.js`, `ui/landing.js`, `app/landing.js`)
> **Fecha:** 2026-12-04
> **Objetivo:** Reordenar «Landing en Shopify» para que las reseñas (generadas en Gemini) y sus imágenes reales se preparen en el paso 2, antes de «Generar la página», quitar TrustWill del flujo y generar la página con la skill `/nova-producto-full` (Liquid personalizado) en lugar de `/mi-pagina-vidanova`.

## Por qué existe esta spec

Hoy las reseñas van casi al final (paso 6) y se importan con TrustWill desde AliExpress. El flujo real cambió: antes de lanzar la skill de la landing, genero mínimo 6 reseñas en Gemini con una plantilla fija, busco imágenes reales del producto (Amazon, AliExpress u otras tiendas) para adjuntarlas a esas reseñas y se las paso a la skill. TrustWill ya no se usa.

Además, la página ya no se arma con `/mi-pagina-vidanova` (alimentar la IA → 5 títulos → HTML pegado en Descripción): ahora la hace `/nova-producto-full`, que investiga el producto y decide sola el público, el ángulo, los textos y los colores (los saca del empaque), y entrega los prompts de la galería y la página en un `.txt` para un bloque de Liquid personalizado, ya conectada a Releasit.

Esta spec es la primera de una serie: el usuario irá agregando más cambios a los pasos de Desarrollo; los siguientes se suman a esta spec o a otras nuevas.

## Alcance

**Dentro:**

- **Nuevo orden de pasos** en `STEPS` (`core/landing.js`): 1 Antes de empezar (`prep`) → **2 Reseñas (`resenas`)** → **3 Generar manual (`manual`, nuevo)** → 4 Generar la página (`skill`) → 5 Agregar recursos (`galeria`, antes «Recursos de la página») → 6 Vincular con Dropi (`dropify`) → 7 Formulario y ofertas (`releasit`) → 8 Revisión final (`revision`). Pasan a ser 8 pasos.
- **Paso 2 «Reseñas»** (`resenas`), reescrito:
  - `where`: «Gemini · Amazon, AliExpress u otras tiendas».
  - `p`: una línea que diga que las reseñas y sus fotos se preparan antes de la página porque la skill las necesita.
  - Ítems, en este orden (`ordered: true`):
    1. `gemini`: «Le pasé a **Gemini** el producto y le pedí **mínimo 6 reseñas** (prompt de reseñas).» (el 6 sale de `LANDING.ownReviews`).
    2. `fotos`: «Busco mínimo **6 imágenes reales del producto** en **Amazon**, **AliExpress** u otras tiendas que lo vendan, y las descargo para adjuntarlas a las reseñas. Si no existen, las genero con la IA (prompt abajo).»
  - Prompts, en este orden:
    1. `gemini` — «1. Reseñas del producto (Gemini)», con `{producto}` y la plantilla del usuario (texto en «Modelo de datos»).
    2. `fotos` — el prompt de respaldo que ya existe, sin cambiar su texto, renombrado «2. Fotos del producto para las reseñas (6 imágenes)». Su `tip` cambia «El texto de las reseñas sigue siendo el de mis clientes» por «El texto de las reseñas es el que generé en Gemini».
- **Se quita TrustWill**: salen los ítems `ali`, `imp`, `num`, `mine` y `alt` del paso de reseñas y las constantes `LANDING.imports` y `LANDING.aliSales` (sin otro uso).
- **Paso 3 «Generar la página»** (`skill`), con la skill `/nova-producto-full` (reemplaza a `/mi-pagina-vidanova`):
  - `where`: «Shopify → Productos → Agregar producto + Claude (/nova-producto-full)».
  - `p`: primero creo el producto en Shopify con un nombre provisional; después lanzo la skill en Claude (proyecto o chat), que investiga el producto y decide sola el público, el ángulo, los textos y los colores (los saca del empaque); con la página pegada, le pongo los precios y la URL corta.
  - Ítems, en este orden (`ordered: true`): `add` («Abrí **Shopify → Productos → Agregar producto** y le puse un **nombre provisional** que me sugirió la IA.») → **`nova`** (nuevo) → **`gallery`** (nuevo) → **`images`** (nuevo) → **`upload`** (nuevo) → **`page`** (nuevo) → **`liquid`** (nuevo, con el desplegable `more` «Cómo lo pego en Shopify»: 8 pasos) → `comp` («Modifiqué el **precio de comparación**: lo puse al doble, redondeado hacia arriba (sale tachado), y **desmarqué "Cobrar impuestos sobre este producto"**.») → **`stock`** (nuevo: «Actualicé el **Inventario** del producto: primero, en **Editar sucursales**, seleccioné todas las sucursales que aparecen y después desactivé el interruptor **"Inventario sin seguimiento"**.») → `slug` → `url` (estos dos sin cambios). El desplegable de `liquid` se pinta **dentro de la tarjeta de su casilla** (ver UI). Sale el ítem `price` («Precio: mi precio de venta»), que ya no hace falta. Textos en «Modelo de datos».
  - Salen los ítems `feed`, `title`, `run`, `html` y `paste`, y los prompts `feed`, `title` y `msg` (eran de `/mi-pagina-vidanova`).
  - Un solo prompt: `nova` — «1. Mensaje para la skill (/nova-producto-full)», con `{producto}`, `{precio}`, país Colombia por defecto, las reseñas de Gemini y «Desarrolla este producto entero.».
  - Sale el `warn` «La página no lleva precios ni botones de compra» (la página nueva trae la tabla de precios). El `tip` («Si quiero cambiar algo, le reenvío el código…») se queda.
- **Paso 3 «Generar manual»** (`manual`, nuevo, antes de «Generar la página»): el manual en PDF que regalo con el producto, con la skill `/manual-producto-pdf`.
  - `where`: «Claude (/manual-producto-pdf)». `p`: solo si el regalo es el manual; la skill solo necesita el producto y, sin contenido, investiga sola el tema y arma la estructura.
  - Ítems (`ordered: true`): `give` (le paso el producto —nombre, foto, ficha, enlace o ID de Dropi— y la dosis de la etiqueta física; si tengo mi estructura o capítulos, los respeta; lo que no encuentre, me lo pregunta) → `pdf` (PDF de 20 a 30 páginas A4, 12 pt, colores del empaque, portada ilustrada, 12 a 16 diagramas propios sin fotos de internet, archivo con las fuentes) → `check` (los 10 capítulos con cajas de advertencia, consejos y «reglas de oro»; desplegable `more` «Los 10 capítulos»).
  - Prompt: el `manual` que ya existía en Recursos (mismo texto, mismo `ask` de dosis `#d-t-dose` y mismo `tip`), renombrado «1. Mensaje para la skill (/manual-producto-pdf)».
  - `warn`: reglas fijas (nada de curar, tratar o regenerar; aviso de no reemplazar al médico ni suspender medicamentos; alergias y contraindicaciones; sin el logo de la marca).
- **Paso «Vincular con Dropi»** (`dropify`): salen los ítems `suc` y `track` (el Inventario pasó a `skill.stock`); `where` queda «Apps → Dropify → Productos» y `p` y `tip` ya no hablan de Inventario.
- **UI** (`ui/landing.js` + `css/modules/landing.css`, única excepción a «la UI no cambia»): una casilla con `it.more` pinta su `<li>` como tarjeta (`.ld-has-more`, `.on` si está marcada) y el desplegable queda dentro, alineado con el texto. Aplica también al desplegable de ciudades excluidas de Meta Ads.
- **Paso «Agregar recursos»** (`galeria`, antes «Recursos de la página»): salen el prompt y la casilla `manual`, y la frase «Aquí también saco el manual de regalo en PDF» de su `p`. Salen también, con sus prompts, las imágenes que ya hace `/nova-producto-full`: `mujer` (1), `antes` (2), `despues` (3), `recibes` (5), `uso` (6), `bloque1` (8), `bloque2` (9) y `bloque3` (10). Quedan `anuncio`, `ficha`, `gif2`, `testimonio`, `regalo`, `up` y `urls`; los títulos conservan su número de imagen.
  - `tool` del paso `skill` sigue `['title', 'prices', 'url']` (el subtítulo lo usan las ofertas de Releasit y Meta Ads); la UI no cambia.
- **Limpieza de casillas viejas** al cargar (`app/landing.js`, junto a la migración de `crear`): se borran de `S.done` las claves `resenas.ali`, `resenas.imp`, `resenas.num`, `resenas.mine` y `resenas.alt`. `resenas.fotos` se conserva (el ítem sigue existiendo). También se borran `skill.feed`, `skill.title`, `skill.run`, `skill.html` y `skill.paste`; `skill.price` también se borra; `skill.add`, `comp`, `slug` y `url` se conservan. `galeria.manual` pasa a `manual.pdf` (se conserva lo marcado). `dropify.suc` y `dropify.track` se borran; si estaban las dos marcadas, queda marcada `skill.stock`. Se borran `galeria.mujer`, `antes`, `despues`, `recibes`, `uso`, `bloque1`, `bloque2` y `bloque3`.
- **Pruebas** en `core.test.js` y `smoke.test.js` (ver criterios).
- **Docs**: `CLAUDE.md` (sección Desarrollo · Landing en Shopify: lista de pasos y claves) y `README.md` (línea de Reseñas, ya no TrustWill; paso 3 con `/nova-producto-full`).

**Fuera:** ver «Qué no entra».

## Modelo de datos

Sin persistencia nueva ni claves nuevas en `localStorage` o `PYL.*`. `pyl-landing` no cambia de forma (`active`, `done`, …); solo se borran claves viejas de `done`.

Paso nuevo en `STEPS` (posición 2):

```js
{ k: 'resenas', t: 'Reseñas', where: 'Gemini · Amazon, AliExpress u otras tiendas',
  p: ['Antes de montar la página preparo las reseñas y sus fotos: la skill las necesita.'],
  ordered: true,
  items: [
    { k: 'gemini', t: ['Le pasé a ', { b: 'Gemini' }, ' el producto y le pedí ', { b: `mínimo ${LANDING.ownReviews} reseñas` }, ' (prompt 1).'] },
    { k: 'fotos', t: ['Busco mínimo ', { b: `${LANDING.ownReviews} imágenes reales del producto` }, ' en ', { b: 'Amazon' }, ', ', { b: 'AliExpress' }, ' u otras tiendas que lo vendan, y las descargo para adjuntarlas a las reseñas. Si no existen, las genero con la IA (prompt 2).'] },
  ],
  prompts: [
    { k: 'gemini', t: '1. Reseñas del producto (Gemini)', text: /* ver abajo */ },
    { k: 'fotos', t: `2. Fotos del producto para las reseñas (${LANDING.ownReviews} imágenes)`, text: /* el actual, sin cambios */, tip: [/* … */] },
  ] }
```

Texto del prompt `gemini` (el número sale de `LANDING.ownReviews`; `{producto}` lo llena `fill`):

```text
Te voy a pasar un producto que voy a vender en Colombia con pago contra entrega: {producto}.
Te adjunto sus fotos y su información.
Escríbeme mínimo 6 reseñas de clientes colombianos, distintas entre sí, con este formato exacto:

Nombre Apellido – Ciudad, Departamento ⭐⭐⭐⭐⭐
"Reseña corta en primera persona, con palabras simples, que cuente cómo lo usa y qué le gustó."

Ejemplo:
Juliana Restrepo – Medellín, Antioquia ⭐⭐⭐⭐⭐
"Llevo 6 meses de operada y es el único multivitamínico que no me da náuseas ni me cae pesado. Me tomo las dos cápsulas con el desayuno y listo. Súper recomendado."

Usa ciudades de distintas regiones de Colombia, nombres de hombres y mujeres, y no prometas curar ni tratar enfermedades.
```

Paso `skill` (posición 4):

```js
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
    { k: 'page', t: ['Recibí la ', { b: 'página en un .txt' }, ', ya conectada a Releasit, con su vista previa y la tabla de precios: el tachado sale al doble y los packs de 2 y 3 con 20 % y 30 % de descuento.'] },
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
    // comp, slug, url: sin cambios (price sale)
  ],
  tip: [/* el de hoy, sin cambios */] }
```

Los 20 % y 30 % del ítem `page` salen de `LANDING.offers` (no se escriben a mano).

## Plan de implementación

1. **Núcleo** (`core/landing.js`): mover `resenas` a la posición 2 con sus ítems y prompts nuevos; quitar ítems de TrustWill y `LANDING.imports`/`aliSales`; reescribir `skill` para `/nova-producto-full` (ítems, prompt `nova`, `p`, `where`, sin `warn`). Actualizar el comentario de cabecera (ya no dice «Releasit y reseñas» con TrustWill). `node --check`.
2. **Migración** (`app/landing.js`): borrar de `S.done` las 5 claves viejas de TrustWill y las 5 de `/mi-pagina-vidanova` (`skill.feed/title/run/html/paste`) al cargar.
3. **Pruebas**: `core.test.js` y `smoke.test.js` (criterios abajo). Correr ambas.
4. **Docs**: `CLAUDE.md` y `README.md`.

Cada paso deja la app funcional; la UI (`ui/landing.js`) no cambia: pinta pasos, ítems y prompts desde los datos.

## Criterios de aceptación

- [x] `STEPS.map(s => s.k)` es `['prep', 'resenas', 'manual', 'skill', 'galeria', 'dropify', 'releasit', 'revision']`.
- [x] El paso `resenas` tiene ítems `['gemini', 'fotos']` y prompts `['gemini', 'fotos']`, en ese orden.
- [x] El prompt `gemini` lleva `{producto}`, «mínimo 6 reseñas» (de `LANDING.ownReviews`), el formato «Nombre Apellido – Ciudad, Departamento ⭐⭐⭐⭐⭐» y el ejemplo de Juliana Restrepo tal cual.
- [x] `fill` sobre el prompt `gemini` con un nombre de producto lo reemplaza; sin nombre queda «el producto».
- [x] Ningún texto de `STEPS` menciona «TrustWill»; `LANDING.imports` y `LANDING.aliSales` no existen.
- [x] Los ítems del paso `skill` son `['add', 'nova', 'gallery', 'images', 'upload', 'page', 'liquid', 'comp', 'stock', 'slug', 'url']` y `add` dice «nombre provisional».
- [x] El paso `skill` tiene un solo prompt, `nova`, que empieza con `/nova-producto-full`, lleva `{producto}`, `{precio}`, «País: Colombia», «Reseñas: [pega las que generé en Gemini]» y «Desarrolla este producto entero.».
- [x] Ningún texto de `STEPS` menciona `/mi-pagina-vidanova`; el paso `skill` no tiene `warn`.
- [x] El ítem `page` dice 20 % y 30 % (de `LANDING.offers`) y el ítem `gallery` dice «6 prompts para Nano Banana Pro».
- [x] El ítem `liquid` trae el desplegable «Cómo lo pego en Shopify» con 8 pasos (Editar tema, Agregar sección → Liquid personalizado, Relleno en 0 px, «Plantilla del tema», Releasit en Incrustaciones de aplicaciones).
- [x] Al cargar con `done` que trae `resenas.ali`/`imp`/`num`/`mine`/`alt`, esas claves desaparecen y `resenas.fotos` se conserva; lo mismo con `skill.feed`/`title`/`run`/`html`/`paste` (se borran) y `skill.add` (se conserva) (verificado en jsdom con `localStorage` simulado: también `skill.price` y las imágenes de `galeria` se borran, `galeria.manual` → `manual.pdf` y `dropify.suc` + `track` → `skill.stock`; falta verlo en el navegador real).
- [x] Smoke: en Desarrollo, la lista `#d-steps` muestra «Reseñas» en la posición 2 «Generar manual» en la 3 y «Generar la página» en la 4; al abrir el paso 2 se ven los dos prompts; el paso 3 trae el campo de dosis y el desplegable «Los 10 capítulos»; al abrir el paso 4 se ve solo el prompt de `/nova-producto-full`.
- [x] El paso `galeria` se llama «Agregar recursos», con ítems `['anuncio', 'ficha', 'gif2', 'testimonio', 'regalo', 'up', 'urls']` y prompts `['anuncio', 'ficha', 'gif2foto', 'gif2video', 'testimonio', 'regalo']`.
- [x] Los ítems de `dropify` son `['id', 'link', 'price', 'save']` y el paso ya no habla de Inventario.
- [x] Smoke: el desplegable «Cómo lo pego en Shopify» va dentro de la tarjeta (`li.ld-has-more`) de la casilla `liquid`.
- [x] El paso `manual` tiene ítems `['give', 'pdf', 'check']`, el prompt `manual` (con `ask` de dosis), 10 capítulos y el `warn` de reglas fijas; `galeria` ya no trae el manual.
- [x] El barrido de emojis de `smoke.test.js` sigue pasando (las ⭐ del prompt viven en `.ld-prompt > p`, zona permitida).
- [x] `node tests/core.test.js` y `smoke.test.js` pasan; consola limpia.

## Decisiones

- **Reseñas sube a paso 2 completo** en lugar de meter sus ítems dentro de «Generar la página» (pedido del usuario: un paso propio, justo después de «Antes de empezar»).
- **TrustWill sale del flujo**: las reseñas ya no se importan; se generan en Gemini y van dentro de la página por la skill.
- **Orden del paso 3**: primero crear el producto en Shopify con nombre provisional, después alimentar a Claude (pedido del usuario).
- **El prompt de fotos con IA se queda** como respaldo si no hay imágenes reales.
- **Se reutiliza `LANDING.ownReviews` (6)** para el mínimo de reseñas e imágenes: un solo número.
- **El paso abierto guardado (`active`, índice) no se migra**: tras el cambio puede abrir otro paso una vez; es inofensivo y evita guardar por clave.
- **`/nova-producto-full` reemplaza a `/mi-pagina-vidanova`** en el paso 3 (pedido del usuario): salen los prompts de alimentar, título y mensaje, y los ítems de HTML en Descripción; la página va en un bloque de Liquid personalizado.
- **Los 8 pasos para pegar el .txt van en un desplegable** de la casilla `liquid` (`it.more`, el que ya usa Meta Ads), no como 8 casillas (pedido del usuario).
- **«Generar manual» es un paso propio antes de «Generar la página»** (pedido del usuario), y el prompt del manual se mueve de Recursos a ese paso (no se duplica).
- **El prompt de la skill lleva las reseñas de Gemini**: el paso 2 dice que la skill las necesita.
- **Se conserva la herramienta «Arma el título»** (`tool: 'title'`): el subtítulo lo usan las ofertas de Releasit y Meta Ads; su etiqueta «(de las 5 opciones)» queda vieja, se ajusta en otra spec (la UI no se toca aquí).
- **El prompt de reseñas es para Gemini**, no para el chat de Claude de la página: así lo hace el usuario.

## Riesgos

- **Casillas marcadas desplazadas**: las casillas se guardan por clave (`resenas.fotos`, `skill.add`…), no por posición, así que mover pasos no las cruza. Solo `active` (índice) puede abrir un paso distinto la primera vez.
- **Emojis en el prompt**: las ⭐ podrían tropezar el barrido si el prompt se pintara fuera de `.ld-prompt > p`; el criterio lo vigila.

## Qué **no** entra en esta spec

- Los siguientes cambios a los pasos de Desarrollo que el usuario irá dictando (por ejemplo, ajustar el paso 4 «Recursos de la página» a la galería de 6 prompts de `/nova-producto-full`).
- Guardar las reseñas generadas o las imágenes en la app.
- Conectar con Gemini o descargar imágenes desde la app.
- Cambios en Meta Ads, TikTok Ads o en la UI de pasos (`ui/landing.js`), salvo el desplegable dentro de la tarjeta de su casilla.
