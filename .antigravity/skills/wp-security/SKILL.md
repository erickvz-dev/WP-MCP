---
name: wp-security
description: Seguridad en WordPress — hardening del sitio, roles y capacidades, sanitización/escape de datos, headers HTTP de seguridad, gestión de usuarios, backups. Use when configurando seguridad del sitio, manejando usuarios y permisos, o revisando código en busca de vulnerabilidades.
---

# WordPress Security

Guía completa de seguridad WordPress — desde hardening básico hasta gestión de roles y protección contra ataques comunes.

---

## Quick Start — Checklist de Seguridad

```
[ ] WordPress, plugins y temas están actualizados
[ ] Usuarios administradores: máximo 2, con senhas fuertes
[ ] Application Passwords activos para integraciones (no senhas principales)
[ ] wp-config.php fuera del webroot o con permisos 440
[ ] Archivo wp-login.php protegido con 2FA o IP whitelist
[ ] wp-debug desactivado en producción (WP_DEBUG = false)
[ ] Directorio wp-content/uploads/ sin ejecución de PHP
[ ] Backups automáticos configurados (diarios, fuera del servidor)
[ ] Headers HTTP de seguridad configurados
[ ] Roles de usuario correctamente asignados
```

---

## Roles y Capacidades de WordPress

### Roles predeterminados (de menor a mayor privilegio)

| Rol | Descripción | Capacidades clave |
|---|---|---|
| **Subscriber** | Solo puede editar su perfil | `read` |
| **Contributor** | Escribe posts pero no publica | `edit_posts` |
| **Author** | Publica sus propios posts | `publish_posts`, `upload_files` |
| **Editor** | Gestiona todo el contenido | `edit_others_posts`, `manage_categories` |
| **Administrator** | Control total del sitio | `manage_options`, `install_plugins` |

### Verificar capacidades en código

```php
// Verificar capacidad del usuario actual
if (!current_user_can('edit_posts')) {
    wp_die('No tienes permiso para realizar esta acción.');
}

// Capacidades comunes
current_user_can('read')               // Subscriber+
current_user_can('edit_posts')         // Contributor+
current_user_can('publish_posts')      // Author+
current_user_can('manage_options')     // Administrator only
current_user_can('install_plugins')    // Administrator only
current_user_can('edit_post', $id)     // ¿Puede editar este post específico?

// Capacidades de WooCommerce
current_user_can('manage_woocommerce')
current_user_can('edit_products')
current_user_can('view_woocommerce_reports')
```

### Gestión de Roles via MCP

```
Ver todos los usuarios y sus roles:
  wp_list_users(roles=["administrator"]) → solo admins
  wp_list_users(roles=["editor"])        → solo editores
  wp_list_users()                        → todos

Crear usuario con rol específico:
  wp_create_user(username, email, password, roles=["editor"])

Cambiar rol (editar usuario):
  wp_update_user(id, ...)   ← nota: cambio de rol requiere admin directo
```

---

## Sanitización y Escape — Referencia Rápida

### Al RECIBIR datos (sanitize → guardar en DB)

```php
sanitize_text_field($str)      // Texto sin HTML, sin saltos de línea
sanitize_textarea_field($str)  // Texto sin HTML, CON saltos de línea
sanitize_email($email)         // Valida y limpia email
esc_url_raw($url)              // URL para guardar en DB
absint($number)                // Entero positivo
intval($number)                // Entero (positivo o negativo)
wp_kses_post($html)            // HTML permitido en posts
wp_kses($html, $allowed_tags)  // HTML con whitelist custom
wp_json_encode($array)         // Para guardar datos estructurados
```

### Al MOSTRAR datos (escape → salida HTML)

```php
esc_html($str)                 // Escapa para mostrar en HTML
esc_attr($str)                 // Escapa para atributos HTML
esc_url($url)                  // Escapa URL para href/src
esc_js($str)                   // Escapa para contexto JavaScript inline
esc_sql($str)                  // Escapa para queries SQL (preferir $wpdb->prepare)
wp_json_encode($data)          // Datos en <script> tags
```

---

## Protección de Formularios con Nonces

