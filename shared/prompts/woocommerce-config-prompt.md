# Prompt: Configuración de WooCommerce

Plantilla reutilizable para configurar o modificar aspectos de la tienda WooCommerce via MCP + código.

---

## Template — Configuración General

```
Configura WooCommerce para el sitio [NOMBRE] con los siguientes parámetros:

MONEDA Y REGIÓN:
- Moneda: [MXN / USD / etc.]
- País: [México / etc.]
- Impuestos: [IVA 16% incluido / excluido en precio]
- Decimales: [2]

ENVÍO:
- Zona 1: [nombre] → región [país/estado] → método [tarifa fija/gratis/calculado]
  Costo: $[X] MXN
- Zona 2: [nombre] → método [tarifa fija]
  Costo: $[X] MXN
- Zona mundial (resto): [activar/desactivar]

PAGOS:
- Métodos a activar: [Transferencia bancaria / PayPal / Stripe / Conekta / etc.]
- Métodos a desactivar: [COD / Cheque / etc.]

EMAILS:
- Email del admin para notificaciones: [email]
- Nombre del remitente: [nombre del sitio]

INVENTARIO:
- Control de stock: [sí/no]
- Umbral de stock bajo: [número]
- Ocultar productos sin stock: [sí/no]

Acciones MCP disponibles para verificar:
  wp_get_site_settings() → confirmar configuración base
  wp_search_site(term="WooCommerce") → verificar que WC está activo
```

---

## Template — Crear/Actualizar Producto

```
Crea/actualiza el siguiente producto en WooCommerce:

DATOS DEL PRODUCTO:
- Nombre: [nombre del producto]
- SKU: [código único]
- Tipo: [simple / variable]
- Precio regular: $[X] MXN
- Precio de oferta: $[X] MXN (opcional)
- Descripción corta: [1-2 párrafos]
- Descripción completa: [descripción detallada]
- Categoría(s): [lista de categorías]
- Tags: [lista de tags]
- Imagen principal: [nombre de archivo en StreetCulto_Media/]
- Imágenes de galería: [lista de archivos]

INVENTARIO:
- Control de stock: [sí/no]
- Cantidad en stock: [número]
- Permitir compra con stock agotado: [no/sí con aviso/sí]

Acciones MCP a ejecutar:
1. wp_upload_media(file_path="...", alt_text="[nombre] — producto") × imágenes necesarias
2. wp_create_post(title="[nombre]", content="[descripción HTML]", status="publish", categories=[IDs])
3. wp_update_post(id, featured_media=IMAGEN_ID)
4. wp_get_post(id, include_content=true) → verificar
5. wp_seo_analyze_content(postId, focusKeywords=["[keyword producto]"])
6. wp_cache_clear()
```

---

## Template — Gestión de Pedido

```
Necesito [ver / actualizar / agregar nota] al pedido ID [ORDER_ID]:

Si es actualizar estado:
  → Cambiar a: [pending/processing/on-hold/completed/cancelled/refunded]
  → Razón: [explicación]

Si es agregar nota:
  → Nota para: [cliente / solo admin]
  → Texto: [contenido de la nota]

Verificar con:
  wp_search_site(term="pedido [ORDER_ID]")
```

---

## Zonas de Envío Comunes — México

```php
// Zona 1: Ciudad de México — tarifa plana
$zona_cdmx = [
    'nombre'    => 'Ciudad de México',
    'pais'      => 'MX',
    'estado'    => 'DF',
    'metodo'    => 'flat_rate',
    'costo'     => '99',
    'titulo'    => 'Envío estándar CDMX',
];

// Zona 2: República Mexicana — tarifa plana
$zona_nacional = [
    'nombre'    => 'México Nacional',
    'pais'      => 'MX',
    'metodo'    => 'flat_rate',
    'costo'     => '150',
    'titulo'    => 'Envío nacional',
];

// Zona 3: Envío gratis en compras mayores a $X
// Configurar en WooCommerce → Envío → Gestionar zonas → Envío gratuito
// Condición: Monto mínimo de pedido → $[X]
```
