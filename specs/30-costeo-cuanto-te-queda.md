# SPEC 30 — Costeo: simulador «Cuánto me queda» al día y al mes

> **Estado:** Aprobado
> **Depende de:** SPEC 00 (Costeo del entrenador, `trainer.js`), SPEC 01 (`core.search.unitCost`/`costParts`/`priceFor`), SPEC 29 («Mi precio»; el precio en uso), SPEC 11 (`cpaZones` del módulo Testeo para las zonas del CPA)
> **Fecha:** 2026-12-03
> **Objetivo:** Agregar al Costeo, bajo «Mis números», una tarjeta «Cuánto me queda» donde muevo las ventas al día (deslizador + número) y veo, con los números del costeo en vivo y una mezcla de ofertas de 1/2/3 unidades, cuánto me deja al mes, al día y por venta, más una tabla de qué pasa si el CPA se sube.

## Por qué existe esta spec

El Costeo responde «a cuánto lo vendo» y «cuánto me queda por pedido entregado», pero no «cuánto va a caer en mi bolsillo si vendo N pedidos al día». El Laboratorio de NovaSociety lo resuelve con el simulador «Cuánto te queda» (deslizador de ventas al día, tres tarjetas y tabla «Si el CPA se te sube»). Aquí se trae a Synkops, alimentado por las barras del Costeo y «Mi precio», sin red ni datos guardados.

**Validado con el Lab** (`costear` con `guardar: false`, proveedor 17.000, flete 20.000, defectos 25 % / 25 % / CPA 15.000 / 13 %): precio 84.900, neto por pedido entregado 11.233, efectividad 0,5, CPA máximo 20.617. Eso es `unitCost` (SPEC 29). **El MCP del Lab no expone cómo arma su «mezcla de ofertas»** (en las capturas, 27.233 por entrega no sale del costeo a una unidad), así que la mezcla de esta spec es propia y editable; no se afirma que reproduzca los 27.233 del Lab.

## Alcance

**Dentro:**

- **Tarjeta «Cuánto me queda»** (`#sm-root`, `<div class="card mt">`) a todo el ancho, justo después de la rejilla `.grid.g2` de «Mis números» / «¿A cuánto lo vendo?» y **antes** de la tarjeta de KPI y zonas. Rótulo a la derecha «al día y al mes».
- **Entrada:** `#sm-ventas` (número, «Ventas al día» = **pedidos que entran por día**) y deslizador `#sm-range` sincronizados (0 a 150, paso 1; valor inicial 20). Escribir fuera de rango recorta; vacío o texto = 0.
- **Mezcla de ofertas** (`.sm-mix`): tres campos `#sm-mix-1`, `#sm-mix-2`, `#sm-mix-3` = % de pedidos de 1, 2 y 3 unidades (por defecto 60 / 25 / 15). Los descuentos salen de `LANDING.offers` (0 %, 20 %, 30 %). Si no suman 100, aviso `#sm-mix-err` y el resto no calcula (tarjetas en «—»). Botón «Solo a una unidad» (`#sm-mix-one`) pone 100 / 0 / 0.
- **Tres tarjetas** (`.sm-card`): **Al mes** (grande, con conteo animado al cambiar), **Al día** y **Por venta**; negativos en rojo con «−$», positivos en el color de acento.
- **Frase explicativa** (`#sm-note`): «De N ventas al día llegan y pagan unas X (E %), y cada entrega deja $U con tu mezcla de ofertas. Por venta es lo que deja cada entrega × E %. Ya va descontado el producto, el flete (también el de lo que vuelve) y la publicidad a tu CPA de $C. Al mes son 30 días.»
- **Tabla «Si el CPA se te sube»** (`#sm-cpa`, `<table>`): columnas CPA · Por pedido · «N ventas al día, al mes». Filas ordenadas de menor a mayor CPA, sin repetidos: escala, hoy (marcada «hoy» y resaltada), tope (marcada «máx», el CPA máximo del precio en uso a una unidad) y apaga (`cpaZones`), más tres puntos fijos: hoy −40 %, +30 % y +60 % redondeados a 100. Punto de semáforo por fila: verde ≤ escala, amarillo ≤ tope, rojo sobre el tope (ícono `dot` de `PYL.ui.icons`, nunca dorado). Por pedido = utilidad por pedido **que entra** (entrega × efectividad) con ese CPA y la mezcla; al mes = por pedido × ventas al día × 30.
- **Qué números usa:** los del costeo en vivo: proveedor, flete, devoluciones, cancelaciones, CPA que espero pagar y el **precio en uso** (`P`, el de «Mi precio» o el sugerido, SPEC 29). Se repinta en cada `costeo()`; mover el deslizador solo repinta la tarjeta.
- **Pruebas** en `core.test.js` (cálculo y tabla) y `smoke.test.js` (marcado, sincronía, mezcla inválida, tabla).

