# Prompt para el chat de la tienda (PICO)

Copia y pega esto en el chat de la tienda:

---

En el inventario ya se pueden guardar **fotos extra** de un mismo producto.

## Contrato Firestore (`productos/{id}`)

- `imageUrl` (string, opcional): portada / foto principal (igual que antes).
- `imageUrls` (array de strings, opcional): fotos extra.  
  - Sin duplicar la portada.  
  - Si está vacío o no existe → **no** hay galería extra.  
  - Máximo 8 extras.

## Qué hacer en la tienda

1. Al cargar productos (`js/products.js`), lee `imageUrls` y guárdalo en el modelo en memoria (p.ej. `p.imgs`).
2. En el modal de detalle del producto (`openProductDetail` / `_fillProductDetailModal` en `js/catalog.js`):
   - La imagen grande sigue siendo la portada (o la del color seleccionado si aplica).
   - **Solo si hay fotos extra**, muestra una galería/miniaturas debajo (portada + extras, sin duplicados).
   - Al tocar una miniatura, cambia la imagen grande.
   - Si no hay `imageUrls`, el modal se ve exactamente como ahora (una sola foto).
3. El catálogo (tarjetas) sigue usando solo la portada (`imageUrl` / color). No hace falta grid de varias fotos ahí.
4. Incluye `imageUrls` en la firma de caché/sync para que los cambios se refresquen.

## Notas

- No rompas productos viejos sin `imageUrls`.
- Mantén el estilo actual del modal (`.pd-img`); las thumbs pueden ser una fila compacta debajo.
- Con `groupColors`, la foto del color gana como principal; las extras del producto igual pueden mostrarse en la galería.

---
