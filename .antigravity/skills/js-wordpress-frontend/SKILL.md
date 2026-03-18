---
name: js-wordpress-frontend
description: JavaScript en WordPress — wp_enqueue_script, Gutenberg blocks, AJAX con admin-ajax.php y REST API, vanilla JS y jQuery en contexto WP. Use when implementando comportamiento interactivo en el frontend, creando bloques Gutenberg, o conectando el frontend con la REST API de WordPress.
---

# JavaScript en WordPress

Guía para integrar JavaScript correctamente en WordPress, desde enqueue hasta bloques Gutenberg y llamadas a la REST API.

---

## Quick Start

```
[ ] ¿Es JS del tema (interactividad, menús, sliders)?
    → wp_enqueue_script en functions.php con handle único

[ ] ¿Necesita datos del servidor (userId, URLs, nonces)?
    → wp_localize_script o wp_add_inline_script

[ ] ¿Es AJAX?
    → REST API /wp-json/ si el endpoint existe
    → admin-ajax.php si necesitas hooks de WP desde PHP

[ ] ¿Es un bloque Gutenberg?
    → register_block_type + block.json + edit/save en JS
```

---

## Enqueue Correcto de Scripts

```php
add_action('wp_enqueue_scripts', 'mi_tema_enqueue_scripts');
function mi_tema_enqueue_scripts() {

    // Script básico
    wp_enqueue_script(
        'mi-script',                                   // Handle único
        get_stylesheet_directory_uri() . '/js/main.js', // URL
        ['jquery'],                                    // Dependencias
        wp_get_theme()->get('Version'),                // Versión (para cache bust)
        true                                           // En footer (recomendado)
    );

    // Pasar datos PHP → JS
    wp_localize_script('mi-script', 'miConfig', [
        'ajaxUrl'  => admin_url('admin-ajax.php'),
        'restUrl'  => rest_url('wp/v2/'),
        'nonce'    => wp_create_nonce('wp_rest'),
        'userId'   => get_current_user_id(),
        'isLoggedIn' => is_user_logged_in(),
        'siteUrl'  => home_url(),
    ]);
}

// Scripts solo en admin
add_action('admin_enqueue_scripts', 'mi_admin_script', 10, 1);
function mi_admin_script($hook) {
    if ($hook !== 'toplevel_page_mi-plugin') return; // Solo en mi página
    wp_enqueue_script('mi-admin-script', plugin_dir_url(__FILE__) . 'admin.js', [], '1.0', true);
}
```

---

## AJAX con admin-ajax.php

### Lado del servidor (PHP)

```php
// Registrar action (en functions.php o plugin)
add_action('wp_ajax_buscar_productos',        'ajax_buscar_productos');
add_action('wp_ajax_nopriv_buscar_productos', 'ajax_buscar_productos');

function ajax_buscar_productos() {
    check_ajax_referer('buscar_nonce', 'nonce'); // Validar nonce

    $termino = sanitize_text_field($_POST['termino'] ?? '');

    $posts = get_posts([
        's'         => $termino,
        'post_type' => 'post',
        'numberposts' => 10,
    ]);

    $resultado = array_map(fn($p) => [
        'id'    => $p->ID,
        'title' => $p->post_title,
        'url'   => get_permalink($p->ID),
    ], $posts);

    wp_send_json_success($resultado);
}
```

### Lado del cliente (JS)

```javascript
// Usando Fetch API (moderno)
async function buscarProductos(termino) {
    const formData = new FormData();
    formData.append('action', 'buscar_productos');  // Nombre del wp_ajax_*
    formData.append('nonce',  miConfig.nonce);
    formData.append('termino', termino);

    try {
        const res = await fetch(miConfig.ajaxUrl, {
            method: 'POST',
            body:   formData,
        });
        const data = await res.json();

        if (data.success) {
            console.log(data.data); // Array de productos
        } else {
            console.error('Error:', data.data);
        }
    } catch (err) {
        console.error('Error de red:', err);
    }
}
```

---

## REST API de WordPress desde JS

