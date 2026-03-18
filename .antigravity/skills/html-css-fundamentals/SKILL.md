---
name: html-css-fundamentals
description: HTML semántico, CSS moderno, responsive design, accesibilidad y convenciones para themes WordPress. Use when construyendo o revisando el frontend de páginas WordPress, diseñando layouts, o implementando estilos en un child theme.
---

# HTML & CSS Fundamentals

Guía de mejores prácticas para construir el frontend de sitios WordPress profesionales con HTML semántico, CSS moderno y diseño responsivo.

---

## Quick Start

Checklist de frontend para cualquier página WordPress:

```
[ ] ¿El HTML usa etiquetas semánticas (header, main, article, section, nav, footer)?
[ ] ¿Hay un único <h1> por página?
[ ] ¿Todas las imágenes tienen alt text descriptivo?
[ ] ¿El layout funciona en mobile (320px) y desktop (1440px)?
[ ] ¿Los colores cumplen contraste WCAG AA (ratio 4.5:1)?
[ ] ¿Los estilos están en el child theme, no inline o en el editor?
```

---

## HTML Semántico para WordPress

### Estructura base de una página

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php wp_title('|', true, 'right'); ?><?php bloginfo('name'); ?></title>
    <?php wp_head(); ?> <!-- NUNCA omitir: carga scripts, estilos y SEO -->
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<header role="banner">
    <nav role="navigation" aria-label="Navegación principal">
        <?php wp_nav_menu(['theme_location' => 'primary']); ?>
    </nav>
</header>

<main id="main" role="main">
    <?php /* El contenido va aquí */ ?>
</main>

<footer role="contentinfo">
    <?php /* Footer */ ?>
</footer>

<?php wp_footer(); ?> <!-- NUNCA omitir: carga jQuery y scripts de plugins -->
</body>
</html>
```

### Etiquetas semánticas correctas

| Elemento | Uso correcto |
|---|---|
| `<header>` | Encabezado de la página o de una sección |
| `<nav>` | Bloque de navegación |
| `<main>` | Contenido principal (único por página) |
| `<article>` | Contenido autocontenido (post, producto) |
| `<section>` | Sección temática con heading propio |
| `<aside>` | Sidebar o contenido complementario |
| `<footer>` | Pie de página o de sección |
| `<figure>` + `<figcaption>` | Imagen con leyenda |

---

## CSS Moderno para WordPress Themes

### Variables CSS (Custom Properties)

```css
/* En el child theme — style.css */
:root {
    /* Colores */
    --color-primary:    #1a1a2e;
    --color-secondary:  #e94560;
    --color-accent:     #f5a623;
    --color-bg:         #ffffff;
    --color-text:       #333333;
    --color-text-muted: #666666;

    /* Tipografía */
    --font-heading: 'Outfit', sans-serif;
    --font-body:    'Inter', sans-serif;
    --font-size-base: 1rem;      /* 16px */
    --line-height-base: 1.6;

    /* Espaciado */
    --space-xs:  0.25rem;   /* 4px */
    --space-sm:  0.5rem;    /* 8px */
    --space-md:  1rem;      /* 16px */
    --space-lg:  2rem;      /* 32px */
    --space-xl:  4rem;      /* 64px */

    /* Layout */
    --container-max: 1200px;
    --radius-sm: 4px;
    --radius-md: 8px;
    --radius-lg: 16px;

    /* Sombras */
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.12);
    --shadow-md: 0 4px 12px rgba(0,0,0,0.15);
    --shadow-lg: 0 8px 32px rgba(0,0,0,0.20);
}
```

### Grid Layout

```css
/* Grid de 12 columnas */
.container {
    max-width: var(--container-max);
    margin-inline: auto;
    padding-inline: var(--space-md);
}

/* Grid de contenido + sidebar */
.layout-content-sidebar {
    display: grid;
    grid-template-columns: 1fr 320px;
    gap: var(--space-lg);
}

/* Grid de tarjetas (auto-responsive) */
.grid-cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: var(--space-md);
}

/* Responsive: una columna en mobile */
@media (max-width: 768px) {
    .layout-content-sidebar {
        grid-template-columns: 1fr;
    }
}
```

### Flexbox para componentes

```css
.card {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    padding: var(--space-md);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-sm);
}

.nav-list {
    display: flex;
    align-items: center;
    gap: var(--space-md);
    list-style: none;
    margin: 0;
    padding: 0;
}
```

---

## Responsive Design

### Breakpoints estándar para WP

```css
/* Mobile first */
/* Base: 0px → 767px (mobile) */

@media (min-width: 768px) {
    /* Tablet */
}

@media (min-width: 1024px) {
    /* Desktop */
}

@media (min-width: 1280px) {
    /* Desktop grande */
}
```

### Imágenes responsivas en WordPress

```php
// En PHP — WordPress generate srcset automáticamente
the_post_thumbnail('large', ['loading' => 'lazy', 'alt' => get_the_title()]);

// En HTML custom
echo wp_get_attachment_image($attachment_id, 'large', false, [
    'loading' => 'lazy',
    'class'   => 'mi-imagen',
    'alt'     => 'Descripción descriptiva',
]);
```

```css
/* CSS para imágenes responsivas */
img {
    max-width: 100%;
    height: auto;
    display: block;
}
```

---

## Nomenclatura BEM

```css
/* Bloque */
.card { }

/* Elemento (doble guión bajo) */
.card__title { }
.card__image { }
.card__body { }
.card__footer { }

/* Modificador (doble guión) */
.card--featured { }
.card--horizontal { }
.card__title--large { }
```

---

## Accesibilidad (A11y)

```html
<!-- Skip link — permite saltar al contenido principal -->
<a href="#main" class="skip-link">Saltar al contenido</a>

<!-- Formulario accesible -->
<label for="email">Correo electrónico <span aria-hidden="true">*</span></label>
<input type="email" id="email" name="email" required aria-required="true">

<!-- Botón con icono -->
<button aria-label="Cerrar menú">
    <svg aria-hidden="true">...</svg>
</button>

<!-- Imagen decorativa (no informativa) -->
<img src="decoracion.png" alt="">

<!-- Imagen informativa -->
<img src="logo.png" alt="StreetCulto — Tienda de Streetwear">
```

---

## Integración de Fuentes Google en WordPress

```php
// En functions.php del child theme
add_action('wp_enqueue_scripts', 'cargar_fuentes_google');
function cargar_fuentes_google() {
    wp_enqueue_style(
        'google-fonts',
        'https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700&family=Inter:wght@400;500&display=swap',
        [],
        null
    );
}
```

---

## Acciones MCP Disponibles

| Necesidad | Acción MCP directa |
|---|---|
| Crear página con HTML estructurado | `wp_create_page(title="...", content="<HTML>", status="publish")` |
| Actualizar contenido HTML de página | `wp_update_page(id=ID, content="<HTML actualizado>")` |
| Ver HTML actual de una página | `wp_get_page(id=ID, include_content=true)` |
| Subir imagen al media library | `wp_upload_media(file_path="...", alt_text="...")` |
| Limpiar caché después de cambios CSS | `wp_cache_clear()` |

---

## Errores Comunes

```
❌ Usar <div> para todo → usar etiquetas semánticas según el contenido
❌ Múltiples <h1> en la misma página → solo uno por página
❌ Olvidar wp_head() o wp_footer() → los plugins no cargarán correctamente
❌ Estilos inline en el editor de WP → van en el child theme style.css
❌ Imágenes sin alt text → penalización SEO y accesibilidad
❌ px en breakpoints mezclados con rem → elige rem para consistencia
```
