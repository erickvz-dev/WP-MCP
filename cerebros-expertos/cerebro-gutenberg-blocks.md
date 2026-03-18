# Cerebro Gutenberg Blocks

> Especificación técnica para desarrollar bloques Gutenberg custom en WordPress. Cargarlo cuando se crean bloques, se modifica el editor, o se trabaja con la API de bloques.

---

## ¿Cuándo desarrollar un bloque Gutenberg?

```
✅ Desarrollar bloque cuando:
- El contenido tiene estructura visual compleja (tarjeta, hero, galería custom)
- El cliente necesita editar componentes visuales sin tocar código
- El componente se reutiliza en múltiples páginas

❌ NO desarrollar bloque cuando:
- El shortcode o HTML simple es suficiente
- El contenido es solo texto/imagen (los bloques core son suficientes)
- El componente es solo de backend/PHP
```

---

## Estructura de un Plugin de Bloque

```
mi-bloque/
├── block.json              ← Metadata del bloque (REQUERIDO)
├── mi-bloque.php           ← Plugin PHP principal
├── src/
│   ├── index.js            ← Punto de entrada (edit + save)
│   ├── edit.js             ← Componente de edición (en el editor)
│   ├── save.js             ← HTML que se guarda en DB
│   ├── editor.scss         ← Estilos solo en el editor
│   └── style.scss          ← Estilos en editor Y frontend
├── build/                  ← Generado por @wordpress/scripts
│   ├── index.js
│   ├── index.asset.php
│   ├── style-index.css
│   └── editor.css
└── package.json
```

---

## block.json Completo

```json
{
    "$schema": "https://schemas.wp.org/trunk/block.json",
    "apiVersion": 3,
    "name": "mi-plugin/tarjeta-hero",
    "title": "Tarjeta Hero",
    "category": "design",
    "icon": "cover-image",
    "description": "Sección hero con imagen de fondo, título y CTA.",
    "keywords": ["hero", "banner", "destacado"],
    "version": "1.0.0",
    "textdomain": "mi-plugin",
    "supports": {
        "html": false,
        "align": ["wide", "full"],
        "color": {
            "background": true,
            "text": true,
            "gradients": true
        },
        "spacing": {
            "margin": true,
            "padding": true
        },
        "typography": {
            "fontSize": true,
            "lineHeight": true
        }
    },
    "attributes": {
        "titulo": {
            "type": "string",
            "default": ""
        },
        "subtitulo": {
            "type": "string",
            "default": ""
        },
        "imagenId": {
            "type": "number",
            "default": 0
        },
        "imagenUrl": {
            "type": "string",
            "default": ""
        },
        "urlCta": {
            "type": "string",
            "default": "#"
        },
        "textoCta": {
            "type": "string",
            "default": "Ver más"
        },
        "alineacion": {
            "type": "string",
            "enum": ["left", "center", "right"],
            "default": "center"
        }
    },
    "editorScript": "file:./build/index.js",
    "editorStyle":  "file:./build/editor.css",
    "style":        "file:./build/style-index.css"
}
```

---

## Componente Edit Completo (edit.js)