```php
// 1. Generar nonce en el formulario
function mostrar_formulario() {
    echo '<form method="POST">';
    wp_nonce_field('mi_accion_form', 'mi_nonce_field');
    echo '<input type="text" name="dato">';
    echo '<button type="submit">Enviar</button>';
    echo '</form>';
}

// 2. Verificar al procesar
function procesar_formulario() {
    // Verificar nonce (protege contra CSRF)
    if (!isset($_POST['mi_nonce_field']) ||
        !wp_verify_nonce($_POST['mi_nonce_field'], 'mi_accion_form')) {
        wp_die('Solicitud no válida. Recarga la página e intenta de nuevo.');
    }

    // Verificar capacidad
    if (!current_user_can('edit_posts')) {
        wp_die('No tienes permiso.');
    }

    // YA es seguro procesar
    $dato = sanitize_text_field($_POST['dato'] ?? '');
}
```

---

## Headers HTTP de Seguridad

```php
// En functions.php (o en .htaccess para mayor performance)
add_action('send_headers', 'headers_seguridad_wp');
function headers_seguridad_wp() {
    // Prevenir clickjacking
    header('X-Frame-Options: SAMEORIGIN');

    // Prevenir MIME sniffing
    header('X-Content-Type-Options: nosniff');

    // Activar XSS filter del navegador
    header('X-XSS-Protection: 1; mode=block');

    // Referrer policy
    header('Referrer-Policy: strict-origin-when-cross-origin');

    // Content Security Policy (ajustar según el sitio)
    header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' *.googleapis.com; style-src 'self' 'unsafe-inline' fonts.googleapis.com; img-src 'self' data: *.wp.com;");

    // HTTPS obligatorio (solo si el sitio usa HTTPS)
    header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
}
```

---

## Hardening de wp-config.php

```php
// Desactivar debug en producción
define('WP_DEBUG',         false);
define('WP_DEBUG_LOG',     false);
define('WP_DEBUG_DISPLAY', false);

// Desactivar editor de archivos en admin
define('DISALLOW_FILE_EDIT', true);

// Desactivar instalación de plugins/themes desde admin (máximo hardening)
define('DISALLOW_FILE_MODS', true);

// Limitar revisiones de posts
define('WP_POST_REVISIONS', 5);

// Forzar SSL en admin
define('FORCE_SSL_ADMIN', true);

// Cambiar prefijo de tabla (hacer ANTES de instalar)
$table_prefix = 'sc_';  // en lugar de 'wp_'
```

---

## Protección contra Ataques Comunes

### Inyección SQL

```php
// ✅ CORRECTO — siempre usar $wpdb->prepare()
global $wpdb;
$resultado = $wpdb->get_results(
    $wpdb->prepare(
        "SELECT * FROM {$wpdb->posts} WHERE post_author = %d AND post_status = %s",
        $user_id,
        'publish'
    )
);

// ❌ NUNCA hacer esto
$resultado = $wpdb->get_results("SELECT * WHERE id = " . $_GET['id']);
```

### XSS (Cross-Site Scripting)

```php
// ✅ CORRECTO
echo esc_html(get_post_meta($id, 'custom_field', true));

// ❌ NUNCA hacer esto
echo get_post_meta($id, 'custom_field', true);
```

---

## Acciones MCP Disponibles — Seguridad

| Necesidad | Acción MCP directa |
|---|---|
| Ver todos los administradores | `wp_list_users(roles=["administrator"])` |
| Crear usuario con rol limitado | `wp_create_user(username, email, password, roles=["editor"])` |
| Ver application passwords de un usuario | `wp_get_application_passwords(user_id=ID)` |
| Revocar application password | `wp_delete_application_password(user_id, uuid)` |
| Crear app password (para integraciones) | `wp_create_application_password(user_id, app_name="MCP")` |
| Eliminar usuario (con reassign de contenido) | `wp_delete_user(id, reassign=ADMIN_ID)` |
| Ver usuario actual autenticado | `wp_get_current_user()` |

---

## Errores de Seguridad Más Comunes

```
❌ Usuario 'admin' como nombre de cuenta administradora
  → Cambiar nombre de usuario admin a algo no predecible

❌ Contraseñas débiles en cuentas con poder (editor, admin)
  → wp_update_user(id) para forzar cambio de contraseña

❌ Mostrar versión de WordPress en el código fuente
  → add_filter('the_generator', '__return_empty_string');

❌ Dejar wp-debug=true en producción
  → Muestra paths de archivos del servidor en errores públicos

❌ Instalación de plugins de fuentes no oficiales
  → Solo plugins del repositorio oficial de WP o de vendors verificados

❌ No verificar nonces en formularios
  → Vulnerabilidad CSRF: cualquier sitio puede enviar acciones falsas
```
