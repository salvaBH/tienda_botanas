# Tienda Mexicanitos (`portal_botanas`)

Portal de comercio electrónico de **Mexicanitos de Autor** (*Un tentempié con clase*), diseñado con estética gourmet (negro, dorado y crema) para consulta de catálogo, selección de presentaciones y registro de pedidos sin pasarela de pagos.

## Estructura del proyecto

- `src/` — Aplicación web en React + TypeScript + Tailwind CSS (Vite).
- `assets/` — Logotipo oficial (`Mexicanitos_logo.png`) y fotografías oficiales de productos (`assets/productos/`).
- `docs/gemini/` — Documentos maestros de requerimientos, lista oficial de precios e inventario.
- `docs/modelo_lista_precios.md` — Lineamientos del modelo oficial de lista de precios e impresión.
- `docs/guia_vps_hostinger_pocketbase.md` — Plan de configuración de VPS Hostinger KVM 1 (Ubuntu) + PocketBase.
- `docs/prototipo_previo/` — Referencia conceptual inicial.
- `TAREAS.md` — Tablero de seguimiento por fases.

## Flujo de ramas (Desarrollo y Producción)

- `dev` — Rama de trabajo y pruebas por sprint (Desarrollo).
- `main` — Rama estable lista para clientes (Producción), etiquetada por versión (`v1.0-fase1`, `v1.1-fase2`, etc.).

## Ejecución local

```bash
cd src
npm install
npm run dev
```

Abre `http://localhost:5173/` en tu navegador.
