---
name: php-wordpress-dev
description: Desarrollo PHP en contexto WordPress — functions.php, hooks, sanitización, child themes, plugins custom, WP_Query avanzado. Use when escribiendo código PHP para WordPress, creando funcionalidad custom, o modificando comportamiento del tema o de plugins.
---

# PHP en WordPress

Guía técnica para escribir PHP correcto, seguro y mantenible dentro del ecosistema WordPress.

---

## Quick Start

Antes de agregar código PHP en WordPress:

```
[ ] ¿Va en el child theme (functions.php) o en un plugin custom?
    → Funcionalidad ligada al tema → child theme
    → Funcionalidad independiente del tema → plugin

[ ] ¿El código sanitiza inputs y escapa outputs?
    → sanitize_*() al guardar datos
    → esc_*() al mostrar datos

[ ] ¿Usa hooks correctamente?
    → add_action() para ejecutar código
    → add_filter() para modificar valores

[ ] ¿Verifica capacidades y nonces en formularios?
    → current_user_can('capability')
    → wp_verify_nonce($nonce, 'action_name')
```

---

## Estructura del Child Theme

```
mi-child-theme/
├── style.css        ← OBLIGATORIO: header con Template:
├── functions.php    ← Hooks, funciones, enqueue scripts
├── screenshot.png   ← Opcional: vista previa en admin
├── single.php       ← Override de template de post
├── page.php         ← Override de template de página
├── header.php       ← Override del header
├── footer.php       ← Override del footer
└── template-parts/  ← Partes reutilizables
    └── content.php
```

### style.css mínimo

```css
/*
Theme Name:   Mi Child Theme
Template:     nombre-del-tema-padre
Description:  Child theme de [Nombre del Padre]
Version:      1.0.0
*/

/* Importar estilos del padre (alternativa a enqueue en functions.php) */
@import url("../nombre-del-tema-padre/style.css");
```

### functions.php — Cargar estilos correctamente

```php
<?php
// Siempre con guard de seguridad
if (!defined('ABSPATH')) exit;

add_action('wp_enqueue_scripts', 'childtheme_enqueue_styles');
function childtheme_enqueue_styles() {
    // Cargar CSS del padre
    wp_enqueue_style(
        'parent-style',
        get_template_directory_uri() . '/style.css'
    );
    // Cargar CSS del hijo (depende del padre)
    wp_enqueue_style(
        'child-style',
        get_stylesheet_uri(),
        ['parent-style'],
        wp_get_theme()->get('Version')
    );
}
```

---

## Funciones de Contenido Más Usadas

```php
// Dentro del Loop
get_the_ID()              // ID del post actual
get_the_title()           // Título
get_the_permalink()       // URL
get_the_content()         // Contenido (con filtros)
get_the_excerpt()         // Extracto
get_the_date('d/m/Y')    // Fecha formateada
get_the_author()          // Nombre del autor
get_the_category_list()   // Lista de categorías

// Imágenes
get_the_post_thumbnail_url($id, 'large')
get_the_post_thumbnail($id, 'medium', ['alt' => '...'])
has_post_thumbnail($id)

// Post meta
get_post_meta($post_id, 'campo_meta', true)
update_post_meta($post_id, 'campo_meta', $valor)
delete_post_meta($post_id, 'campo_meta')

// Opciones
get_option('nombre_opcion', 'default')
update_option('nombre_opcion', $valor)
```

---

## Sanitización y Escape — Seguridad Obligatoria

### Al guardar datos (sanitize)

```php
// Texto sin HTML
$texto = sanitize_text_field($_POST['campo']);

// Email
$email = sanitize_email($_POST['email']);

// URL
$url = esc_url_raw($_POST['url']);

// Entero
$numero = absint($_POST['cantidad']);

// HTML (permitir algunas etiquetas)
$html = wp_kses_post($_POST['descripcion']);    // Mismo que el editor
$html = wp_kses($_POST['texto'], [              // Custom whitelist
    'p'      => [],
    'strong' => [],
    'em'     => [],
    'a'      => ['href' => [], 'title' => []],
]);
```

### Al mostrar datos (escape)

```php
// En HTML general
echo esc_html($variable);

// En atributos HTML
echo '<input value="' . esc_attr($variable) . '">';

// En URLs
echo '<a href="' . esc_url($url) . '">';

// En JavaScript
echo '<script>var x = ' . wp_json_encode($datos) . ';</script>';

// En SQL (usar wpdb)
global $wpdb;
$result = $wpdb->get_results(
    $wpdb->prepare("SELECT * FROM {$wpdb->posts} WHERE ID = %d", $id)
);
```

---

