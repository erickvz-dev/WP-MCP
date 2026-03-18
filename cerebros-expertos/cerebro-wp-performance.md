# Cerebro WordPress Performance

> Referencia técnica de optimización de performance para sitios WordPress. Cargarlo al diagnosticar velocidad, configurar caché, o mejorar Core Web Vitals.

---

## Stack de Caché en WordPress

```
Niveles de caché (de más rápido a más lento):

1. CDN Cache          → Cloudflare, BunnyCDN — fuera del servidor
2. Page Cache         → Archivos HTML estáticos servidos antes de PHP
3. Object Cache       → Redis/Memcached — cache de queries y objetos WP
4. Database Cache     → MySQL query cache (config del servidor)
5. Opcode Cache       → OPcache de PHP — compilación de PHP en memoria
6. Browser Cache      → Cache-Control headers en assets estáticos
```

---

## Acciones MCP de Performance

```
Diagnóstico completo:
  wp_performance_stats(category="all", format="detailed")
  wp_performance_alerts(severity="warning")
  wp_performance_benchmark(category="all", includeRecommendations=true)

Historial y tendencias:
  wp_performance_history(timeframe="24h", metrics=["responseTime","cacheHitRate"])

Plan de optimización:
  wp_performance_optimize(focus="speed", priority="quick_wins", includeROI=true)

Exportar reporte:
  wp_performance_export(format="summary", timeRange="7d")

Gestión de caché:
  wp_cache_clear()            → limpiar todo
  wp_cache_clear(pattern="posts")  → limpiar solo posts
  wp_cache_warm()             → pre-calentar caché
  wp_cache_stats()            → estadísticas actuales
  wp_cache_info()             → configuración activa
```

---

## Transients — Caché de Datos en WP

```php
// Guardar resultado costoso en caché (12 horas)
function obtener_posts_destacados() {
    $clave = 'posts_destacados_v1';

    // Intentar leer del caché primero
    $cached = get_transient($clave);
    if ($cached !== false) return $cached;

    // Calcular (operación costosa)
    $posts = get_posts([
        'numberposts' => 10,
        'meta_key'    => 'destacado',
        'meta_value'  => '1',
    ]);

    // Guardar en caché
    set_transient($clave, $posts, 12 * HOUR_IN_SECONDS);
    return $posts;
}

// Invalidar al actualizar contenido
add_action('save_post', function() {
    delete_transient('posts_destacados_v1');
});

// Constantes de tiempo disponibles
MINUTE_IN_SECONDS  // 60
HOUR_IN_SECONDS    // 3600
DAY_IN_SECONDS     // 86400
WEEK_IN_SECONDS    // 604800
MONTH_IN_SECONDS   // 2592000
YEAR_IN_SECONDS    // 31536000
```

---

## WP_Query Optimizado

```php
// Query lenta (carga TODO)
$query = new WP_Query(['post_type' => 'post']);

// Query optimizada para listados
$query = new WP_Query([
    'post_type'              => 'post',
    'posts_per_page'         => 10,
    'no_found_rows'          => true,     // No calcular total — más rápido
    'update_post_meta_cache' => false,    // No pre-cargar meta si no la usas
    'update_post_term_cache' => false,    // No pre-cargar taxonomías si no las usas
    'fields'                 => 'ids',   // Solo IDs si solo necesitas IDs
]);

// Para paginación (necesitas total) — no usar no_found_rows
$query = new WP_Query([
    'posts_per_page' => 10,
    'paged'          => max(1, get_query_var('paged')),
]);

// Contar posts sin cargar campos completos
$count = $wpdb->get_var("SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_status = 'publish' AND post_type = 'post'");
```

---

## Enqueue Optimizado de Assets

```php
// Solo cargar script cuando se necesita
add_action('wp_enqueue_scripts', 'enqueue_scripts_condicional');
function enqueue_scripts_condicional() {

    // Solo en páginas de WooCommerce
    if (is_woocommerce() || is_cart() || is_checkout()) {
        wp_enqueue_script('mi-script-wc', get_stylesheet_directory_uri() . '/js/wc.js', ['jquery'], '1.0', true);
    }

    // Solo en la home
    if (is_front_page()) {
        wp_enqueue_script('mi-script-home', get_stylesheet_directory_uri() . '/js/home.js', [], '1.0', true);
    }

    // Solo en single posts
    if (is_singular('post')) {
        wp_enqueue_style('mi-article-styles', get_stylesheet_directory_uri() . '/css/article.css');
    }
}
```

---

## Optimización de Base de Datos

```php
// Limpiar datos huérfanos periódicamente
global $wpdb;

// Eliminar revisiones de posts viejas (> 30 días)
$wpdb->query("
    DELETE p, pm
    FROM {$wpdb->posts} p
    LEFT JOIN {$wpdb->postmeta} pm ON pm.post_id = p.ID
    WHERE p.post_type = 'revision'
    AND p.post_modified < DATE_SUB(NOW(), INTERVAL 30 DAY)
");

// Eliminar transients expirados manualmente
$wpdb->query("
    DELETE a, b FROM {$wpdb->options} a, {$wpdb->options} b
    WHERE a.option_name LIKE '%_transient_%'
    AND a.option_name NOT LIKE '%_transient_timeout_%'
    AND b.option_name = CONCAT( '_transient_timeout_', SUBSTRING( a.option_name, 12 ) )
    AND b.option_value < UNIX_TIMESTAMP()
");
```

---

## Core Web Vitals — Plan de Acción

| Métrica | Meta | Diagnóstico | Fix más común en WP |
|---|---|---|---|
| LCP | < 2.5s | PageSpeed Insights | Comprimir imagen hero, page cache, preconnect a fonts |
| CLS | < 0.1 | Chrome DevTools | width+height en <img>, evitar ads sin dimensiones fijas |
| INP | < 200ms | Chrome DevTools | Defer JS no crítico, reducir event listeners |
| TTFB | < 600ms | WebPageTest | Activar page cache, Redis/Memcached, PHP 8.x |

### Preload de recursos críticos

```php
add_action('wp_head', 'preload_recursos_criticos', 1);
function preload_recursos_criticos() {
    if (!is_front_page()) return;

    // Preload de la imagen LCP
    $hero_id  = get_theme_mod('hero_imagen_id');
    $hero_url = wp_get_attachment_image_url($hero_id, 'large');
    if ($hero_url) {
        echo '<link rel="preload" as="image" href="' . esc_url($hero_url) . '">' . "\n";
    }

    // Preconnect a Google Fonts
    echo '<link rel="preconnect" href="https://fonts.googleapis.com">' . "\n";
    echo '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' . "\n";
}
```
