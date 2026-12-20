# Modelo Oficial de Lista de Precios / Menú — Mexicanitos de Autor

**Referencia visual oficial:** `docs/gemini/Lista_Precios_100gr.jpeg`  
**Fuente de precios vigente:** `docs/gemini/Mexicanitos_Lista_de_precios_15_nov.pdf`

---

## 1. Estructura visual del modelo oficial
Este documento registra los lineamientos del póster `Lista_Precios_100gr.jpeg` para mantener consistencia en todas las listas futuras, menús imprimibles y lanzamientos de nuevos productos:

- **Marco y fondo:** Fondo crema cálido (`#F5EFE3`) enmarcado con línea fina dorada (`#C6A66B`).
- **Encabezado de marca:**
  - Logotipo oficial `Mexicanitos_logo.png` centrado en la parte superior.
  - Subtítulo con líneas laterales doradas: **`BOTANAS SELECTAS • SABORES DE AUTOR`**.
  - Titular en serif cursiva (*Playfair Display Italic*): **`¡Encuéntranos aquí!`** (o título configurable por campaña/presentación, ej. *"Lista de precios · 100 g"*).
- **Bloques por categoría:**
  - Cada bloque se separa con una línea dorada horizontal delgada.
  - Columna izquierda: tarjeta oscura (`#101010`) con fotografía de producto representativo a la izquierda y nombre de la categoría en mayúsculas serif blanca/crema a la derecha.
  - Columna derecha: línea vertical dorada y listado limpio en tipografía sans (*Montserrat*) con los productos de esa categoría (y opcionalmente su precio de la presentación elegida).
- **Orden y agrupación visual de categorías base:**
  1. `NUECES Y SEMILLAS`
  2. `DESHIDRATADOS`
  3. `DESHIDRATADOS ENCHILADOS`
  4. `GOMITAS` (agrupa Gomitas y Gomitas Enchiladas en la vista de menú)
  5. `ENCHOCOLATADOS`
  *(Espacio extensible para futuras colecciones como `PALOMITAS`, `ESPECIALIDADES DE TEMPORADA` y `REGALOS` conforme se definan precios oficiales).*
- **Cierre inferior:** Franja inferior negra con doble trazo curvo dorado y la frase oficial en serif cursiva blanca:
  > *Date un antojo, pregunta por tu favorito.*

---

## 2. Uso en Tienda Mexicanitos
1. **Vista interactiva e imprimible `/lista-precios`:** implementada directamente en la tienda web, alimentada automáticamente desde el catálogo real (`catalog.ts` en Fase 1 y PocketBase en Fase 2/3).
2. **Selector de presentación:** permite cambiar la columna de precios entre `100 g`, `Frasco 6.7 oz`, `350 g`, `500 g`, `1 kg` o mostrar el menú limpio sin precios (exacto al cartel de punto de venta `¡Encuéntranos aquí!`), listo para imprimir o guardar como PDF.
3. **Nuevos productos:** cualquier producto nuevo agregado al catálogo se reflejará automáticamente en su bloque de categoría respetando este diseño.
