<?php
/**
 * Snippets de WP_Query para WordPress
 * Archivo: shared/snippets/php/wp-query-patterns.php
 */

if (!defined('ABSPATH')) exit;

// ============================================================
// PATRÓN 1 — Query básica con loop
// ============================================================
function query_posts_basica($tipo = 'post', $cantidad = 10) {
    $query = new WP_Query([
        'post_type'      => $tipo,
        'post_status'    => 'publish',
        'posts_per_page' => $cantidad,
        'orderby'        => 'date',
        'order'          => 'DESC',
        'no_found_rows'  => true,  // Optimización: no calcular total
    ]);

    if ($query->have_posts()) {
        while ($query->have_posts()) {
            $query->the_post();
            echo '<article id="post-' . get_the_ID() . '" class="' . implode(' ', get_post_class()) . '">';
            echo '<h2><a href="' . get_the_permalink() . '">' . get_the_title() . '</a></h2>';
            echo '<p>' . get_the_excerpt() . '</p>';
            echo '</article>';
        }
        wp_reset_postdata(); // SIEMPRE después de WP_Query custom
    }
}

// ============================================================
// PATRÓN 2 — Query con filtros de categoría y meta
// ============================================================
function query_posts_destacados_por_categoria($categoria_slug, $cantidad = 6) {
    $args = [
        'post_type'      => 'post',
        'post_status'    => 'publish',
        'posts_per_page' => $cantidad,
        'category_name'  => $categoria_slug,
        'meta_query'     => [
            [
                'key'     => 'destacado',
                'value'   => '1',
                'compare' => '=',
            ],
        ],
        'orderby'        => 'meta_value_num',
        'meta_key'       => 'orden',
        'order'          => 'ASC',
    ];

    return new WP_Query($args);
}

// ============================================================
// PATRÓN 3 — Query con paginación
// ============================================================
function query_paginada($tipo = 'post', $por_pagina = 12) {
    $paged = max(1, get_query_var('paged'));

    $query = new WP_Query([
        'post_type'      => $tipo,
        'post_status'    => 'publish',
        'posts_per_page' => $por_pagina,
        'paged'          => $paged,
        // NO usar no_found_rows=true aquí — la paginación necesita el total
    ]);

    return $query;
}

// Para mostrar la paginación después:
// echo paginate_links(['total' => $query->max_num_pages, 'current' => $paged]);

// ============================================================
// PATRÓN 4 — Query por taxonomía custom (tax_query)
// ============================================================
function query_por_taxonomia_custom($taxonomia, $terminos_slugs, $tipo = 'post') {
    return new WP_Query([
        'post_type'      => $tipo,
        'post_status'    => 'publish',
        'posts_per_page' => 10,
        'tax_query'      => [
            [
                'taxonomy' => $taxonomia,
                'field'    => 'slug',
                'terms'    => (array) $terminos_slugs,
                'operator' => 'IN',
            ],
        ],
    ]);
}

// ============================================================
// PATRÓN 5 — Query ultra-optimizada (solo IDs)
// ============================================================
function obtener_ids_posts_recientes($tipo = 'post', $cantidad = 5) {
    $query = new WP_Query([
        'post_type'              => $tipo,
        'post_status'            => 'publish',
        'posts_per_page'         => $cantidad,
        'fields'                 => 'ids',   // Solo retorna IDs
        'no_found_rows'          => true,
        'update_post_meta_cache' => false,
        'update_post_term_cache' => false,
    ]);

    return $query->posts; // Array de IDs
}

// ============================================================
// PATRÓN 6 — Query con búsqueda y múltiples post types
// ============================================================
function buscar_contenido($termino) {
    return new WP_Query([
        'post_type'      => ['post', 'page', 'product'],
        'post_status'    => 'publish',
        's'              => sanitize_text_field($termino),
        'posts_per_page' => 20,
        'no_found_rows'  => true,
    ]);
}

// ============================================================
// PATRÓN 7 — Registrar CPT con todas las opciones
// ============================================================
add_action('init', 'registrar_cpt_catalogo');
function registrar_cpt_catalogo() {
    register_post_type('catalogo', [
        'label'             => 'Catálogo',
        'labels'            => [
            'name'               => 'Catálogo',
            'singular_name'      => 'Item',
            'add_new'            => 'Agregar Item',
            'add_new_item'       => 'Agregar Nuevo Item',
            'edit_item'          => 'Editar Item',
            'new_item'           => 'Nuevo Item',
            'view_item'          => 'Ver Item',
            'search_items'       => 'Buscar Items',
            'not_found'          => 'No se encontraron items',
            'not_found_in_trash' => 'No hay items en la papelera',
        ],
        'public'            => true,
        'has_archive'       => true,
        'supports'          => ['title', 'editor', 'thumbnail', 'excerpt', 'custom-fields'],
        'rewrite'           => ['slug' => 'catalogo', 'with_front' => false],
        'show_in_rest'      => true,   // Gutenberg + REST API
        'menu_icon'         => 'dashicons-grid-view',
        'menu_position'     => 5,
        'capability_type'   => 'post',
        'hierarchical'      => false,
    ]);
}
