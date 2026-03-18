---
name: wordpress-architecture
description: Arquitectura interna de WordPress — hooks, actions/filters, template hierarchy, WP_Query, REST API y WP-CLI. Use when diseñando la estructura de un sitio, eligiendo entre hooks vs. plugins vs. código custom, o explicando cómo WordPress procesa una solicitud.
---

# WordPress Architecture

Conocimiento técnico profundo de cómo funciona WordPress internamente, para tomar decisiones de arquitectura correctas en cada proyecto.

---

## Quick Start

Antes de escribir código o configurar algo, respóndete estas preguntas:

```
¿Es contenido? → Post / Page / CPT (via MCP: wp_create_post / wp_create_page)
¿Es comportamiento? → Hook (action/filter) en functions.php o plugin custom
¿Es presentación? → Template en child theme
¿Es dato persistente? → wp_options / post_meta / custom table
```

---

## Ciclo de Vida de una Solicitud WordPress

```
1. index.php → wp-blog-header.php
2. wp-load.php → carga wp-config.php + wp-settings.php
3. Todos los plugins se cargan (do_action('plugins_loaded'))
4. El tema se inicializa (do_action('after_setup_theme'))
5. wp() → WP_Query determina qué contenido mostrar
6. do_action('template_redirect') → decide qué template usar
7. Template Hierarchy → renderiza el archivo correcto
8. shutdown → fin del proceso
```

---

## Sistema de Hooks

### Actions (do_action / add_action)

Ejecutan código en un momento específico sin retornar valor.

```php
// Engancharse a la inicialización
add_action('init', 'mi_funcion_init');

// Hooks de contenido más usados
add_action('save_post', 'al_guardar_post', 10, 2);
add_action('wp_enqueue_scripts', 'cargar_mis_scripts');
add_action('admin_init', 'registrar_ajustes');
add_action('woocommerce_after_add_to_cart_button', 'mi_boton_extra');
```

### Filters (apply_filters / add_filter)

Modifican un valor y lo retornan.

```php
// Modificar el contenido antes de mostrarlo
add_filter('the_content', 'mi_modificacion_contenido');

// Filters más usados
add_filter('the_title', 'modificar_titulo', 10, 2);
add_filter('body_class', 'agregar_clases_body');
add_filter('wp_nav_menus', 'mis_menus_custom');
add_filter('woocommerce_product_price', 'precio_personalizado', 10, 2);
```

### Prioridades y Parámetros

```php
add_action('hook_name', 'callback', $priority, $accepted_args);
// $priority: 10 (default) — menor número = ejecuta antes
// $accepted_args: cuántos parámetros recibe el callback
```

---

## Template Hierarchy

WordPress busca templates en este orden (ejemplo para single post):

```
single-{post-type}-{slug}.php   → single-product-camiseta.php
single-{post-type}.php          → single-product.php
single.php
singular.php
index.php
```

### Jerarquía por tipo de página

| Página | Orden de búsqueda |
|---|---|
| Home (blog) | home.php → index.php |
| Front page | front-page.php → home.php → index.php |
| Single post | single-{type}-{slug}.php → single-{type}.php → single.php |
| Page | {slug}.php → page-{id}.php → page.php → singular.php |
| Category | category-{slug}.php → category-{id}.php → category.php → archive.php |
| Search | search.php → index.php |
| 404 | 404.php → index.php |

---

## WP_Query — Consultas de Contenido

```php
// Query básica
$query = new WP_Query([
    'post_type'      => 'post',       // 'page', 'product', nombre del CPT
    'post_status'    => 'publish',
    'posts_per_page' => 10,           // -1 = todos
    'orderby'        => 'date',       // 'title', 'menu_order', 'meta_value'
    'order'          => 'DESC',
    'category_name'  => 'noticias',
    'tag'            => 'streetwear',
    'meta_query'     => [[
        'key'     => 'precio_especial',
        'value'   => 100,
        'compare' => '>=',
        'type'    => 'NUMERIC',
    ]],
]);

if ($query->have_posts()) {
    while ($query->have_posts()) {
        $query->the_post();
        // get_the_ID(), get_the_title(), get_the_permalink(), get_the_content()
    }
    wp_reset_postdata(); // SIEMPRE después de WP_Query custom
}
```

