# Integración de Raccky en Jhon’s Grill

Estas instrucciones aplican a la web cliente de `front-app`. Jhon’s Grill es el primer restaurante de prueba de Raccky. El dashboard Next.js administra categorías, disponibilidad, precios e imágenes. FastAPI valida las compras, calcula los importes, crea pedidos y habla con Stripe Connect. La web cliente muestra el menú, mantiene el carrito y guía al comprador hasta el pago y la recogida.

## Acuerdos de trabajo

- Este proyecto también es de aprendizaje. Edita código de la aplicación cuando el usuario lo pida explícitamente. Guía el trabajo con una acción concreta por paso, preferentemente en un archivo. Cita ruta, función y línea, explica el porqué y da una comprobación visible. Pregunta antes de tomar una decisión de producto o arquitectura que siga abierta.
- Reutiliza las capas existentes del proyecto y el flujo más parecido. En Jhon’s Grill, empieza por `front-app/src/app/menu/page.jsx`, `front-app/src/config/menu.js`, `front-app/src/contexts/cart` y `front-app/src/app/checkout/cart/page.jsx`. El menú y el carrito actuales consumen datos del manifiesto. El primer corte sustituye la fuente del menú y conserva el flujo de navegación y carrito.
- En FastAPI, consulta `/docs` o `/openapi.json` en la instancia de desarrollo y contrasta con `app/api/v1/restaurant/router.py`, `app/api/v1/orders/router.py` y sus esquemas en el repositorio `GuillerFuentec/Raccky`. Las rutas siguientes incluyen el prefijo `/api/v1`.

El carrito actual usa `price.single` y `price.platter` en dólares. Raccky devuelve un `price_cents` por producto. El primer corte usa un producto de prueba de precio único, conserva su ID de Raccky y adapta el precio para el carrito existente. Acuerda cómo representar tamaños antes de vender variantes desde el checkout. El cargador actual guarda el manifiesto local hasta 24 horas. El menú de prueba debe leer la fuente de Raccky para que un cambio de precio o imagen pueda verificarse al recargar. Referencias en `front-app/src/config/menu.js` y `front-app/src/contexts/cart/cartContext.js`.

## API disponible

- `GET /api/v1/restaurants/{restaurant_id}/categories` lista las categorías del restaurante activo. Usa `id`, `name` y `sort_order`.
- `GET /api/v1/restaurants/{restaurant_id}/products` lista sus productos disponibles. Usa `id`, `category_id`, `name`, `image`, `price_cents` y `sort_order`. `image` es la URL del activo y `price_cents` es un entero en centavos. Agrupa por `category_id`. Con `page` y `per_page` recibes `items` y `total_pages`. Sin parámetros de paginación, la respuesta pública es un array. El catálogo administrativo usa otra ruta y requiere permisos.
- Para el primer restaurante, configura el ID de Jhon’s Grill del lado del servidor de la tienda. La propuesta usa Next.js como intermediario para consumir los GET públicos con la URL de FastAPI configurada en el servidor. Las rutas públicas de catálogo funcionan con restaurantes activos y sin sesión administrativa.
- `POST /api/v1/restaurants/{restaurant_id}/orders/checkout` recibe `items` con `product_id` y `quantity`, más `customer_name` y `customer_email` para invitados. `customer_phone` es opcional. Agrupa unidades del mismo producto en una sola línea. FastAPI valida restaurante, cuenta habilitada para cobrar, pertenencia y disponibilidad de productos. Calcula precios vigentes, impuesto y comisión en el servidor.
- El checkout devuelve `order_id`, `order_number`, `status`, `payment_status`, `currency` y `payment_intent_client_secret`. Usa `subtotal_cents`, `tax_cents` y `platform_fee_cents` para el desglose y `amount_due_cents` para el importe final a pagar. `total_cents` corresponde a subtotal más impuesto. El precio que se muestra en el carrito es una estimación hasta obtener estos importes.
- `GET /api/v1/restaurants/{restaurant_id}/orders` y `PATCH /api/v1/restaurants/{restaurant_id}/orders/{order_id}/status` son para la operación del restaurante. La tienda necesitará una consulta de estado específica para compradores, protegida por una credencial ligada a ese pedido. Extiende esa protección al reintento y la cancelación de invitados antes de ofrecerlos en la tienda.

