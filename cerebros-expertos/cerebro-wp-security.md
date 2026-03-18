# Cerebro WordPress Security

> Referencia técnica completa de seguridad WordPress. Cargarlo al hacer hardening, auditar seguridad, o gestionar usuarios y permisos.

---

## Modelo de Amenazas WordPress

```
Vectores de ataque más comunes:

1. Credenciales débiles         → Fuerza bruta en wp-login.php
2. Plugins desactualizados      → Vulnerabilidades conocidas (CVE)
3. Temas nulled/pirata          → Backdoors o malware pre-instalado
4. Inyección SQL                → Input sin sanitizar + queries directas
5. XSS (Cross-Site Scripting)   → Output sin escapar + inputs HTML
6. CSRF                         → Formularios sin nonces
7. File upload vulnerabilities  → Permitir ejecución de PHP subido
8. Exposición de información    → WP_DEBUG en producción, versión en source
```

---

## Hardening Checklist Completo

### Nivel 1 — Básico (Hacer siempre)

```
[ ] WordPress, plugins y temas actualizados a versiones más recientes
[ ] Solo plugins del repositorio oficial o de proveedores verificados
[ ] Eliminar temas y plugins que no se usan (superficie de ataque)
[ ] Contraseñas fuertes en TODAS las cuentas (mínimo 16 chars)
[ ] Eliminar usuario 'admin' → crear admin con nombre no predecible
[ ] WP_DEBUG = false en producción
[ ] Eliminar readme.html y license.txt del webroot
[ ] Usar Application Passwords para integraciones (no la contraseña principal)
```

### Nivel 2 — Intermedio (Recomendado en producción)

```
[ ] Agregar en wp-config.php:
    define('DISALLOW_FILE_EDIT', true);   → Desactiva editor de archivos WP
    define('WP_POST_REVISIONS', 5);       → Limita revisiones

[ ] .htaccess: proteger wp-config.php
    <Files wp-config.php>
        Order allow,deny
        Deny from all
    </Files>

[ ] .htaccess: bloquear ejecución de PHP en uploads
    <Directory /wp-content/uploads/>
        <Files *.php>
            deny from all
        </Files>
    </Directory>

[ ] 2FA activo en todas las cuentas admin
[ ] Header HTTP de seguridad configurados (ver Cerebro)
[ ] Limit Login Attempts activo (bloquear IPs con muchos fallos)
```

### Nivel 3 — Avanzado (Alta seguridad)

```
[ ] define('DISALLOW_FILE_MODS', true);  → Bloquea instalación de plugins/temas
[ ] Cambiar prefijo de tabla de wp_ a valor custom
[ ] Cambiar URL de login (WPS Hide Login o similar)
[ ] WAF (Web Application Firewall): Cloudflare, Wordfence, o Sucuri
[ ] Backups cifrados fuera del servidor (diarios)
[ ] Monitoreo de integridad de archivos (Wordfence, iThemes Security)
[ ] Logs de actividad (WP Activity Log plugin)
```

---

## Roles y Capacidades — Referencia Completa

### Capacidades por rol

| Capacidad | Subscriber | Contributor | Author | Editor | Admin |
|---|:---:|:---:|:---:|:---:|:---:|
| read | ✅ | ✅ | ✅ | ✅ | ✅ |
| edit_posts | ❌ | ✅ | ✅ | ✅ | ✅ |
| publish_posts | ❌ | ❌ | ✅ | ✅ | ✅ |
| upload_files | ❌ | ❌ | ✅ | ✅ | ✅ |
| edit_others_posts | ❌ | ❌ | ❌ | ✅ | ✅ |
| delete_others_posts | ❌ | ❌ | ❌ | ✅ | ✅ |
| manage_categories | ❌ | ❌ | ❌ | ✅ | ✅ |
| manage_options | ❌ | ❌ | ❌ | ❌ | ✅ |
| install_plugins | ❌ | ❌ | ❌ | ❌ | ✅ |
| manage_users | ❌ | ❌ | ❌ | ❌ | ✅ |

