# Prompt: Crear Página en WordPress via MCP

Usa este prompt para instruir a Antigravity a crear una página completa en WordPress.

---

## Template de Prompt

```
Crea una página de [NOMBRE] para el sitio StreetCulto con las siguientes características:

**Contenido:**
- Título: [TÍTULO DE LA PÁGINA]
- Secciones: [listar secciones: Hero, Sobre Nosotros, Galería, etc.]
- CTA principal: [Texto del botón → URL destino]

**Estilo:**
- Paleta: [colores del sitio / referencia a brand guide]
- Tono del texto: [profesional / casual / juvenil / técnico]

**Requerimientos técnicos:**
- Incluir HTML semántico (header, section, article, etc.)
- Imágenes con alt text descriptivo
- Sección necesita imagen: [sí/no] — si sí, subir desde StreetCulto_Media/

**Acción MCP esperada:**
1. wp_upload_media() si se necesita imagen
2. wp_create_page(title, content, status="publish")
3. wp_get_page(id, include_content=true) → confirmar resultado
4. wp_cache_clear()
5. wp_seo_analyze_content(postId) → revisar score SEO
```

---

## Ejemplo Real

```
Crea la página "Contacto" para StreetCulto con:

Contenido:
- Título: Contáctanos
- Secciones: Hero con título + subtítulo, Formulario de contacto, Mapa/dirección, WhatsApp CTA
- CTA: "Escríbenos por WhatsApp" → https://wa.me/521XXXXXXXXXX

Estilo:
- Paleta: Negro (#1a1a1a), Rojo (#e94560), Blanco
- Tono: juvenil, directo

Requerimientos:
- Usar banner-contacto-2026.jpg del Media Library como imagen hero
- HTML semántico completo
- Accesible (alt texts, labels de formulario)

MCP: publicar como status="publish", verificar y limpiar caché.
```

---

## Notas para Antigravity

- Si la página ya existe, usar `wp_list_pages(search="[nombre]")` primero para obtener el ID y hacer `wp_update_page` en lugar de `wp_create_page`
- Siempre confirmar con `wp_get_page(id, include_content=true)` antes de reportar éxito
- Si el contenido tiene imágenes, subirlas primero y usar sus URLs en el HTML
