---
name: wp-mcp-core
description: Herramientas MCP de WordPress — capacidades directas sobre WP-Admin sin salir del entorno. Use when ejecutando cualquier acción sobre el sitio WordPress, incluyendo crear páginas/posts, gestionar medios, configurar el sitio, o verificar el estado de la conexión.
---

# WP-MCP Core

Skill base que siempre está activo. Documenta todas las herramientas MCP disponibles y el flujo estándar para operar sobre WP-Admin directamente desde este entorno.

---

## Quick Start — Verificar conexión

Antes de cualquier operación, confirma que el MCP está activo:

```
wp_test_auth → debe retornar "authenticated: true"
wp_get_site_settings → confirma URL, título y timezone del sitio
```

---

## Reglas Esenciales

1. **Nunca generes código para copy-paste si el MCP puede ejecutarlo.** Usa las tools directamente.
2. **Siempre verifica después de ejecutar.** Usa `wp_get_*` o `wp_list_*` tras cualquier create/update.
3. **Un componente a la vez.** Confirma que funciona antes de pasar al siguiente.
4. **Limpiar caché al terminar.** `wp_cache_clear` tras cualquier cambio visible al público.
5. **Máximo 3 reintentos.** Si falla 3 veces, diagnostica el error exacto antes de intentar de nuevo.

---

## Herramientas MCP Disponibles

### Contenido

| Herramienta | Parámetros clave | Uso típico |
|---|---|---|
| `wp_create_post` | title, content, status, categories, tags | Nueva entrada o CPT |
| `wp_update_post` | id, title, content, status | Editar entrada existente |
| `wp_get_post` | id, include_content | Leer metadata y contenido |
| `wp_list_posts` | search, status, categories, per_page | Listar/buscar entradas |
| `wp_delete_post` | id, force | Eliminar (trash o permanente) |
| `wp_create_page` | title, content, status | Nueva página |
| `wp_update_page` | id, title, content, status | Editar página |
| `wp_get_page` | id, include_content | Leer página |
| `wp_list_pages` | status, search, per_page | Listar páginas |
| `wp_upload_media` | file_path, title, alt_text | Subir imagen/video |
| `wp_update_media` | id, alt_text, caption | Actualizar metadatos de medio |
| `wp_list_media` | media_type, search | Listar medios |

### Taxonomías

| Herramienta | Uso |
|---|---|
| `wp_create_category` | Nueva categoría |
| `wp_list_categories` | Ver todas las categorías |
| `wp_create_tag` | Nuevo tag |
| `wp_list_tags` | Ver todos los tags |

### Usuarios

| Herramienta | Uso |
|---|---|
| `wp_get_current_user` | Confirmar usuario autenticado |
| `wp_list_users` | Ver usuarios por rol |
| `wp_create_user` | Crear nuevo usuario |

### Configuración

| Herramienta | Uso |
|---|---|
| `wp_get_site_settings` | Leer título, tagline, URL, timezone |
| `wp_update_site_settings` | Modificar título, descripción, timezone |
| `wp_test_auth` | Verificar conexión MCP |

### SEO

| Herramienta | Uso |
|---|---|
| `wp_seo_analyze_content` | Análisis SEO de un post (postId) |
| `wp_seo_generate_metadata` | Generar title + meta description |
| `wp_seo_site_audit` | Auditoría SEO completa del sitio |
| `wp_seo_keyword_research` | Investigar keywords (seedKeyword) |
| `wp_seo_test_integration` | Verificar plugin SEO activo |

### Caché y Performance

| Herramienta | Uso |
|---|---|
| `wp_cache_clear` | Limpiar caché (siempre después de publicar) |
| `wp_performance_stats` | Métricas en tiempo real |
| `wp_performance_alerts` | Ver alertas activas |
| `wp_performance_optimize` | Recomendaciones de optimización |

---

## Flujo Estándar de Trabajo

```
PASO 1 — Contexto
  wp_test_auth                   → verificar conexión
  wp_get_site_settings           → leer configuración actual

PASO 2 — Ejecutar acción
  wp_create_page / wp_update_post / wp_upload_media / ...

PASO 3 — Verificar resultado
  wp_get_page(id) / wp_get_post(id) / wp_list_media()

PASO 4 — Si el contenido es público
  wp_cache_clear                 → invalidar caché

PASO 5 — Si publicaste contenido nuevo
  wp_seo_analyze_content(postId) → revisar estado SEO
```

---

## Patrones Frecuentes

### Crear página y publicar

```
1. wp_create_page(title="Contacto", content="<p>...</p>", status="publish")
2. wp_get_page(id=RESULTADO_ID, include_content=true) → confirmar contenido
3. wp_cache_clear()
```

### Subir imagen y asignar a post

```
1. wp_upload_media(file_path="C:/ruta/absoluta/imagen.jpg", alt_text="Descripción SEO")
2. wp_update_post(id=POST_ID, featured_media=MEDIA_ID)
3. wp_get_post(id=POST_ID) → confirmar featured_media
```

### Auditoría SEO rápida

```
1. wp_seo_test_integration(checkPlugins=true) → verificar plugin SEO
2. wp_seo_site_audit(auditType="full") → auditoría completa
3. wp_seo_analyze_content(postId=ID, focusKeywords=["keyword"]) → análisis por post
```

---

## Diagnóstico de Errores

```
Error 401 / "unauthorized"
  → wp_test_auth → revisar credenciales en mcp-wordpress.config.json
  → wp_get_auth_status → verificar método de auth activo

"Post not found" / "Page not found"
  → wp_list_posts / wp_list_pages → confirmar ID correcto
  → El post puede estar en trash; verificar status

wp_upload_media falla
  → Verificar que file_path sea RUTA ABSOLUTA y el archivo exista
  → Verificar permisos en /wp-content/uploads/

Contenido no aparece en el sitio después de publicar
  → wp_cache_clear() → puede haber caché sirviendo versión antigua
  → Verificar status="publish" en el create/update

SEO tools retornan "no plugin found"
  → wp_seo_test_integration → verificar que Yoast o RankMath está activo
```

---

## Integración con Otros Skills

| Skill | Cuándo usarlo junto con este |
|---|---|
| `wordpress-architecture` | Antes de decidir qué tipo de contenido crear (post, page, CPT) |
| `seo-performance` | Al publicar cualquier contenido visible al público |
| `woocommerce-dev` | Al gestionar productos, pedidos o configuración de tienda |
| `wp-security` | Al gestionar usuarios, roles o cambios de configuración crítica |
