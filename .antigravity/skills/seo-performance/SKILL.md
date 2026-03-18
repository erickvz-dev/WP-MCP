---
name: seo-performance
description: SEO técnico y performance en WordPress — meta tags, schema markup, Core Web Vitals, optimización de imágenes, Yoast/RankMath API, auditorías. Use when publicando contenido nuevo, auditando el sitio para SEO, optimizando velocidad de carga, o configurando schema markup.
---

# SEO & Performance

Guía de optimización SEO y performance para sitios WordPress, con acciones directas via MCP para la mayoría de tareas.

---

## Quick Start — SEO

```
Paso 1: wp_seo_test_integration → verificar qué plugin SEO está activo
Paso 2: wp_seo_site_audit(auditType="full") → visión general
Paso 3: Por cada post/página nueva:
  - wp_seo_analyze_content(postId, focusKeywords=[...])
  - wp_seo_generate_metadata(postId, focusKeyword="...")
  - wp_seo_suggest_internal_links(postId)
```

---

## Acciones MCP Disponibles — SEO (Directo)

| Necesidad | Tool MCP | Parámetros clave |
|---|---|---|
| Ver qué plugin SEO está instalado | `wp_seo_test_integration` | checkPlugins=true |
| Auditoría SEO completa del sitio | `wp_seo_site_audit` | auditType="full" |
| Análisis SEO de un post | `wp_seo_analyze_content` | postId, focusKeywords=["..."] |
| Generar title + meta description | `wp_seo_generate_metadata` | postId, focusKeyword="...", title, description |
| Generar schema JSON-LD | `wp_seo_generate_schema` | postId, schemaType="Article" |
| Investigar keywords | `wp_seo_keyword_research` | seedKeyword="...", maxResults=20 |
| Sugerir enlaces internos | `wp_seo_suggest_internal_links` | postId, maxSuggestions=5 |
| Actualizar SEO metadata en lote | `wp_seo_bulk_update_metadata` | postIds=[1,2,3], updates={...} |
| Ver metadata SEO actual | `wp_seo_get_live_data` | postId |
| Trackear posición en SERPs | `wp_seo_track_serp` | keywords=["..."], searchEngine="google" |

---

## Checklist SEO para Contenido Nuevo

```
Al publicar una entrada o página:

[ ] wp_seo_keyword_research(seedKeyword="tema") → elegir keyword principal
[ ] Contenido tiene ≥300 palabras
[ ] Keyword principal aparece en:
    [ ] Título H1
    [ ] Primeros 100 caracteres del contenido
    [ ] Al menos 2 párrafos del cuerpo
    [ ] Meta description (≤155 caracteres)
    [ ] Alt text de la imagen principal
[ ] wp_seo_generate_metadata(postId, focusKeyword="...") → title + meta desc
[ ] wp_seo_suggest_internal_links(postId) → agregar 2-3 enlaces internos
[ ] wp_seo_analyze_content(postId) → score verde (≥70)
[ ] Imagen principal ≤200KB y con alt text descriptivo
[ ] URL amigable y corta (slug en slug correcto)
[ ] wp_cache_clear() → invalidar caché
```

---

## Schema Markup — Tipos Más Usados

```
wp_seo_generate_schema(postId, schemaType="Article")        → Blog posts
wp_seo_generate_schema(postId, schemaType="Product")        → Productos WooCommerce
wp_seo_generate_schema(postId, schemaType="FAQ")            → Páginas de FAQ
wp_seo_generate_schema(postId, schemaType="LocalBusiness")  → Negocio local
wp_seo_generate_schema(postId, schemaType="HowTo")          → Tutoriales
wp_seo_generate_schema(postId, schemaType="Review")         → Reseñas
wp_seo_generate_schema(postId, schemaType="Event")          → Eventos
```

---

## Meta Tags SEO sin Plugin (PHP)

```php
// En functions.php — solo si NO hay plugin SEO activo
add_action('wp_head', 'meta_tags_seo_manual', 1);
function meta_tags_seo_manual() {
    if (is_singular()) {
        $post    = get_queried_object();
        $excerpt = wp_strip_all_tags(get_the_excerpt($post));
        $excerpt = mb_substr($excerpt, 0, 155);
        echo '<meta name="description" content="' . esc_attr($excerpt) . '">' . "\n";
        echo '<meta property="og:title" content="' . esc_attr(get_the_title()) . '">' . "\n";
        echo '<meta property="og:description" content="' . esc_attr($excerpt) . '">' . "\n";
        if (has_post_thumbnail()) {
            $img_url = get_the_post_thumbnail_url($post, 'large');
            echo '<meta property="og:image" content="' . esc_url($img_url) . '">' . "\n";
        }
        echo '<meta property="og:url" content="' . esc_url(get_permalink()) . '">' . "\n";
        echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
    }
}
```