---

## Custom Post Types (CPT)

```php
add_action('init', 'registrar_cpt_proyecto');
function registrar_cpt_proyecto() {
    register_post_type('proyecto', [
        'labels'       => ['name' => 'Proyectos', 'singular_name' => 'Proyecto'],
        'public'       => true,
        'has_archive'  => true,
        'supports'     => ['title', 'editor', 'thumbnail', 'excerpt'],
        'rewrite'      => ['slug' => 'proyectos'],
        'show_in_rest' => true,  // REQUERIDO para Gutenberg y REST API
    ]);
}
```

---

## REST API de WordPress

### Endpoints principales

```
GET    /wp-json/wp/v2/posts              → Lista posts
GET    /wp-json/wp/v2/posts/{id}         → Post específico
POST   /wp-json/wp/v2/posts              → Crear post (requiere auth)
PUT    /wp-json/wp/v2/posts/{id}         → Actualizar post
DELETE /wp-json/wp/v2/posts/{id}         → Eliminar post

GET    /wp-json/wp/v2/pages
GET    /wp-json/wp/v2/media
GET    /wp-json/wp/v2/categories
GET    /wp-json/wp/v2/users
GET    /wp-json/wp/v2/settings           → Requiere admin auth
```

### Autenticación REST

```
Application Passwords (recomendado para MCP):
Authorization: Basic base64(usuario:app-password)

Cookie (solo desde el propio admin de WP):
nonce: wp_create_nonce('wp_rest')
```

### Registrar endpoint custom

```php
add_action('rest_api_init', function() {
    register_rest_route('mi-plugin/v1', '/datos', [
        'methods'             => 'GET',
        'callback'            => 'mi_endpoint_callback',
        'permission_callback' => '__return_true',
    ]);
});
```

---

## Child Themes vs. Plugins

| Situación | Solución correcta |
|---|---|
| Cambiar apariencia de un tema existente | Child theme |
| Agregar funcionalidad independiente del tema | Plugin |
| Override de template del tema | Child theme (mismo nombre de archivo) |
| Hooks de contenido / CPT / taxonomías | Plugin (activo siempre) |
| CSS custom del tema | Child theme → style.css |
| Shortcodes, widgets, CPT | Plugin |

---

## wp_options — Opciones del Sitio

```php
// Leer opción
$valor = get_option('nombre_opcion', 'valor_por_defecto');

// Guardar opción
update_option('nombre_opcion', $valor);

// Agregar opción (solo si no existe)
add_option('nombre_opcion', $valor);

// Eliminar opción
delete_option('nombre_opcion');

// Opciones de autoload: 'no' para datos grandes
add_option('mi_cache_grande', $datos, '', 'no');
```

---

## Acciones MCP Disponibles

Estas acciones se ejecutan directamente desde el entorno sin código manual:

| Necesidad | Acción MCP |
|---|---|
| Ver configuración actual del sitio | `wp_get_site_settings` |
| Modificar título o tagline | `wp_update_site_settings(title="...", description="...")` |
| Crear contenido de tipo página | `wp_create_page(title, content, status)` |
| Crear entrada (post) | `wp_create_post(title, content, categories, tags)` |
| Revisar páginas existentes | `wp_list_pages(status="publish")` |
| Buscar contenido por keyword | `wp_search_site(term="keyword")` |

---

## Integración con Otros Skills

| Skill | Cuándo combinarlo |
|---|---|
| `php-wordpress-dev` | Implementación de hooks y funciones en código |
| `woocommerce-dev` | Hooks específicos de WooCommerce |
| `js-wordpress-frontend` | Bloques Gutenberg, AJAX con REST API |
| `wp-mcp-core` | Ejecutar acciones directamente via MCP |