```javascript
import {
    useBlockProps,
    InspectorControls,
    RichText,
    MediaUploadCheck,
    MediaUpload,
    URLInput
} from '@wordpress/block-editor';
import {
    PanelBody,
    Button,
    SelectControl,
    __experimentalInputControl as InputControl
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';

export default function Edit({ attributes, setAttributes }) {
    const { titulo, subtitulo, imagenId, imagenUrl, urlCta, textoCta, alineacion } = attributes;

    const blockProps = useBlockProps({
        className: `hero-bloque alineacion-${alineacion}`,
        style: imagenUrl ? {
            backgroundImage: `url(${imagenUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        } : {},
    });

    return (
        <>
            {/* Panel de configuración lateral */}
            <InspectorControls>
                <PanelBody title={__('Imagen de fondo', 'mi-plugin')}>
                    <MediaUploadCheck>
                        <MediaUpload
                            onSelect={(media) => setAttributes({
                                imagenId: media.id,
                                imagenUrl: media.sizes?.large?.url || media.url,
                            })}
                            allowedTypes={['image']}
                            value={imagenId}
                            render={({ open }) => (
                                <Button onClick={open} variant="secondary">
                                    {imagenId ? __('Cambiar imagen') : __('Seleccionar imagen')}
                                </Button>
                            )}
                        />
                    </MediaUploadCheck>
                    {imagenId && (
                        <Button
                            onClick={() => setAttributes({ imagenId: 0, imagenUrl: '' })}
                            variant="link"
                            isDestructive
                        >
                            {__('Eliminar imagen')}
                        </Button>
                    )}
                </PanelBody>

                <PanelBody title={__('Botón CTA', 'mi-plugin')}>
                    <URLInput
                        label={__('URL del botón')}
                        value={urlCta}
                        onChange={(val) => setAttributes({ urlCta: val })}
                    />
                </PanelBody>

                <PanelBody title={__('Diseño', 'mi-plugin')}>
                    <SelectControl
                        label={__('Alineación de texto')}
                        value={alineacion}
                        options={[
                            { label: 'Izquierda', value: 'left' },
                            { label: 'Centro', value: 'center' },
                            { label: 'Derecha', value: 'right' },
                        ]}
                        onChange={(val) => setAttributes({ alineacion: val })}
                    />
                </PanelBody>
            </InspectorControls>

            {/* Bloque visual en el editor */}
            <div {...blockProps}>
                <div className="hero-bloque__contenido">
                    <RichText
                        tagName="h2"
                        className="hero-bloque__titulo"
                        value={titulo}
                        onChange={(val) => setAttributes({ titulo: val })}
                        placeholder={__('Título del hero...', 'mi-plugin')}
                    />
                    <RichText
                        tagName="p"
                        className="hero-bloque__subtitulo"
                        value={subtitulo}
                        onChange={(val) => setAttributes({ subtitulo: val })}
                        placeholder={__('Subtítulo...', 'mi-plugin')}
                    />
                    <RichText
                        tagName="span"
                        className="hero-bloque__cta"
                        value={textoCta}
                        onChange={(val) => setAttributes({ textoCta: val })}
                        placeholder={__('Texto del botón', 'mi-plugin')}
                    />
                </div>
            </div>
        </>
    );
}
```

---

## Componente Save (save.js)

```javascript
import { useBlockProps, RichText } from '@wordpress/block-editor';

export default function Save({ attributes }) {
    const { titulo, subtitulo, imagenUrl, urlCta, textoCta, alineacion } = attributes;

    const blockProps = useBlockProps.save({
        className: `hero-bloque alineacion-${alineacion}`,
        style: imagenUrl ? {
            backgroundImage: `url(${imagenUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        } : {},
    });

    return (
        <div {...blockProps}>
            <div className="hero-bloque__contenido">
                <RichText.Content tagName="h2" className="hero-bloque__titulo" value={titulo} />
                <RichText.Content tagName="p" className="hero-bloque__subtitulo" value={subtitulo} />
                {urlCta && (
                    <a href={urlCta} className="hero-bloque__cta">
                        <RichText.Content value={textoCta} />
                    </a>
                )}
            </div>
        </div>
    );
}
```

---

## Registrar el Bloque (PHP)

```php
<?php
// mi-bloque.php
if (!defined('ABSPATH')) exit;

function registrar_bloque_hero() {
    register_block_type(__DIR__ . '/build');
    // Lee block.json automáticamente
    // Registra assets desde build/
}
add_action('init', 'registrar_bloque_hero');
```

---

## Bloques Dinámicos (Server-Side Render)

```php
// Para bloques donde el HTML se genera en PHP (no save.js)
register_block_type('mi-plugin/posts-recientes', [
    'attributes'      => [
        'cantidad' => ['type' => 'number', 'default' => 3],
    ],
    'render_callback' => 'render_bloque_posts_recientes',
]);

function render_bloque_posts_recientes($attributes, $content, $block) {
    $posts = get_posts([
        'numberposts' => $attributes['cantidad'],
        'post_status' => 'publish',
    ]);

    ob_start();
    foreach ($posts as $post) {
        echo '<article class="post-reciente">';
        echo '<h3><a href="' . esc_url(get_permalink($post)) . '">' . esc_html($post->post_title) . '</a></h3>';
        echo '</article>';
    }
    return ob_get_clean();
}
```

---

## Package.json Mínimo

```json
{
    "name": "mi-bloque",
    "version": "1.0.0",
    "scripts": {
        "build":   "wp-scripts build",
        "start":   "wp-scripts start",
        "lint:js": "wp-scripts lint-js"
    },
    "devDependencies": {
        "@wordpress/scripts": "^30.0.0"
    }
}
```

```bash
# Comandos
npm install        # Instalar dependencias
npm run start      # Modo desarrollo (watch)
npm run build      # Build para producción
```