## Nonces — Protección de Formularios

```php
// Generar nonce en formulario
wp_nonce_field('guardar_perfil_action', 'guardar_perfil_nonce');

// Verificar nonce al procesar
if (!isset($_POST['guardar_perfil_nonce']) ||
    !wp_verify_nonce($_POST['guardar_perfil_nonce'], 'guardar_perfil_action')) {
    wp_die('Solicitud no válida');
}

// Verificar capacidad del usuario
if (!current_user_can('edit_posts')) {
    wp_die('No tienes permiso');
}
```

---

## Registrar CPT y Taxonomías

```php
add_action('init', 'registrar_cpts_custom');
function registrar_cpts_custom() {

    // Custom Post Type
    register_post_type('portafolio', [
        'label'         => 'Portafolio',
        'labels'        => [
            'name'          => 'Portafolio',
            'singular_name' => 'Proyecto',
            'add_new_item'  => 'Agregar Proyecto',
        ],
        'public'        => true,
        'has_archive'   => true,
        'supports'      => ['title', 'editor', 'thumbnail', 'excerpt', 'custom-fields'],
        'rewrite'       => ['slug' => 'portafolio'],
        'show_in_rest'  => true,   // Necesario para Gutenberg
        'menu_icon'     => 'dashicons-portfolio',
    ]);

    // Taxonomía custom
    register_taxonomy('tipo-proyecto', 'portafolio', [
        'label'         => 'Tipo de Proyecto',
        'hierarchical'  => true,    // true = como categorías, false = como tags
        'show_in_rest'  => true,
        'rewrite'       => ['slug' => 'tipo-proyecto'],
    ]);
}
```

---

## AJAX en WordPress

```php
// Registrar el handler AJAX (en functions.php)
add_action('wp_ajax_mi_accion',        'handler_ajax_mi_accion'); // Usuarios logueados
add_action('wp_ajax_nopriv_mi_accion', 'handler_ajax_mi_accion'); // Usuarios anónimos

function handler_ajax_mi_accion() {
    // Verificar nonce
    check_ajax_referer('mi_accion_nonce', 'nonce');

    // Verificar capacidad
    if (!current_user_can('read')) {
        wp_send_json_error(['mensaje' => 'Sin permiso'], 403);
    }

    // Procesar
    $dato = sanitize_text_field($_POST['dato']);
    $resultado = ['procesado' => true, 'dato' => $dato];

    wp_send_json_success($resultado);
    // wp_die() es automático con wp_send_json_*
}

// Pasar datos a JS (en enqueue)
wp_localize_script('mi-script', 'miAjax', [
    'url'   => admin_url('admin-ajax.php'),
    'nonce' => wp_create_nonce('mi_accion_nonce'),
]);
```

---

## $wpdb — Consultas Personalizadas

```php
global $wpdb;

// SELECT con prepare (obligatorio para evitar SQL injection)
$posts = $wpdb->get_results(
    $wpdb->prepare(
        "SELECT ID, post_title FROM {$wpdb->posts} WHERE post_status = %s LIMIT %d",
        'publish',
        10
    )
);

// INSERT
$wpdb->insert(
    $wpdb->prefix . 'mi_tabla',
    ['campo1' => $valor1, 'campo2' => $valor2],
    ['%s', '%d']
);

// UPDATE
$wpdb->update(
    $wpdb->prefix . 'mi_tabla',
    ['campo1' => 'nuevo_valor'],
    ['ID' => $id],
    ['%s'],
    ['%d']
);
```

---

## Acciones MCP Disponibles

Las siguientes acciones ejecutan código WordPress directamente sin escribir PHP:

| Necesidad | Acción MCP directa |
|---|---|
| Crear post con categorías y tags | `wp_create_post(title, content, categories, tags, status)` |
| Leer metadatos actuales de un post | `wp_get_post(id, include_content=true)` |
| Actualizar contenido de página | `wp_update_page(id, content, status)` |
| Gestionar taxonomías | `wp_create_category`, `wp_create_tag`, `wp_list_categories` |
| Gestionar usuarios y roles | `wp_create_user`, `wp_list_users(roles=[...])` |

---

## Errores Comunes

```
❌ Olvidar wp_reset_postdata() → la query global queda corrupta
❌ Mostrar $_POST sin sanitizar → vulnerabilidad XSS / SQL injection
❌ Hardcodear URLs → usar home_url(), get_template_directory_uri()
❌ Código en el tema padre (no child theme) → se pierde al actualizar
❌ Olvidar show_in_rest=true en CPT → bloquea Gutenberg y REST API
❌ Nonces sin verificar en formularios admin → CSRF vulnerability
```