**Fuera** (ver «Qué no entra»): persistir ventas o mezcla, datos reales de Meta o del P&L, dólares, proyección con escalado, gráficas.

## Modelo de datos

Sin persistencia. Sin claves nuevas en `localStorage` ni en `PYL.*` más allá de las funciones del núcleo.

**Núcleo** (`js/modules/search/core/search.js`, junto a `unitCost`; el Costeo ya vive ahí). Reutiliza `costParts` (`entDesp`, `entEfec`, `fleteC`, `cpaC`) y no repite fórmulas:

```js
// offers = [{ qty: 1, pct: 0 }, { qty: 2, pct: 20 }, { qty: 3, pct: 30 }]  (de LANDING.offers, lo pasa trainer.js)
// mix    = [60, 25, 15]   // % de pedidos por oferta, mismo orden que offers
simProfit({ price, sellPrice, flete, cpa, devRate, cancelRate, offers, mix })
// → { perDelivered, perOrder, entEfec, byOffer: [{ qty, sell, util, w }] }  o null si no hay datos o mix no suma 100
simMonth(sim, salesPerDay, days = 30)   // → { month, day, perSale, paying }
simCpaRows({ ...los mismos, salesPerDay })  // → [{ cpa, perOrder, month, tag: 'hoy'|'max'|null, light: 'g'|'y'|'r' }]
```

Fórmulas (todas por pedido **entregado** salvo donde se indica):

- Oferta de `qty` unidades: `sell = qty × P × (1 − pct/100)`; `util = sell − qty × proveedor − fleteC − cpaC` (el flete y el CPA se pagan una vez por pedido, no por unidad).
- `perDelivered = Σ (w/100) × util`.
- `perOrder = perDelivered × entEfec` (lo que deja un pedido que entra; ya incluye lo que se pierde en devoluciones y cancelaciones). **Por venta** = `perOrder`.
- `paying = salesPerDay × entEfec`; `day = salesPerDay × perOrder`; `month = day × days`.

Ejemplo (proveedor 17.000, flete 20.000, defectos, precio 84.900, 20 ventas/día):

| Mezcla | `perDelivered` | `perOrder` | Al día | Al mes |
| --- | --- | --- | --- | --- |
| 100 / 0 / 0 | 11.233 | 5.617 | 112.333 | 3.370.000 |
| 60 / 25 / 15 | 28.627 | 14.313 | 286.268 | 8.588.050 |

Ofertas con 60/25/15: 1 ud → 11.233; 2 uds (135.840) → 45.173; 3 uds (178.290) → 70.623.

**IDs nuevos:** `#sm-root`, `#sm-ventas`, `#sm-range`, `#sm-mix-1`/`-2`/`-3`, `#sm-mix-err`, `#sm-mix-one`, `#sm-month`, `#sm-day`, `#sm-sale`, `#sm-note`, `#sm-cpa`. Clases `.sm-*` en `css/modules/trainer.css` (solo tokens; `themes.css` sin reglas nuevas). La pinta `trainer.js` (el Costeo sigue siendo Fase 1, sin `ui`/`app`); la lógica de negocio vive solo en `core.search`.

## Plan de implementación

1. **Núcleo con pruebas** (`search.js`, `tests/core.test.js`, bloque «Costeo: cuánto me queda»): `simProfit`, `simMonth`, `simCpaRows`. Casos de la tabla anterior; mezcla que no suma 100 → `null`; sin proveedor ni precio → `null`; fila `hoy` igual al CPA de entrada; fila `max` = `cpaMax` a una unidad; filas ordenadas y sin repetidos; ventas 0 → todo 0. Pasan sin tocar la UI.
2. **Marcado y estilo** (`index.html`, `trainer.css`): tarjeta con deslizador, número, mezcla, tres tarjetas, frase y tabla vacía. Los íconos con `data-ic` (`hydrate`). La app sigue igual salvo la tarjeta nueva en «—».
3. **Cableado en `trainer.js`:** en `costeo()` llamar a `core.search.simProfit` con los valores y el precio en uso `P`, y `PYL.core.landing.LANDING.offers`; pintar tarjetas, frase y tabla. Sincronía deslizador ↔ número ↔ mezcla; mezcla inválida → aviso y «—».
4. **Animación:** conteo de «Al mes» (≈300 ms) al cambiar; quieta con `prefers-reduced-motion`; relieve y acabado de card como las demás tarjetas; semáforo de la tabla con tokens `--g/--y/--r`.
5. **Pruebas de UI** (`smoke.test.js`), barrido de emojis, consola limpia, `node --check`, y actualizar `tests/fixtures/claves-pyl.json` si se agregan claves a `PYL.*`.
6. **Documentación:** `CLAUDE.md` (Entrenador / Costeo, IDs `#sm-`/`.sm-`) y `README.md`.

## Criterios de aceptación

