# Cerebro WordPress Core

> Especificación técnica de arquitectura WordPress para Antigravity. Referencia de consulta cuando se trabaja con la estructura interna del CMS.

---

## Anatomía de WordPress

```
wp-content/
├── themes/          ← Temas (presentación)
│   └── mi-child-theme/
├── plugins/         ← Plugins (funcionalidad)
├── uploads/         ← Media Library (imágenes, PDFs, videos)
└── mu-plugins/      ← Must-Use plugins (siempre activos, sin UI)

Archivos críticos:
├── wp-config.php    ← Configuración DB, constantes, debug
├── .htaccess        ← Reglas Apache (permalinks, seguridad)
└── wp-login.php     ← Punto de entrada admin
```

---

## Ciclo de Vida de una Request

```
1. index.php
2. wp-blog-header.php → wp-load.php
3. wp-settings.php:
   - Carga funciones core
   - do_action('plugins_loaded')     ← plugins ya están disponibles
   - do_action('after_setup_theme')  ← functions.php del tema ejecutado
4. wp() → WP_Query → determina qué mostrar
5. do_action('template_redirect')
6. Template Hierarchy → archivo .php correcto
7. get_header() → contenido → get_footer()
8. wp_footer() → scripts de pie de página
9. do_action('shutdown')
```

---

## Hooks de Acción Clave

```php
// Orden de ejecución (simplificado)
muplugins_loaded      → Plugins must-use cargados
plugins_loaded        → Todos los plugins cargados
init                  → WordPress inicializado (registrar CPT, taxonomías aquí)
wp_loaded             → Todo está cargado
parse_request         → WordPress leyendo URL
send_headers          → Headers HTTP (agregar headers de seguridad aquí)
wp                    → WP_Query ejecutada
template_redirect     → Antes de cargar template (redireccionamientos)
wp_enqueue_scripts    → Registrar/encolar scripts y estilos
get_header            → Antes de header.php
wp_head               → Dentro del <head> (meta tags, etc.)
the_post              → Inicio del the_post() en Loop
save_post             → Al guardar post (crear/actualizar)
delete_post           → Al eliminar post
wp_footer             → Antes del </body>
shutdown              → Al terminar la request
```

---

## Filters de Contenido Clave

```php
the_title($title, $id)          → Título del post
the_content($content)           → Contenido completo
the_excerpt($excerpt)           → Extracto
wp_title($title, $sep, $side)   → Título de página (<title>)
body_class($classes)            → Clases del <body>
post_class($classes)            → Clases del article del post
wp_nav_menu_items($items)       → Items del menú
get_the_archive_title($title)   → Título de archivo/categoría
```

---

## WP_Query — Referencia Completa de Parámetros

```php
$args = [
    // Tipo de contenido
    'post_type'           => ['post', 'page', 'producto'],
    'post_status'         => 'publish',        // 'draft', 'private', 'any'

    // Paginación
    'posts_per_page'      => 10,               // -1 = todos
    'paged'               => get_query_var('paged') ?: 1,
    'offset'              => 0,

    // Ordenamiento
    'orderby'             => 'date',           // 'title', 'menu_order', 'rand', 'meta_value'
    'order'               => 'DESC',            // 'ASC'
    'meta_key'            => 'precio',          // Si orderby='meta_value'

    // Taxonomías
    'category_name'       => 'noticias',
    'tag'                 => 'streetwear',
    'tax_query'           => [[
        'taxonomy' => 'coleccion',
        'field'    => 'slug',
        'terms'    => ['verano-2025'],
    ]],

    // Meta Fields
    'meta_query'          => [[
        'key'     => 'destacado',
        'value'   => '1',
        'compare' => '=',
    ]],

    // Búsqueda
    's'                   => 'término de búsqueda',

    // Autor
    'author'              => 1,
    'author_name'         => 'erick',

    // Optimización
    'no_found_rows'       => true,    // Si no necesitas paginación
    'update_post_meta_cache' => false, // Si no necesitas meta
    'fields'              => 'ids',    // Solo IDs (muy rápido)
];
```

---

## REST API — Endpoints Nativos

```
/wp-json/wp/v2/posts              GET (list), POST (create)
/wp-json/wp/v2/posts/{id}         GET, PUT, PATCH, DELETE
/wp-json/wp/v2/pages              GET, POST
/wp-json/wp/v2/media              GET, POST (upload)
/wp-json/wp/v2/categories         GET, POST
/wp-json/wp/v2/tags               GET, POST
/wp-json/wp/v2/users              GET, POST
/wp-json/wp/v2/users/me           GET (usuario actual)
/wp-json/wp/v2/settings           GET, POST (requiere manage_options)
/wp-json/wp/v2/types              GET (tipos de post registrados)
/wp-json/wp/v2/taxonomies         GET
/wp-json/wp/v2/{cpt}              GET, POST (del CPT con show_in_rest=true)
```

---

## Constantes Útiles de WordPress

```php
// Rutas del sistema
ABSPATH                    // Ruta absolutal al directorio de WP (/var/www/html/)
WPINC                      // Directorio wp-includes
WP_CONTENT_DIR             // Ruta a wp-content/
WP_PLUGIN_DIR              // Ruta a wp-content/plugins/
TEMPLATEPATH               // Ruta al directorio del tema activo
STYLESHEETPATH             // Ruta al child theme

// URLs
home_url()                 // URL del sitio (homepage)
site_url()                 // URL de WordPress (puede diferir de home_url)
admin_url()                // URL del admin (/wp-admin/)
get_template_directory_uri() // URL del tema padre
get_stylesheet_directory_uri() // URL del child theme
content_url()              // URL de wp-content/
plugins_url()              // URL de wp-content/plugins/
wp_upload_dir()            // Array con rutas y URLs del directorio de uploads
```

---

## Acciones MCP Directas

| Tarea | MCP Tool | Parámetros |
|---|---|---|
| Listar todas las páginas del sitio | `wp_list_pages` | status="publish" |
| Ver configuración general | `wp_get_site_settings` | — |
| Buscar contenido por término | `wp_search_site` | term="keyword" |
| Listar categorías activas | `wp_list_categories` | hide_empty=true |
| Auditoría técnica completa | `wp_seo_site_audit` | auditType="technical" |
