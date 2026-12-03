# SPEC 29 — Costeo en dos vías: «Mi precio» junto a «Véndelo a»

> **Estado:** Implementado
> **Depende de:** SPEC 00 (Costeo del entrenador, `trainer.js`), SPEC 01 (`core.search.priceFor`/`unitCost`, evento `costeo:precio`)
> **Fecha:** 2026-12-03
> **Objetivo:** Agregar en la tarjeta «¿A cuánto lo vendo?» del Costeo un campo «Mi precio» donde escribo el precio al que quiero vender y, con él, la barra «Margen que quiero» se acomoda al margen real que me deja, el «Véndelo a» sigue dando el precio sugerido y todos los resultados (CPA máximo, lo que me queda, zonas, dona, pasos, candidato y «Aplicar a toda la app») usan mi precio.

## Por qué existe esta spec

Hoy el Costeo va en una sola vía: muevo las barras (proveedor, flete, devoluciones, cancelaciones, CPA, margen) y la app me dice a cuánto venderlo (`priceFor`: costo total ÷ (1 − margen), redondeado a x4.900/x9.900). Muchas veces ya sé a cuánto quiero venderlo (el precio de la competencia, un precio redondo) y quiero ver qué margen me deja y si me da el CPA. El Laboratorio de NovaSociety lo resuelve con el modo «Ya tengo precio».

**Validado con el Lab** (`costear` con `guardar: false`, proveedor 17.000, flete 20.000, defectos 25 % / 25 % / CPA 15.000 / 13 %):

| Entrada | Lab: precio | Lab: neto por pedido | Lab: CPA máximo | App hoy |
| --- | --- | --- | --- | --- |
| Sin precio (margen 13 %) | 84.900 | 11.233 | 20.617 | `priceFor` = 84.900 |
| Precio 95.000 | 95.000 | 21.333 | 25.667 | `unitCost`: `utilidad` 21.333, `cpaMax` 25.667 |
| Precio 60.000 | 60.000 | −13.667 | 8.167 | `unitCost`: `utilidad` −13.667, `cpaMax` 8.167 |

El cálculo del Lab con precio dado es exactamente `core.search.unitCost` (que ya existe). No hacen falta fórmulas nuevas: falta la entrada y el cableado en `trainer.js`. Margen real con 95.000 = 21.333 ÷ 95.000 = 22,5 %.

## Alcance

**Dentro:**

- **Campo «Mi precio»** (`#c-mi-precio`, `type="text" inputmode="numeric"`, prefijo `$`, vacío por defecto, placeholder «Escríbelo») en la parte superior derecha de `.cres-main` («Véndelo a»), con su etiqueta «Mi precio». `.cres-main` pasa a dos columnas: izquierda lo de hoy (Véndelo a, sugerido, botón), derecha el bloque `.cres-own`. Bajo 520 px el bloque baja debajo del sugerido.
- **Línea bajo el campo** (`#c-mi-precio-s`): con precio, «margen real 22 % · me quedan $21.333 por pedido entregado»; con pérdida, «margen real −23 % · pierdo $13.667 por pedido entregado». Color por `core.search.marginLevel` (rojo < 10 %, amarillo 10–15 %, verde ≥ 15 %; cortes de `MARGIN`). Sin precio, vacía.
- **Formato:** como los demás campos del Costeo: `cnum` al leer y `fmt` al salir (`change`) → «95.000». Vacío, 0 o no numérico = sin precio.
- **Dos vías con la barra de margen:**
  - Al escribir mi precio (o al mover cualquier otra barra con mi precio escrito), `#c-margen-q` y su barra se ponen en el margen real redondeado a entero (22). Con margen real negativo la barra queda en 0 (no baja). Si pasa del máximo de la barra (50), la barra se estira como ya hace `csSync`.
  - Al mover la barra «Margen que quiero» o escribir en su número, `#c-mi-precio` se vacía y todo vuelve a salir del sugerido (hoy).
- **Qué usa cada resultado con mi precio escrito:**
  - «Véndelo a» (`#c-r1`) sigue siendo el **sugerido** = `priceFor` con el margen de la barra (con 22 % → 94.900). Su subtítulo dice «sugerido para ganar el 22 % · los números usan mi precio».
  - CPA máximo (`#c-r2`), «Me queda por pedido» (`#c-r3`), KPI (`#c-kpis`), barra de zonas (`#c-zone`), mensaje (`#c-msg`), dona (`costPie`) y «¿Cómo se calcula?» (`costSteps`) usan **mi precio**.
  - Sin precio escrito, todo como hoy.
- **Llevarlo a otros lados (sin guardar):**
  - «Poner este precio en mi candidato» (`#c-to-cand`) manda mi precio si está escrito; si no, el sugerido. Con mi precio el botón dice «Poner mi precio en mi candidato».
  - «Aplicar a toda la app» (`#c-apply`) aplica el tope, la escala y el apaga que salen de mi precio si está escrito (ya pasa solo, porque `lastCost` sale del precio en uso).
