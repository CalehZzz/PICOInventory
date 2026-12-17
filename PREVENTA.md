# Pedidos preventa

Sección nueva en el inventario (`Preventa → Pedidos preventa`). No toca la tienda ni Puesto.

## Stats

- Cada **abono del cliente** se registra al momento como venta del mes (`ventas` + `estadisticas/Central.ventas` y `numero de ventas`).
- Cada **pago PICO a la tarjeta** se registra al momento como gasto (`gastos` + `estadisticas/Central.costos`).
- **Completar** solo marca el pedido; no vuelve a sumar stats. Requiere cliente 100% y PICO 100%.

## Firestore (compartido con picosv.com)

Publicar esta regla en el proyecto Firebase compartido:

```
match /pedidos-preventa/{id} {
  allow read, write: if isAdmin();
}
```

Sin esa regla, la pestaña fallará al cargar/guardar. Las colecciones `ventas` y `gastos` ya son admin-only.
