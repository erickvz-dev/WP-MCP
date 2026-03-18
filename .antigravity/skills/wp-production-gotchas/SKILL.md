---
name: wp-production-gotchas
description: Errores reales de producción en WordPress — conflictos de plugins, errores de caché, encoding UTF-8, debugging, trampas de WooCommerce, problemas de memoria. Use cuando algo no funciona como se espera en producción, al debuggear errores extraños, o al diagnosticar conflictos entre plugins.
---

# WordPress Production Gotchas

Colección de errores reales encontrados en producción y sus soluciones. Carga este skill cuando algo no funciona como se espera.

---

## Diagnóstico Inicial — Siempre Primero

```
1. ¿El error ocurre en modo incógnito? → Si no → es caché del navegador
2. ¿wp_cache_clear() resuelve el problema? → Si sí → era caché del servidor
3. ¿Solo falla cuando hay usuario logueado? → Revisa roles y capacidades
4. ¿Solo falla en móvil? → Problema de responsive o plugin de mobile
5. ¿Apareció después de actualizar? → Desactiva el último plugin/tema actualizado
```

---

## Caché — El Mayor Culpable en Producción

### Síntoma: los cambios no aparecen en el sitio

```
Causa más común: caché de página sirviendo versión antigua
Solución inmediata: wp_cache_clear() via MCP

Si persiste después de limpiar caché:
  1. Verificar que el plugin de caché esté correctamente configurado
  2. Revisar si hay CDN (Cloudflare, etc.) con caché propia
  3. Verificar caché del navegador (Ctrl+Shift+R / Cmd+Shift+R)
  4. Revisar si el hosting tiene caché a nivel servidor (WP Engine, Kinsta, etc.)
```

### Caché de objetos (Object Cache)

```php
// Los transients se guardan en caché de objetos — pueden quedar obsoletos
// Si los datos no se actualizan:
delete_transient('mi_transient_clave');
wp_cache_flush();  // Limpia todo el object cache

// Al actualizar datos críticos, siempre limpiar transients relacionados
add_action('save_post', function($post_id) {
    delete_transient('lista_posts_destacados');
});
```

---

## Conflictos de Plugins — Diagnóstico

```
Síntoma: algo dejó de funcionar sin cambios evidentes

Proceso de diagnóstico:
1. Activar modo de prueba: desactivar TODOS los plugins
2. Verificar si el problema persiste → si no, era un plugin
3. Reactivar plugins de uno en uno hasta reproducir el error
4. Identificar el plugin conflictivo

Conflictos frecuentes:
- Dos plugins de caché activos al mismo tiempo
- Dos constructores de páginas (Elementor + Divi)
- Plugins de seguridad que bloquean requests AJAX
- Plugins de optimización que minifican JS y rompen el código
- Versiones incompatibles entre plugin y PHP
```

---

## Problemas de Memoria PHP

```
Síntoma: "Fatal error: Allowed memory size exhausted"
         "Error 500 en admin"
         Página en blanco (white screen of death)

Solución temporal en wp-config.php:
define('WP_MEMORY_LIMIT', '256M');
define('WP_MAX_MEMORY_LIMIT', '512M');  // Para operaciones de admin

Solución definitiva: identificar el plugin o query que consume memoria
Diagnóstico: activar WP_DEBUG temporalmente (SOLO en staging, nunca en producción)

define('WP_DEBUG',         true);
define('WP_DEBUG_LOG',     true);   // Errores van a wp-content/debug.log
define('WP_DEBUG_DISPLAY', false);  // NO mostrar en pantalla en producción
```

---

## Permalinks Rotos — Error 404 en Posts/Páginas

```
Síntoma: los posts devuelven 404 aunque existen en el admin

Causa: reglas de rewrite de WordPress desactualizadas

Solución:
1. WP Admin → Ajustes → Permalinks → Guardar cambios (sin cambiar nada)
   Este paso regenera las reglas de .htaccess
2. Si persiste: verificar que .htaccess tiene permisos de escritura
3. Si es Nginx: revisar la configuración del server block para WordPress

.htaccess mínimo para WordPress:
# BEGIN WordPress
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase /
RewriteRule ^index\.php$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.php [L]
</IfModule>
# END WordPress
```

---

## Encoding UTF-8 — Caracteres Especiales Rotos

```
Síntoma: acentos y ñ aparecen como â€™ o ?
         Caracteres chinos/japoneses desaparecen

Causa: desajuste de charset entre PHP, MySQL y WordPress

Verificación:
1. wp-config.php debe tener: define('DB_CHARSET', 'utf8mb4');
2. La conexión MySQL debe usar utf8mb4
3. Las tablas deben ser utf8mb4_unicode_ci

Solución en wp-config.php:
define('DB_CHARSET', 'utf8mb4');
define('DB_COLLATE', 'utf8mb4_unicode_ci');

En el header del tema (si hay problemas):
<meta charset="UTF-8">
<?php wp_head(); ?> ← debe ir DESPUÉS del meta charset
```