- **«Restablecer valores»** (`#c-reset`) también vacía mi precio; el botón se habilita si mi precio no está vacío.
- **Pruebas** en `core.test.js` (los números del Lab con `unitCost`/`priceFor`) y `smoke.test.js` (campo, barra, botones).

**Fuera** (ver «Qué no entra»): el modo «Quiero que me queden…», guardar el Costeo en `localStorage`, traer el precio de venta de Mi candidato al Costeo, veredicto tipo Lab («Este se vende y deja»).

## Modelo de datos

Sin estructuras nuevas ni persistencia.

- **Núcleo:** nada nuevo en `core.search`. Se reutilizan `unitCost({ price, sellPrice, flete, cpa, devRate, cancelRate })` (`utilidad`, `margen`, `cpaMax`), `priceFor(p, margin)` y `marginLevel(m)`.
- **`trainer.js`** (estado local del módulo, como hoy `lastPrice`/`lastCost`):
  - `ownPrice()` → número > 0 leído de `#c-mi-precio` con `cnum`, o `null`.
  - En `costeo()`: `sug = priceFor(..., mar)`; `P = ownPrice() ?? sug`. Si hay precio propio: `u = unitCost(...)` con `sellPrice: P`, margen real `m = u.margen × 100`; se escribe `round(max(0, m))` en `#c-margen-q` (con `csSync`) **antes** de calcular `sug`, para que el sugerido use el margen acomodado. Un marcador evita que ese `input` programático vacíe mi precio (solo la acción del usuario en la barra o el número del margen lo vacía).
  - `lastPrice` = `P` (precio en uso) → lo que manda `costeo:precio`.
  - `costSide(o)` recibe además `sug` y `own` (`true`/`false`) para el subtítulo y el texto del botón.
- **IDs nuevos:** `#c-mi-precio`, `#c-mi-precio-s`. Clase nueva `.cres-own` en `css/modules/trainer.css` (solo tokens).

## Plan de implementación

1. **Pruebas del núcleo con los números del Lab** (`tests/core.test.js`, bloque «Costeo: mi precio»): con proveedor 17.000 y flete 20.000 y defectos, `priceFor` = 84.900; `unitCost` con 95.000 → `utilidad` 21.333 y `cpaMax` 25.667 (redondeados); con 60.000 → −13.667 y 8.167; `margen` de 95.000 ≈ 0,2246. Pasan sin tocar `core`.
2. **Marcado y estilo:** `#c-mi-precio` + etiqueta + `#c-mi-precio-s` dentro de `.cres-main` (`index.html`); `.cres-main` en dos columnas y `.cres-own` en `trainer.css` (campo grande monoespaciado con borde de acento, estilo coherente con `.cres-c .v`); apilado bajo 520 px. La app sigue igual (campo vacío = hoy).
3. **Cálculo con mi precio** en `trainer.js`: `ownPrice`, `P` en uso, resultados, línea `#c-mi-precio-s` con `marginLevel`, subtítulo del sugerido y texto del botón; formato al salir.
4. **Barra que sigue mi precio:** acomodar `#c-margen-q` al margen real (piso 0); vaciar mi precio al mover/escribir el margen (no en el ajuste programático); las demás barras recalculan conservando mi precio.
5. **Botones:** `#c-to-cand` manda el precio en uso; `#c-reset` vacía mi precio y lo considera para habilitarse; `#c-apply` sin cambios de código (verificar).
6. **Pruebas de UI** en `smoke.test.js` (ver criterios), barrido de emojis y consola limpia; `node --check` del archivo.
7. **Documentación:** `CLAUDE.md` (Entrenador / Costeo) y `README.md`.

## Criterios de aceptación

- [x] `node tests/core.test.js` pasa con el bloque «Costeo: mi precio» (84.900; 21.333 / 25.667; −13.667 / 8.167).
- [x] Con los valores por defecto y proveedor 17.000, flete 20.000, el campo «Mi precio» está vacío y la pantalla muestra lo mismo que hoy (Véndelo a $84.900).
- [x] Al escribir 95000 en `#c-mi-precio`: `#c-margen-q` vale 22, `#c-r2` dice $25.667, `#c-r3` dice $21.333 y `#c-mi-precio-s` queda vacía (a pedido del usuario: con ganancia la línea verde era redundante con «Me queda por pedido»; solo se muestra en rojo si pierdo).
- [x] Con 95.000, `#c-r1` muestra el sugerido $94.900 y su subtítulo dice «sugerido para ganar el 22 % · los números usan mi precio».
- [x] Al salir del campo, su valor queda «95.000».
- [x] Con 60000: `#c-margen-q` vale 0, `#c-r3` sale en rojo con −$13.667, `#c-mi-precio-s` dice «margen real −23 % · pierdo $13.667 por pedido entregado» en rojo y el CPA máximo es $8.167.
- [x] Con mi precio escrito, mover la barra de flete recalcula margen, CPA máximo y neto sin vaciar mi precio.
- [x] Mover la barra «Margen que quiero» (o escribir en su número) vacía `#c-mi-precio` y el Véndelo a vuelve a mandar.
- [x] «Poner mi precio en mi candidato» con 95.000 dispara `costeo:precio` con `price: 95000`; con el campo vacío manda el sugerido y el botón dice «Poner este precio en mi candidato».
- [x] «Aplicar a toda la app» con 95.000 deja como producto activo tope 25.667, escala 20.533 y apaga 34.222 (los del Lab).
- [x] «Restablecer valores» vacía mi precio; con solo mi precio escrito (resto en defectos) el botón está habilitado.
- [x] La dona y «¿Cómo se calcula?» muestran 95.000 como precio de venta.
- [x] Nada nuevo en `localStorage` (al recargar el campo está vacío).
- [x] `smoke.test.js` pasa, sin emojis visibles nuevos y consola limpia; `tests/fixtures/claves-pyl.json` sin cambios.
- [x] (Navegador) El campo queda arriba a la derecha de «Véndelo a», se lee en los 7 temas y bajo 520 px baja debajo del sugerido sin montarse.

