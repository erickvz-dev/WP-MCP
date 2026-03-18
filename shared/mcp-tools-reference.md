# MCP Tools Reference — WordPress

Referencia rápida de todas las herramientas MCP disponibles para WordPress. Siempre consultar antes de ejecutar acciones sobre el sitio.

---

## Verificación y Configuración

| Tool | Parámetros | Descripción |
|---|---|---|
| `wp_test_auth` | — | Verifica conectividad y autenticación MCP |
| `wp_get_auth_status` | — | Ver método de auth activo |
| `wp_get_site_settings` | — | Leer título, tagline, URL, timezone |
| `wp_update_site_settings` | title, description, timezone | Modificar configuración del sitio |
| `wp_get_current_user` | — | Ver usuario autenticado actualmente |

---

## Posts

| Tool | Parámetros clave | Notas |
|---|---|---|
| `wp_create_post` | title, content, status, categories[], tags[], featured_media, excerpt, date | status: publish/draft/pending/private |
| `wp_update_post` | id *(req)*, title, content, status, categories[], tags[], featured_media | Solo pasa los campos a modificar |
| `wp_get_post` | id *(req)*, include_content | include_content=true para obtener HTML |
| `wp_list_posts` | search, status, categories[], tags[], per_page, page | per_page max: 100 |
| `wp_delete_post` | id *(req)*, force | force=true = eliminar permanente |
| `wp_get_post_revisions` | id *(req)* | Historial de versiones |

---

## Páginas

| Tool | Parámetros clave | Notas |
|---|---|---|
| `wp_create_page` | title, content, status | Crear nueva página |
| `wp_update_page` | id *(req)*, title, content, status | Editar página existente |
| `wp_get_page` | id *(req)*, include_content | Leer página |
| `wp_list_pages` | status, search, per_page | Listar páginas |
| `wp_delete_page` | id *(req)*, force | Eliminar página |
| `wp_get_page_revisions` | id *(req)* | Historial de versiones |

---

## Medios

| Tool | Parámetros clave | Notas |
|---|---|---|
| `wp_upload_media` | file_path *(req)*, title, alt_text, caption, description, post | file_path debe ser absoluta |
| `wp_update_media` | id *(req)*, title, alt_text, caption, description | Actualizar metadatos |
| `wp_get_media` | id *(req)* | Leer datos del medio |
| `wp_list_media` | media_type, search, per_page | media_type: image/video/audio |
| `wp_delete_media` | id *(req)*, force | Eliminar medio |

---

## Taxonomías

| Tool | Parámetros | Notas |
|---|---|---|
| `wp_create_category` | name *(req)*, description | Crear categoría |
| `wp_update_category` | id *(req)*, name | Renombrar |
| `wp_delete_category` | id *(req)* | Eliminar |
| `wp_list_categories` | search, hide_empty | Listar categorías |
| `wp_get_category` | id *(req)* | Leer una categoría |
| `wp_create_tag` | name *(req)* | Crear tag |
| `wp_update_tag` | id *(req)*, name | Renombrar |
| `wp_delete_tag` | id *(req)* | Eliminar |
| `wp_list_tags` | search | Listar tags |
| `wp_get_tag` | id *(req)* | Leer un tag |

---

## Usuarios

| Tool | Parámetros | Notas |
|---|---|---|
| `wp_create_user` | username *(req)*, email *(req)*, password *(req)*, roles[] | Crear usuario |
| `wp_update_user` | id *(req)*, name, email | Editar nombre/email |
| `wp_get_user` | id *(req)* | Leer datos de usuario |
| `wp_list_users` | search, roles[] | Listar usuarios |
| `wp_delete_user` | id *(req)*, reassign | reassign=ID_ADMIN para reasignar contenido |
| `wp_create_application_password` | user_id *(req)*, app_name *(req)* | Guardar la password generada |
| `wp_get_application_passwords` | user_id *(req)* | Ver app passwords activos |
| `wp_delete_application_password` | user_id *(req)*, uuid *(req)* | Revocar password específico |

---

## Comentarios

| Tool | Parámetros | Notas |
|---|---|---|
| `wp_list_comments` | post, status | status: hold/approve/spam/trash |
| `wp_approve_comment` | id *(req)* | Aprobar comentario pendiente |
| `wp_spam_comment` | id *(req)* | Marcar como spam |
| `wp_delete_comment` | id *(req)*, force | Eliminar comentario |
| `wp_update_comment` | id *(req)*, content, status | Editar comentario |
| `wp_get_comment` | id *(req)* | Leer comentario |
| `wp_create_comment` | post *(req)*, content *(req)*, author_name, author_email | Crear comentario |

---

## SEO

| Tool | Parámetros clave | Notas |
|---|---|---|
| `wp_seo_test_integration` | checkPlugins, testMetadataAccess | Verificar plugin SEO activo |
| `wp_seo_site_audit` | auditType, maxPages, force | auditType: technical/content/performance/full |
| `wp_seo_analyze_content` | postId *(req)*, focusKeywords[], analysisType | analysisType: readability/keywords/structure/full |
| `wp_seo_generate_metadata` | postId *(req)*, focusKeyword, title, description | Genera title + meta desc |
| `wp_seo_get_live_data` | postId *(req)*, includeAnalysis, includeRecommendations | Metadata actual del post |
| `wp_seo_generate_schema` | postId *(req)*, schemaType *(req)* | schemaType: Article/Product/FAQ/etc |
| `wp_seo_validate_schema` | schema *(req)*, schemaType | Validar JSON-LD |
| `wp_seo_keyword_research` | seedKeyword *(req)*, maxResults, includeVariations, includeQuestions | — |
| `wp_seo_suggest_internal_links` | postId *(req)*, maxSuggestions, minimumRelevance | — |
| `wp_seo_bulk_update_metadata` | postIds[] *(req)*, updates *(req)*, dryRun | Actualizar SEO en lote |
| `wp_seo_track_serp` | keywords[] *(req)*, searchEngine, location, url | Trackear posición |

---

## Caché y Performance

| Tool | Parámetros | Notas |
|---|---|---|
| `wp_cache_clear` | pattern | pattern vacío = limpiar todo |
| `wp_cache_warm` | — | Pre-calentar caché |
| `wp_cache_stats` | — | Estadísticas actuales |
| `wp_cache_info` | — | Configuración de caché |
| `wp_performance_stats` | category, format | category: overview/requests/cache/system/all |
| `wp_performance_alerts` | severity, category, limit | severity: info/warning/error/critical |
| `wp_performance_benchmark` | category, includeRecommendations | Comparar con industria |
| `wp_performance_history` | timeframe, metrics[], includeTrends | timeframe: 1h/6h/12h/24h/7d |
| `wp_performance_optimize` | focus, priority, includePredictions, includeROI | — |
| `wp_performance_export` | format, timeRange, includeHistorical | format: json/csv/summary |

---

## Búsqueda Global

| Tool | Parámetros | Notas |
|---|---|---|
| `wp_search_site` | term *(req)*, type | type: posts/pages/media |

---

## Flujo Estándar de Trabajo

```
1. wp_test_auth               → Confirmar conexión
2. wp_get_site_settings       → Contexto del sitio
3. Ejecutar acción            → create/update/upload
4. Verificar                  → get/list del recurso creado
5. wp_cache_clear()           → Si hay cambios públicos
6. wp_seo_analyze_content()   → Si se publicó contenido
```
