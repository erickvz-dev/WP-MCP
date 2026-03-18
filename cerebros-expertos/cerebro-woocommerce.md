# Cerebro WooCommerce

> Especificación técnica completa de WooCommerce para Antigravity. Cargarlo para cualquier tarea relacionada con la tienda en línea.

---

## Arquitectura de WooCommerce

```
WooCommerce extiende WordPress con:

Custom Post Types:
  product           → Productos
  shop_order        → Pedidos
  shop_coupon       → Cupones
  product_variation → Variaciones de producto

Taxonomías:
  product_cat       → Categorías de producto
  product_tag       → Tags de producto
  product_type      → Tipo: simple, variable, grouped, external

Base de datos (tablas propias):
  {prefix}_woocommerce_order_items
  {prefix}_woocommerce_order_itemmeta
  {prefix}_woocommerce_tax_rates
  {prefix}_woocommerce_shipping_zones
  {prefix}_woocommerce_shipping_zone_methods

Opciones (wp_options):
  woocommerce_*     → Todas las opciones de WC
```

---

## Ciclo de Vida de un Pedido

```
Carrito → Checkout → Pedido creado
                              │
                    ┌─────────┼─────────────┐
                    ▼         ▼             ▼
                pending   on-hold     failed
                    │         │
                    ▼         ▼
                processing  (pago manual confirmado)
                    │
                    ▼
                completed ──── cancelled ──── refunded
```

### Hooks principales del ciclo

```php
// Agregar al carrito
woocommerce_add_to_cart_validation    (filter) → validar antes
woocommerce_add_to_cart               (action) → después de agregar

// Checkout
woocommerce_checkout_process          (action) → validar formulario
woocommerce_checkout_update_order_meta (action) → guardar datos extra
woocommerce_new_order_item            (action) → al agregar item al pedido

// Pago
woocommerce_payment_complete          (action) → pago confirmado
woocommerce_order_status_completed    (action) → pedido completado
woocommerce_order_status_cancelled    (action) → pedido cancelado
woocommerce_order_status_refunded     (action) → pedido reembolsado
```

---

## Tipos de Producto

| Tipo | Descripción | Casos de uso |
|---|---|---|
| `simple` | Producto sin variaciones | Camiseta talla única, servicio |
| `variable` | Con variaciones (talla, color) | Ropa con tallas, productos con opciones |
| `grouped` | Conjunto de productos simples | Kit de productos relacionados |
| `external` | Enlaza a sitio externo | Afiliado, redirige a otra tienda |
| `subscription` | Recurrente (plugin de pago) | Membresías, suscripciones |

---

## Gestión de Precios

```php
// Estructura de precios en WooCommerce
_price          → Precio actual (calculado automáticamente)
_regular_price  → Precio normal
_sale_price     → Precio de oferta

// Precios por rol de usuario (requiere plugin o código)
add_filter('woocommerce_product_get_price', 'precio_por_rol', 10, 2);
function precio_por_rol($price, $product) {
    if (current_user_can('mayorista')) {
        return $price * 0.7;  // 30% descuento para mayoristas
    }
    return $price;
}

// Precios con impuesto
$product->get_price_including_tax()   // Precio con IVA
$product->get_price_excluding_tax()   // Precio sin IVA
wc_get_price_to_display($product)     // Precio según configuración de impuestos
```

---

## API de Pedidos (WC_Order)