### Roles WooCommerce adicionales

| Rol | Descripción |
|---|---|
| `shop_manager` | Gestión completa de tienda (sin acceso a ajustes del sitio) |
| `customer` | Cliente registrado — solo ve sus pedidos |

---

## Gestión de Usuarios via MCP

```
Ver administradores del sitio:
  wp_list_users(roles=["administrator"])

Crear usuario con rol limitado:
  wp_create_user(
    username="editor-contenido",
    email="editor@sitio.com",
    password="••••••••••••••••",
    roles=["editor"]
  )

Crear Application Password para integración:
  wp_create_application_password(user_id=1, app_name="WP-MCP Integration")
  ← Guarda la contraseña generada; no se puede recuperar después

Ver Application Passwords activos:
  wp_get_application_passwords(user_id=1)

Revocar Application Password comprometido:
  wp_delete_application_password(user_id=1, uuid="UUID-DEL-PASSWORD")

Ver usuario autenticado actualmente:
  wp_get_current_user()
```

---

## Headers HTTP de Seguridad

```
X-Frame-Options: SAMEORIGIN
  → Previene que el sitio sea embebido en iframes de otros dominios (clickjacking)

X-Content-Type-Options: nosniff
  → Fuerza al navegador a respetar el Content-Type declarado

X-XSS-Protection: 1; mode=block
  → Activa el filtro XSS del navegador (legacy, supersedido por CSP)

Strict-Transport-Security: max-age=31536000; includeSubDomains
  → Fuerza HTTPS por 1 año (solo activar cuando HTTPS esté funcionando 100%)

Referrer-Policy: strict-origin-when-cross-origin
  → No filtra URL completa a otros orígenes

Content-Security-Policy: [ver configuración por sitio]
  → Whitelist de orígenes permitidos para scripts, estilos, imágenes, etc.
```

---

## Patrones de Código Seguro

### Input Handling Completo

```php
// Handler de formulario seguro
add_action('admin_post_procesar_formulario', 'procesar_mi_formulario');
add_action('admin_post_nopriv_procesar_formulario', 'procesar_mi_formulario');

function procesar_mi_formulario() {
    // 1. Verificar nonce
    if (!isset($_POST['mi_nonce']) || !wp_verify_nonce($_POST['mi_nonce'], 'mi_formulario_action')) {
        wp_die(__('Solicitud no válida.'), __('Error'), ['response' => 403]);
    }

    // 2. Verificar capacidad del usuario
    if (!current_user_can('edit_posts')) {
        wp_die(__('Acceso denegado.'), __('Error'), ['response' => 403]);
    }

    // 3. Sanitizar inputs
    $nombre  = sanitize_text_field($_POST['nombre']  ?? '');
    $email   = sanitize_email($_POST['email']         ?? '');
    $mensaje = wp_kses_post($_POST['mensaje']          ?? '');
    $url     = esc_url_raw($_POST['url']               ?? '');
    $numero  = absint($_POST['numero']                 ?? 0);

    // 4. Validar
    if (empty($nombre) || !is_email($email)) {
        wp_safe_redirect(add_query_arg('error', 'validacion', wp_get_referer()));
        exit;
    }

    // 5. Procesar de forma segura
    // ... lógica de negocio ...

    // 6. Redirigir con mensaje de éxito
    wp_safe_redirect(add_query_arg('success', '1', wp_get_referer()));
    exit;
}
```

---

## Auditoría Rápida de Seguridad via MCP

```
1. wp_get_current_user()
   → Verificar que el usuario autenticado es el correcto

2. wp_list_users(roles=["administrator"])
   → ¿Cuántos admins hay? ¿Reconoces todos?

3. wp_get_application_passwords(user_id=ID_ADMIN)
   → ¿Hay app passwords que no reconoces? Revocar con wp_delete_application_password

4. wp_performance_alerts(category="security")
   → Alertas de seguridad detectadas

5. wp_seo_site_audit(auditType="technical")
   → Revela problemas técnicos que pueden exponer información
```
