---
name: woocommerce-dev
description: WooCommerce — desarrollo de tiendas, hooks de producto/carrito/checkout, REST API, zonas de envío, medios de pago, personalización de templates. Use when trabajando con productos, pedidos, clientes, cupones, zonas de envío, o cualquier funcionalidad de tienda en línea.
---

# WooCommerce Dev

Guía técnica para desarrollar y configurar tiendas WooCommerce profesionales, desde hooks de customización hasta acciones MCP directas.

---

## Quick Start

```
[ ] ¿WooCommerce está activo? → wp_search_site(term="WooCommerce")
[ ] ¿Qué necesitas modificar?
    → Producto/Precio/Inventario → CPT 'product' + meta de WC
    → Carrito/Checkout → hooks woocommerce_*
    → Pedidos → WC_Order API
    → Zonas de envío → WooCommerce Settings API
    → Pagos → WooCommerce Payment Gateways
```

---

## Hooks Esenciales de WooCommerce

### Ciclo de Vida del Pedido

```
pending → processing → on-hold → completed
                    ↘ cancelled → refunded
```

```php
// Al cambiar el estado del pedido
add_action('woocommerce_order_status_completed', 'al_completar_pedido');
function al_completar_pedido($order_id) {
    $order = wc_get_order($order_id);
    $email  = $order->get_billing_email();
    $total  = $order->get_total();
    // Enviar confirmación, actualizar CRM, etc.
}

// Al crear un nuevo pedido
add_action('woocommerce_new_order', 'nuevo_pedido_callback', 10, 2);

// Al pagar exitosamente
add_action('woocommerce_payment_complete', 'pago_completado_callback');
```

### Hooks de Producto

```php
// Antes / después del precio
add_action('woocommerce_before_add_to_cart_form', 'antes_del_boton');
add_action('woocommerce_after_add_to_cart_button', 'despues_del_boton');

// Modificar precio
add_filter('woocommerce_product_get_price', 'modificar_precio', 10, 2);
function modificar_precio($price, $product) {
    // Lógica de precio dinámico
    return $price;
}

// Agregar dato en ficha de producto
add_action('woocommerce_single_product_summary', 'dato_extra_producto', 25);
function dato_extra_producto() {
    echo '<p class="dato-extra">Envío gratis a todo México</p>';
}
```

### Hooks de Carrito

```php
// Validar antes de agregar al carrito
add_filter('woocommerce_add_to_cart_validation', 'validar_carrito', 10, 3);
function validar_carrito($passed, $product_id, $quantity) {
    if ($quantity > 10) {
        wc_add_notice('Máximo 10 unidades por pedido.', 'error');
        return false;
    }
    return $passed;
}

// Modificar precio en el carrito
add_action('woocommerce_before_calculate_totals', 'precio_en_carrito');
function precio_en_carrito($cart) {
    if (is_admin() && !defined('DOING_AJAX')) return;
    foreach ($cart->get_cart() as $item) {
        // $item['data']->set_price(nuevo_precio)
    }
}
```

### Hooks de Checkout

```php
// Agregar campo custom al checkout
add_action('woocommerce_after_order_notes', 'campo_custom_checkout');
function campo_custom_checkout($checkout) {
    woocommerce_form_field('rfc_empresa', [
        'type'        => 'text',
        'class'       => ['form-row-wide'],
        'label'       => 'RFC (Facturación)',
        'placeholder' => 'XAXX010101000',
        'required'    => false,
    ], $checkout->get_value('rfc_empresa'));
}

// Guardar campo custom al hacer pedido
add_action('woocommerce_checkout_update_order_meta', 'guardar_campo_custom');
function guardar_campo_custom($order_id) {
    if (!empty($_POST['rfc_empresa'])) {
        update_post_meta($order_id, 'rfc_empresa',
            sanitize_text_field($_POST['rfc_empresa']));
    }
}
```

---

## WC_Product — API de Productos