## Decisiones

**Ajustes durante la implementación (pedidos del usuario):**

- **Sí:** la línea `#c-mi-precio-s` solo aparece si pierdo (rojo); con ganancia queda vacía por redundante con «Me queda por pedido». El subtítulo de «Véndelo a» solo existe con precio propio.
- **Sí (ampliación de alcance, decidida por el usuario):** valor sugerido de NovaSociety tenue bajo la etiqueta de devoluciones, cancelaciones, CPA y margen (`.cs-sug`), y el párrafo largo pasa a un componente `<details id="c-info">` contraído. «Restablecer valores» con ícono `refresh` y estilo propio. `money()` muestra negativos como «−$13.667».
- **Pendiente de revisar después:** con precio propio la barra de margen sigue al precio (decisión original); una alternativa es dejarla como meta fija y que «Véndelo a» diga a cuánto vender para cumplirla.

- **Sí:** el cálculo con precio dado es `unitCost` (validado con el Lab: mismos neto y CPA máximo). **No:** fórmula nueva en `core`.
- **Sí:** la barra «Margen que quiero» sigue a mi precio (margen real redondeado) y el «Véndelo a» sigue mostrando el sugerido con ese margen. Decisión del usuario. **No:** dejar la barra y el sugerido independientes, ni que mi precio reemplace el número del «Véndelo a».
- **Sí:** con mi precio escrito, todos los resultados, la dona, los pasos, el candidato y «Aplicar a toda la app» usan mi precio. Decisión del usuario.
- **Sí:** mover la barra de margen vacía mi precio (la barra vuelve a mandar); las demás barras no lo vacían.
- **Sí:** margen negativo → barra en 0 y aviso en rojo. **No:** dejar la barra donde estaba.
- **Sí:** el sugerido con mi precio puede diferir un poco de mi precio (95.000 vs 94.900) por el redondeo a x4.900/x9.900 y el margen entero; es esperado y el subtítulo lo aclara.
- **Sí:** debajo del campo, margen real y lo que me queda, con color de `MARGIN`. **No:** veredicto tipo Lab («Este se vende y deja»): el MCP no da sus umbrales y no se inventan.
- **Sí:** sin persistencia: el precio final se lleva con «Poner … en mi candidato» y «Aplicar a toda la app». El usuario lo pidió así al aclarar «recordarlo». **No:** clave nueva `pyl-costeo`.
- **Sí:** «Restablecer valores» vacía mi precio.
- **No:** el modo del Lab «Quiero que me queden…» (monto fijo por pedido): el usuario pidió solo «Ya tengo precio».
- **Sí:** sin selector de modos como el Lab; el campo vive junto al «Véndelo a», donde el usuario lo pidió.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Bucle: escribir el margen programáticamente dispara `input` y vacía mi precio | Marcador de ajuste programático; solo los eventos del usuario en la barra o el número del margen vacían el campo. Prueba en `smoke.test.js`. |
| `trainer.js` es copia del prototipo (Fase 1, sin capas) y crece | El cambio se queda en `costeo()`/`costSide()`; sin lógica de negocio nueva fuera de `core.search`. |
| El «Costear» de Mi candidato y el espejo `mirror` escriben proveedor/nombre y disparan `input` | No tocan `#c-margen-q` ni `#c-mi-precio`: mi precio se conserva y el margen se re-acomoda. |
| Confusión entre los dos números grandes (sugerido y mi precio) | Etiquetas «Véndelo a» / «Mi precio» y subtítulo «los números usan mi precio». |

## Qué **no** entra en esta spec

- Modo «Quiero que me queden…» (ganancia fija por pedido → precio).
- Guardar el Costeo (ningún campo) en `localStorage`.
- Llenar «Mi precio» desde el Precio de venta de Mi candidato al tocar «Costear».
- Veredicto con umbrales del Lab y otras monedas (el Costeo sigue en COP).
- Fase 2 del entrenador (separar el Costeo en `core`/`ui`).