## Flujo de pago acordado

La aceptación y el rechazo se deciden automáticamente. El flujo actual del backend crea un PaymentIntent con captura manual y usa el `PATCH` del restaurante para pedir el cobro. Ese comportamiento precede a la decisión de automatizar. El catálogo y el carrito se pueden integrar con la API disponible. Para cerrar el recorrido de compra hay que adaptar y probar la confirmación automática en FastAPI.

1. El comprador elige productos y cantidades y revisa el total que devuelve FastAPI. Los datos de tarjeta se introducen en el componente de Stripe con la configuración pública y el secreto de cliente de ese intento. La clave secreta de Stripe vive en FastAPI.
2. La propuesta es que Stripe capture automáticamente con la política de riesgo elegida. Aplica Stripe Radar y autenticación adicional cuando corresponda. Define antes de habilitar cobros cómo resolver un pago bloqueado, pendiente de autenticación o pendiente de revisión. Raccky verifica el estado final, el importe, la moneda y la referencia al pedido mediante el webhook firmado y, cuando corresponda, conciliación con Stripe.
3. La pantalla de compra muestra procesamiento mientras FastAPI verifica el resultado. Raccky registra el pedido como confirmado al verificar el cobro completo y resolver la política de riesgo. Un timeout conserva el pedido pendiente para conciliación. Los reintentos deben reutilizar el intento de compra y los eventos duplicados deben producir una sola orden operativa.
4. Para pickup, la entrega del pedido confirmado incluye el número, el nombre y teléfono del cliente y los productos. El dueño elige cómo contactarlo por WhatsApp, SMS o llamada y le avisa cuando la orden esté lista. El aviso de pedido pagado al restaurante debe tener dos vías. El usuario podrá compartirlo desde su dashboard y Raccky podrá notificar directamente al contacto del restaurante. Al principio, el usuario llevará principalmente la coordinación y el dueño podrá asumirla. Acuerden quién contacta al comprador en cada pedido. El estado de pago lo determina Raccky y la coordinación de la recogida ocurre en la conversación.
5. Para la bandeja interna, WebSockets pueden avisar de cambios confirmados después de guardar el estado. El canal requiere autorización por restaurante. Al reconectar, la bandeja consulta FastAPI para recuperar el estado actual.

Fuentes de Stripe para el diseño y las pruebas. [Ciclo de PaymentIntents](https://docs.stripe.com/payments/paymentintents/lifecycle) · [Reglas de Radar](https://docs.stripe.com/radar/rules) · [Disputas](https://docs.stripe.com/disputes/how-disputes-work)

Una captura detectada tarde requiere una salida explícita. Si el pedido todavía se puede atender, confirma según la política. Si quedó cerrado o fuera de la ventana operativa, concilia el cobro y aplica la devolución acordada. Define y prueba esta salida antes de cobrar en producción.

## Primer corte verificable

1. Menú de Jhon’s Grill desde Raccky. Un cambio de precio o imagen en Restaurant Manager aparece en la tienda. El cliente agrega el producto al carrito con su ID real.
2. Carrito y formulario de recogida. El cliente revisa cantidad, nombre, teléfono de contacto y total validado por el servidor. El formulario recoge el teléfono para que el restaurante pueda coordinar la recogida. El contrato actual de checkout lo admite como campo opcional.
3. Checkout en Stripe Test Mode y confirmación automática. Un pago de prueba confirmado crea un único pedido con los datos de contacto. Verifica que el aviso pueda compartirse desde el dashboard o enviarse automáticamente al contacto del restaurante. Un rechazo, una respuesta incierta o una revisión de riesgo mantiene el pedido fuera de la operación hasta que se resuelva.
4. Delivery queda para una etapa posterior, con dirección, cálculo de distancia y tarifa en el servidor antes de pagar, sin mapas en la interfaz. La coordinación se realiza por WhatsApp o mensajes.