---

## Acciones MCP Disponibles — Performance

| Necesidad | Tool MCP |
|---|---|
| Ver métricas actuales del sitio | `wp_performance_stats(category="overview")` |
| Ver alertas de performance | `wp_performance_alerts(severity="warning")` |
| Comparar con benchmarks industria | `wp_performance_benchmark(category="all")` |
| Ver historial de métricas | `wp_performance_history(timeframe="24h")` |
| Recomendaciones de optimización | `wp_performance_optimize(focus="speed", priority="quick_wins")` |
| Exportar reporte de performance | `wp_performance_export(format="summary")` |
| Limpiar caché | `wp_cache_clear()` |
| Pre-calentar caché | `wp_cache_warm()` |
| Ver estado del caché | `wp_cache_info()` |
| Estadísticas de caché | `wp_cache_stats()` |

---

## Core Web Vitals — Qué Son y Cómo Mejorarlos

| Métrica | Qué mide | Objetivo | Cómo mejorar en WP |
|---|---|---|---|
| **LCP** (Largest Contentful Paint) | Tiempo que tarda el elemento más grande en cargar | <2.5s | Optimizar imagen hero, preload fonts, caché de página |
| **CLS** (Cumulative Layout Shift) | Estabilidad visual | <0.1 | Dimensiones explícitas en img/iframe, evitar ads que cambian altura |
| **FID/INP** (Interaction to Next Paint) | Responsividad a inputs | <200ms | Reducir JS bloqueante, defer scripts no críticos, usar lazy loading |

### Optimizaciones rápidas en WordPress

```php
// Lazy loading a todas las imágenes
add_filter('wp_lazy_loading_enabled', '__return_true');

// Quitar emojis (reduce JS innecesario)
add_action('init', function() {
    remove_action('wp_head', 'print_emoji_detection_script', 7);
    remove_action('wp_print_styles', 'print_emoji_styles');
});

// Quitar query strings de assets estáticos (mejor caché CDN)
add_filter('style_loader_src', 'quitar_query_strings_assets', 10, 2);
add_filter('script_loader_src', 'quitar_query_strings_assets', 10, 2);
function quitar_query_strings_assets($src, $handle) {
    if (strpos($src, '?ver=')) {
        $src = remove_query_arg('ver', $src);
    }
    return $src;
}
```

---

## Optimización de Imágenes

```
Formato correcto por caso de uso:
- Fotos/productos:  WebP (70-80% calidad) → fallback JPEG
- Logos/iconos:     SVG (vectorial, 0KB)
- Screenshots:      PNG (sin pérdida)
- Animaciones:      WebP animado o video MP4 (NO GIF)

Herramienta en WordPress:
- Plugin: Smush, ShortPixel, o Imagify → auto-optimize al subir
- MCP: wp_upload_media → la imagen se sube, luego optimizar con plugin

Tamaños WordPress estándar:
- thumbnail:  150x150 (crop)
- medium:     300x300 (max)
- large:      1024x1024 (max)
- full:       original

Tamaño recomendado para hero: max 250KB en WebP
```

---

## Errores Comunes de SEO en WordPress

```
❌ Usar el editor para escribir el meta description
  → El meta desc va en el plugin SEO (Yoast/RankMath), no en el contenido

❌ Slug con palabras vacías: /como-puedo-hacer-que-mi-sitio-sea-mejor/
  → Slug corto y descriptivo: /mejorar-seo-wordpress/

❌ Imágenes sin alt text
  → wp_update_media(id, alt_text="descripción con keyword") via MCP

❌ Múltiples H1 en la misma página
  → Solo el título del post es H1; secciones usan H2/H3

❌ Páginas sin schema markup
  → wp_seo_generate_schema(postId, schemaType="Article") para todos los posts

❌ Publicar sin revisar el análisis SEO
  → Siempre wp_seo_analyze_content(postId) antes de wp_cache_clear()
```