---

## Imágenes que No Regeneran en Todos los Tamaños

```
Síntoma: imagen subida pero no aparece en el tamaño correcto

Causa: la imagen fue subida antes de registrar el nuevo tamaño custom
        o la imagen original es más pequeña que el tamaño solicitado

Solución:
1. Instalar plugin "Regenerate Thumbnails" (temporal)
2. O via WP-CLI: wp media regenerate --yes
3. O asegurarse de subir imágenes más grandes que todos los tamaños registrados

Prevención:
// Documentar tamaños mínimos recomendados para el proyecto
add_image_size('hero-featured', 1920, 600, true);  // Requiere original ≥1920px ancho
add_image_size('card-thumbnail', 400, 300, true);   // Requiere original ≥400px ancho
```

---

## AJAX que Devuelve 0 o -1

```
Síntoma: llamada AJAX regresa solo "0" o "-1" en lugar de datos

Causa más común:
→ El hook wp_ajax_* no está registrado correctamente
→ O el action_name en el FormData no coincide con el sufijo del hook

Diagnóstico:
// En el PHP, el nombre DEBE coincidir exactamente:
add_action('wp_ajax_mi_accion', 'handler_mi_accion');          // → action: 'mi_accion'
add_action('wp_ajax_nopriv_mi_accion', 'handler_mi_accion');  // → para no logueados

// En el JS:
formData.append('action', 'mi_accion');  // DEBE coincidir

Otras causas:
→ wp_send_json_success() no se llama (falta return o hay die() antes)
→ El PHP tiene un error que imprime texto antes del JSON
→ El nonce falló la verificación
```

---

## WooCommerce Gotchas Frecuentes

```
Síntoma: el precio no se actualiza en el carrito
  → Solo modificar precios en woocommerce_before_calculate_totals
  → NO en get_price filter si quieres que afecte el carrito

Síntoma: emails de WooCommerce no llegan
  → Verificar que el servidor tiene SMTP configurado
  → WooCommerce usa wp_mail() → necesita plugin SMTP (WP Mail SMTP)

Síntoma: template de WC no se puede override
  → El override debe estar en /child-theme/woocommerce/, no en /woocommerce/
  → Verificar que la versión del template coincide con la de WooCommerce instalada

Síntoma: REST API de WC devuelve 401
  → El Consumer Key/Secret deben enviarse por Basic Auth, no por header simple
  → Al hacer requests, usar: Authorization: Basic base64(key:secret)

Síntoma: variaciones de producto no aparecen
  → Los atributos del producto deben estar marcados como "Usados para variaciones"
  → Cada variación necesita stock propio si se usa control de stock por variación
```

---

## Debugging con WP_DEBUG

```php
// En staging ÚNICAMENTE — NUNCA en producción activa
define('WP_DEBUG',         true);
define('WP_DEBUG_LOG',     true);   // Log en wp-content/debug.log
define('WP_DEBUG_DISPLAY', false);  // No mostrar en pantalla (seguridad)
define('SCRIPT_DEBUG',     true);   // Carga versiones no-minificadas de JS/CSS

// Ver el log desde terminal (si tienes acceso SSH)
// tail -f wp-content/debug.log

// Desde PHP — debugging manual
error_log('Valor de $datos: ' . print_r($datos, true));
error_log('Usuario actual: ' . get_current_user_id());
```

---

## Acciones MCP para Diagnóstico

| Síntoma | Acción MCP de diagnóstico |
|---|---|
| Cambios no aparecen | `wp_cache_clear()` |
| Detectar estado del caché | `wp_cache_info()` + `wp_cache_stats()` |
| Alertas de performance | `wp_performance_alerts(severity="error")` |
| Verificar conectividad | `wp_test_auth()` |
| Confirmar configuración del sitio | `wp_get_site_settings()` |
| Verificar que el post existe | `wp_get_post(id)` o `wp_list_posts()` |
| Post no aparece en frontend | `wp_get_post(id)` → verificar status="publish" |

---

## Checklist Anti-Regresión (Pre y Post Cambios)

```
ANTES de hacer cambios en producción:
[ ] ¿Hay backup reciente (menos de 24h)?
[ ] ¿El cambio fue probado en staging?
[ ] ¿El cambio afecta WooCommerce o pagos? → período de bajo tráfico
[ ] ¿Se necesita activar/desactivar plugins? → avisar a Erick primero

DESPUÉS de hacer cambios:
[ ] wp_cache_clear() si se modificó contenido
[ ] Revisar el sitio en incógnito (sin caché de navegador)
[ ] Revisar en móvil
[ ] Si hay formularios: probar el envío manualmente
[ ] Si hay WooCommerce: probar agregar al carrito y checkout
```
