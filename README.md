# Club Social Palomar · Verano 2026-27

Landing de una sola página para promocionar la temporada de verano (15 dic 2026 – 15 mar 2027) con precios anticipados hasta una fecha límite. Sin pagos ni cuentas; todo se guarda en el navegador (localStorage).

## Qué hace
- Hero con contador de días hasta la fecha límite (solo si la promo está vigente).
- 4 planes con precio de lista tachado y precio anticipado (si la promo está vigente; si no, solo lista).
- Formulario de reserva: plan, integrantes (2–6, solo Pase familiar), nombre, email, "Soy socio/a". Resumen de precio en vivo y mensaje de éxito tras guardar.

## Cambiar la fecha límite
Edita `FECHA_LIMITE_PROMO` (formato `AAAA-MM-DD`, último día con precio anticipado) en `src/lib/club.ts`.

## Datos (localStorage)
- `palomar-verano:planes`: semilla de 4 planes; se carga solo si la clave no existe (una lista vacía no es primera visita). Para volver a la semilla, borra esa clave.
- `palomar-verano:reservas`: reservas con `precioInformado` congelado, estado "Pendiente de contacto" y fecha.

## Reglas
- Pase familiar: precio por grupo, nunca se multiplica por integrantes.
- Email: se recorta y se compara en minúsculas; no se admite el mismo email dos veces en el mismo plan.
- Los cupos se muestran, no se descuentan.
- Si localStorage falla, se conserva lo escrito y no se altera ningún dato.

## Probar la promo vencida
Pon una fecha pasada en `FECHA_LIMITE_PROMO`: desaparece el aviso y solo se ven precios de lista; las reservas ya guardadas conservan su precio.

## Desarrollo
`npm install` y `npm run dev`; abre http://localhost:3100.
Las fotos son de stock (Unsplash) y los datos del pie (dirección, teléfono, correo) son de ejemplo: cámbialos por los reales.
