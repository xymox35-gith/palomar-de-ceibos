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

## Provocar un guardado fallido (el formulario debe conservar lo escrito)
1. Abre la página, rellena el formulario (plan, nombre, email) sin enviarlo.
2. Abre la consola del navegador (F12 → Consola) y pega:
   `Storage.prototype.setItem = () => { throw new DOMException('lleno', 'QuotaExceededError'); }`
3. Pulsa «Enviar mis datos». Debe aparecer el mensaje «No pudimos guardar tus datos en este navegador…», los campos siguen con lo escrito y `palomar-verano:reservas` no cambia.
4. Para volver a la normalidad, recarga la página (F5). Alternativa: abre la página en una ventana privada con el almacenamiento bloqueado en los ajustes del navegador.

También falla (y debe conservar lo escrito) si el valor guardado no coincide al releerlo.

## Registros de prueba: preparar, reemplazar y reiniciar
- **Se preparan solos:** en la primera visita (clave inexistente) se cargan los 4 planes y 8 reservas de ejemplo (`semilla-1` … `semilla-8`, emails `@ejemplo.com`, 2 por plan, 3 socios). Están definidas en `RESERVAS_SEMILLA`, `src/lib/club.ts`.
- **Ver los registros:** F12 → Aplicación (Application) → Almacenamiento local → `palomar-verano:reservas`.
- **Reemplazarlos:** edita el valor de esa clave con un JSON válido (lista de objetos con `id, plan, planNombre, nombre, email, esSocio, precioInformado, estado, fecha`; `integrantes` solo en Pase familiar) y recarga. Para cambiar la semilla de origen, edita `RESERVAS_SEMILLA`; solo se aplica donde la clave no exista.
- **Reiniciar:** en la consola, `localStorage.removeItem('palomar-verano:reservas')` y recarga: vuelve la semilla de 8. Lo mismo con `palomar-verano:planes` para los planes. Para empezar sin reservas, guarda `localStorage.setItem('palomar-verano:reservas','[]')` (una lista vacía no se vuelve a sembrar).
- **Borrar todo:** `localStorage.clear()` y recarga.
- Los datos viven solo en cada navegador: borrar el almacenamiento del sitio también los reinicia.

## Probar la promo vencida
Pon una fecha pasada en `FECHA_LIMITE_PROMO`: desaparece el aviso y solo se ven precios de lista; las reservas ya guardadas conservan su precio.

## Desarrollo
`npm install` y `npm run dev`; abre http://localhost:3100.
Las fotos son de stock (Unsplash) y los datos del pie (dirección, teléfono, correo) son de ejemplo: cámbialos por los reales.