- [x] `node tests/core.test.js` pasa con el bloque «Costeo: cuánto me queda» (3.370.000 al mes con 100/0/0 y 20 ventas; 8.588.050 con 60/25/15).
- [x] La tarjeta «Cuánto me queda» aparece bajo «Mis números» y antes de la tarjeta de KPI, a todo el ancho.
- [x] Con los defectos (proveedor 17.000, flete 20.000) y mezcla 60/25/15 con 20 ventas: `#sm-month` dice $8.588.050, `#sm-day` $286.268 y `#sm-sale` $14.313.
- [x] Con «Solo a una unidad»: `#sm-month` dice $3.370.000, `#sm-day` $112.333 y `#sm-sale` $5.617.
- [x] Mover `#sm-range` cambia `#sm-ventas` y viceversa; un valor sobre 150 se recorta a 150; vacío vale 0.
- [x] Mezcla 50 / 30 / 30 (suma 110) muestra `#sm-mix-err` y las tres tarjetas dicen «—».
- [x] Con mi precio 60.000 (SPEC 29) las tarjetas salen en rojo con «−$».
- [x] Mover la barra de flete o de devoluciones repinta tarjetas, frase y tabla sin tocar `#sm-ventas`.
- [x] La tabla `#sm-cpa` tiene la fila «hoy» (CPA de entrada, resaltada) y la fila «máx» (= `#c-r2`), ordenadas de menor a mayor y sin repetidos; los puntos son verdes hasta la escala, amarillos hasta el tope y rojos sobre él.
- [x] La frase `#sm-note` nombra las ventas, el porcentaje que paga, lo que deja cada entrega y el CPA en uso.
- [x] Nada nuevo en `localStorage` (al recargar, 20 ventas y 60/25/15).
- [x] `smoke.test.js` pasa, sin emojis visibles nuevos y con la consola limpia.
- [x] (Navegador) Se lee en los 7 temas, el conteo anima y con `prefers-reduced-motion` no, y bajo 900 px las tres tarjetas se apilan sin desbordar.

## Decisiones

- **Sí:** los números salen del costeo en vivo (barras + «Mi precio»), no del producto aplicado ni de Meta. Decisión del usuario. **No:** leer `mwTotals`/P&L como valor inicial.
- **Sí:** «ventas al día» = pedidos que entran; el resultado multiplica por la efectividad (1 − devoluciones − cancelaciones), como el Lab. **No:** que el número ya sean entregas.
- **Sí:** mezcla de ofertas editable (60/25/15 por defecto) con los descuentos de `LANDING.offers`; proveedor × unidades y flete y CPA una vez por pedido. Decisión del usuario. **No:** copiar la mezcla del Lab: no la expone el MCP y sus 27.233 no se pueden reproducir; no se inventa que coincida.
- **Sí:** «Por venta» = utilidad por pedido que entra (con la mezcla); botón «Solo a una unidad» para ver el caso simple. El Lab muestra «Por venta» a una unidad y la frase con mezcla; aquí ambos usan la misma base para no confundir.
- **Sí:** cálculo en `core.search` (reutiliza `costParts`). **No:** fórmulas en `trainer.js`; **no** módulo nuevo, porque el Costeo sigue siendo Fase 1.
- **Sí:** zonas de la tabla con `cpaZones` (verde ≤ escala, amarillo ≤ tope, rojo sobre el tope), coherentes con Testeo. La fila «máx» es el tope a una unidad (`cpaMax`); con mezcla de ofertas un pedido aún puede dejar ganancia sobre ese CPA, y la frase lo aclara.
- **Sí:** 30 días al mes fijos, 150 ventas como máximo del deslizador, 20 de inicio. **No:** campo de días.
- **Sí:** sin persistencia, como el resto del Costeo. **No:** clave nueva `pyl-costeo`.
- **No:** dólares (el Lab muestra «US$ al mes»); el Costeo es solo COP.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Un precio con oferta 2 o 3 que deja menos que a una unidad (descuento muy fuerte con proveedor caro) | Se muestra tal cual en `byOffer`; la frase no lo oculta. Prueba con un caso así. |
| `trainer.js` es copia del prototipo y crece | Solo pinta; el cálculo está en `core.search` con pruebas. |
| `LANDING.offers` cambia (otro descuento) | El simulador lee el dato en cada cálculo; sin números copiados. |
| El usuario compara con el Lab y los montos con mezcla no coinciden | La spec y el pie de la tarjeta dicen que la mezcla es propia y editable. |
| `costeo()` se llama con cada tecla y el conteo animado se encadena | El conteo cancela el anterior con `requestAnimationFrame` y arranca del valor mostrado. |

## Qué **no** entra en esta spec

- Guardar ventas al día o la mezcla en `localStorage`.
- Traer ventas, CPA o gasto reales de Meta (Cortes de testeo) o del P&L.
- Valores en dólares.
- Proyección con escalado (+20 %, días 2+), gráficas o historial.
- Modo «Quiero que me queden…» (ganancia fija por pedido).
- Fase 2 del entrenador (separar el Costeo en `core`/`ui`/`app`).