```php
$order = wc_get_order($order_id);

// Datos del cliente
$order->get_billing_first_name()   // Nombre
$order->get_billing_last_name()    // Apellido
$order->get_billing_email()        // Email
$order->get_billing_phone()        // Teléfono
$order->get_billing_address_1()    // Dirección
$order->get_billing_city()         // Ciudad
$order->get_billing_state()        // Estado/Provincia
$order->get_billing_country()      // País (código: 'MX')

// Datos del pedido
$order->get_id()
$order->get_status()               // 'pending', 'processing', 'completed', etc.
$order->get_total()                // Total con impuestos
$order->get_subtotal()             // Subtotal
$order->get_total_tax()            // Impuestos
$order->get_shipping_total()       // Costo de envío
$order->get_discount_total()       // Descuentos aplicados
$order->get_date_created()         // WC_DateTime
$order->get_payment_method()       // 'stripe', 'paypal', etc.
$order->get_payment_method_title() // Nombre legible

// Items del pedido
foreach ($order->get_items() as $item_id => $item) {
    $product     = $item->get_product();
    $product_id  = $item->get_product_id();
    $variation_id = $item->get_variation_id();
    $quantity    = $item->get_quantity();
    $total       = $item->get_total();
    $subtotal    = $item->get_subtotal();
}

// Notas del pedido
$order->add_order_note('Mensaje para el cliente.', true);  // true = nota para cliente
$order->add_order_note('Nota interna.');                   // false = nota interna
```

---

## Configuración de Impuestos

```php
// Configurar impuesto programáticamente
WC_Tax::create_tax_class('Tasa IVA México');

// Agregar tabla de impuesto
$wpdb->insert($wpdb->prefix . 'woocommerce_tax_rates', [
    'tax_rate_country'  => 'MX',
    'tax_rate'          => '16.0000',
    'tax_rate_name'     => 'IVA',
    'tax_rate_priority' => 1,
    'tax_rate_compound' => 0,
    'tax_rate_shipping' => 1,
    'tax_rate_order'    => 0,
    'tax_rate_class'    => '',   // '' = tasa estándar
]);
```

---

## REST API de WooCommerce — Referencia

```
Base: /wp-json/wc/v3/

Productos:
  GET    /products                    → Lista
  POST   /products                    → Crear
  GET    /products/{id}               → Leer
  PUT    /products/{id}               → Actualizar
  DELETE /products/{id}               → Eliminar
  GET    /products/{id}/variations    → Variaciones

Pedidos:
  GET    /orders                      → Lista
  GET    /orders/{id}                 → Leer
  PUT    /orders/{id}                 → Actualizar estado
  POST   /orders/{id}/notes           → Agregar nota

Categorías:
  GET    /products/categories
  POST   /products/categories

Clientes:
  GET    /customers
  POST   /customers
  GET    /customers/{id}/orders       → Pedidos del cliente

Cupones:
  GET    /coupons
  POST   /coupons
  PUT    /coupons/{id}

Reportes:
  GET    /reports/sales               → Ventas por período
  GET    /reports/top_sellers         → Productos más vendidos
```

---

## Puntos de Extensión de Templates

```
Templates que se pueden override en child theme (carpeta woocommerce/):

woocommerce/
├── single-product.php               → Página de producto
├── archive-product.php              → Catálogo / tienda
├── cart/
│   ├── cart.php                     → Página del carrito
│   └── cart-item-data.php           → Item del carrito
├── checkout/
│   ├── form-checkout.php             → Formulario de checkout
│   ├── form-billing.php              → Campos de facturación
│   └── thankyou.php                 → Página de gracias
├── emails/
│   ├── customer-completed-order.php  → Email al completar pedido
│   └── admin-new-order.php          → Email admin pedido nuevo
└── myaccount/
    ├── my-orders.php                → Página mis pedidos
    └── view-order.php               → Detalle de pedido
```

---

## Acciones MCP Directas

| Tarea | MCP Tool | Comentario |
|---|---|---|
| Buscar productos | `wp_search_site(term="...", type="posts")` | WC products son post type |
| Listar todos los posts de producto | `wp_list_posts(status="publish")` | Incluye todos los post types |
| Actualizar descripción de producto | `wp_update_post(id, content)` | Solo el contenido |
| Subir imagen de producto | `wp_upload_media(file_path, alt_text)` | |
| Asignar imagen destacada | `wp_update_post(id, featured_media=ID)` | |
| Analizar SEO de producto | `wp_seo_analyze_content(postId, focusKeywords)` | |
| Ver categorías WC | `wp_list_categories()` | Incluye product_cat |