```javascript
// GET — Obtener posts (no requiere auth)
async function obtenerPosts() {
    const res = await fetch(`${miConfig.restUrl}posts?per_page=5&_fields=id,title,link`);
    const posts = await res.json();
    return posts;
}

// POST — Crear post (requiere auth con nonce)
async function crearPost(titulo, contenido) {
    const res = await fetch(`${miConfig.restUrl}posts`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-WP-Nonce':   miConfig.nonce,  // Nonce de wp_rest
        },
        body: JSON.stringify({
            title:   titulo,
            content: contenido,
            status:  'draft',
        }),
    });
    return await res.json();
}

// GET — Datos del usuario actual
async function usuarioActual() {
    const res = await fetch(`${miConfig.restUrl}users/me`, {
        headers: { 'X-WP-Nonce': miConfig.nonce },
    });
    return await res.json();
}
```

---

## Gutenberg Blocks — Estructura Básica

### block.json

```json
{
    "$schema": "https://schemas.wp.org/trunk/block.json",
    "apiVersion": 3,
    "name": "mi-plugin/tarjeta-producto",
    "title": "Tarjeta de Producto",
    "category": "widgets",
    "description": "Muestra una tarjeta de producto destacada.",
    "supports": {
        "html": false,
        "color": { "background": true, "text": true }
    },
    "attributes": {
        "titulo": { "type": "string", "default": "Mi Producto" },
        "precio": { "type": "number", "default": 0 },
        "imagenId": { "type": "number" }
    },
    "editorScript": "file:./index.js",
    "editorStyle":  "file:./editor.css",
    "style":        "file:./style.css"
}
```

### Componente Edit (index.js)

```javascript
import { useBlockProps, InspectorControls, RichText, MediaUpload } from '@wordpress/block-editor';
import { PanelBody, TextControl, Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

export default function Edit({ attributes, setAttributes }) {
    const { titulo, precio, imagenId } = attributes;
    const blockProps = useBlockProps({ className: 'tarjeta-producto' });

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Configuración', 'mi-plugin')}>
                    <TextControl
                        label={__('Precio', 'mi-plugin')}
                        type="number"
                        value={precio}
                        onChange={(val) => setAttributes({ precio: Number(val) })}
                    />
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <RichText
                    tagName="h3"
                    value={titulo}
                    onChange={(val) => setAttributes({ titulo: val })}
                    placeholder={__('Título del producto...', 'mi-plugin')}
                />
                <MediaUpload
                    onSelect={(media) => setAttributes({ imagenId: media.id })}
                    allowedTypes={['image']}
                    render={({ open }) => (
                        <Button onClick={open}>
                            {imagenId ? __('Cambiar imagen') : __('Seleccionar imagen')}
                        </Button>
                    )}
                />
            </div>
        </>
    );
}
```

### Registrar el bloque (PHP)

```php
add_action('init', 'registrar_mi_bloque');
function registrar_mi_bloque() {
    register_block_type(__DIR__ . '/build');
}
```

---

## Manejo de jQuery en WordPress

```javascript
// jQuery en WordPress — siempre con noConflict
(function($) {
    'use strict';

    $(document).ready(function() {
        // Tu código jQuery aquí
        $('.mi-boton').on('click', function(e) {
            e.preventDefault();
            // ...
        });
    });

})(jQuery);

// O con el patrón moderno (sin jQuery cuando sea posible)
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.mi-boton').forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
        });
    });
});
```

---

## Acciones MCP Disponibles

| Necesidad | Acción MCP directa |
|---|---|
| Crear página con JS embebido | `wp_create_page(title, content="<script>...</script>", status)` |
| Actualizar página con interactividad | `wp_update_page(id, content)` |
| Ver contenido actual de una página | `wp_get_page(id, include_content=true)` |
| Subir assets JS como medio | `wp_upload_media(file_path)` |
| Limpiar caché tras cambios JS | `wp_cache_clear()` |

---

## Errores Comunes

```
❌ Cargar script sin registrar dependencias → jQuery no disponible al ejecutar
  → Siempre declarar ['jquery'] en el array de dependencias si se usa jQuery

❌ wp_enqueue_script con false en el último parámetro (head)
  → Siempre usar true (footer) para no bloquear el render

❌ Acceder a variables PHP en JS sin wp_localize_script
  → Definir variables con wp_localize_script, no con echo directo en <script>

❌ REST API sin nonce → Error 403 en acciones que requieren auth
  → Incluir X-WP-Nonce: miConfig.nonce en todos los headers de POST/PUT/DELETE

❌ Block sin show_in_rest en el CPT asociado → bloque no funciona en Gutenberg
  → register_post_type con 'show_in_rest' => true
```