```php
// Obtener producto
$product = wc_get_product($product_id);

// Propiedades básicas
$product->get_id();
$product->get_name();
$product->get_price();
$product->get_regular_price();
$product->get_sale_price();
$product->get_sku();
$product->get_stock_quantity();
$product->get_type();          // 'simple', 'variable', 'grouped'
$product->is_in_stock();
$product->get_image_id();
$product->get_gallery_image_ids();

// Modificar y guardar
$product->set_regular_price(299);
$product->set_sale_price(199);
$product->set_stock_quantity(50);
$product->save();

// Variaciones
if ($product->is_type('variable')) {
    $variations = $product->get_available_variations();
}
```

---

## WC_Order — API de Pedidos

```php
$order = wc_get_order($order_id);

// Datos del pedido
$order->get_id();
$order->get_status();
$order->get_total();
$order->get_subtotal();
$order->get_billing_email();
$order->get_billing_first_name();
$order->get_shipping_address_1();
$order->get_items();           // Productos en el pedido
$order->get_date_created();

// Cambiar estado
$order->update_status('completed', 'Pedido procesado manualmente.');

// Agregar nota al pedido
$order->add_order_note('El cliente confirmó el pedido vía WhatsApp.');

// Obtener items
foreach ($order->get_items() as $item_id => $item) {
    $product_id = $item->get_product_id();
    $quantity   = $item->get_quantity();
    $total      = $item->get_total();
}
```

---

## REST API de WooCommerce

```
Base URL: /wp-json/wc/v3/

Productos:    GET    /products
              GET    /products/{id}
              POST   /products         (crear)
              PUT    /products/{id}    (actualizar)

Pedidos:      GET    /orders
              GET    /orders/{id}
              PUT    /orders/{id}      (actualizar estado)

Clientes:     GET    /customers
              POST   /customers        (crear)

Categorías:   GET    /products/categories
              POST   /products/categories

Cupones:      GET    /coupons
              POST   /coupons
```

### Autenticación WC REST API

```
Consumer Key + Consumer Secret (generados en WooCommerce → Ajustes → Avanzado → REST API)
Authorization: Basic base64(consumer_key:consumer_secret)
```

---

## Configuración de Zonas de Envío

```php
// Crear zona de envío programáticamente
$zone = new WC_Shipping_Zone();
$zone->set_zone_name('México');
$zone->add_location('MX', 'country');
$zone->save();

// Agregar método de envío a la zona
$zone->add_shipping_method('flat_rate');  // 'free_shipping', 'local_pickup'
$instance_id = $zone->get_shipping_methods()[0]->instance_id;

// Configurar la tarifa plana
update_option("woocommerce_flat_rate_{$instance_id}_settings", [
    'title'   => 'Envío Estándar',
    'cost'    => '99',
    'enabled' => 'yes',
]);
```

---

## Acciones MCP Disponibles

| Necesidad | Acción MCP directa |
|---|---|
| Buscar productos en el sitio | `wp_search_site(term="producto", type="posts")` |
| Listar posts tipo 'product' | `wp_list_posts(status="publish")` |
| Crear entrada de producto (básico) | `wp_create_post(title, content, status, categories)` |
| Actualizar descripción de producto | `wp_update_post(id, content)` |
| Subir imagen de producto | `wp_upload_media(file_path, alt_text)` |
| Asignar imagen a producto | `wp_update_post(id, featured_media=MEDIA_ID)` |
| Analizar SEO de producto | `wp_seo_analyze_content(postId, focusKeywords=["..."])` |
| Limpiar caché tras cambios | `wp_cache_clear()` |

---

## Errores Comunes

```
❌ Modificar WC_Cart fuera del hook correcto
  → Usar woocommerce_before_calculate_totals para modificar precios en carrito

❌ WC_Product::save() sin verificar permisos
  → Verificar current_user_can('edit_products') antes de modificar

❌ Template override en el tema padre (no child)
  → Copiar template de woocommerce/templates/ al child theme en woocommerce/

❌ Zona de envío sin país asignado
  → Agregar location antes de save() con add_location('MX', 'country')

❌ REST API sin autenticación configurada
  → Generar Consumer Key/Secret en WC → Ajustes → REST API
```
