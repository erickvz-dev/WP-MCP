# Prompt: Auditoría SEO del Sitio

Usa este prompt para ejecutar una auditoría SEO completa via MCP.

---

## Template de Prompt

```
Ejecuta una auditoría SEO completa del sitio WordPress y dame un reporte con:

1. Estado general del SEO del sitio
2. Problemas técnicos identificados
3. Top 5 páginas/posts con peores scores
4. Oportunidades de mejora inmediata (quick wins)
5. Recomendaciones de keywords para los temas principales del sitio

Acciones MCP a ejecutar en orden:
1. wp_seo_test_integration(checkPlugins=true) → verificar plugin SEO
2. wp_seo_site_audit(auditType="full") → auditoría completa
3. wp_list_pages(status="publish") → listar páginas activas
4. wp_seo_analyze_content(postId) para las 3 páginas principales
5. wp_seo_keyword_research(seedKeyword="[tema principal]") → ideas de keywords
6. wp_performance_stats(category="all") → estado de performance
7. wp_performance_alerts() → alertas activas
```

---

## Análisis Post-Auditoría

```
Una vez obtenidos los resultados, para cada problema identificado:

Si el problema es de metadata (title/description):
  → wp_seo_generate_metadata(postId, focusKeyword="...", title, description)

Si el problema es de schema markup:
  → wp_seo_generate_schema(postId, schemaType="Article")

Si el problema es de enlaces internos:
  → wp_seo_suggest_internal_links(postId, maxSuggestions=5)

Si el problema es de performance:
  → wp_cache_clear() + wp_cache_warm() + wp_performance_optimize(focus="speed")

Si hay múltiples posts con metadata desactualizada:
  → wp_seo_bulk_update_metadata(postIds=[...], updates={...})
```

---

## Reporte de Auditoría (Formato Esperado)

```markdown
# Auditoría SEO — [Nombre del Sitio] — [Fecha]

## Plugin SEO Activo
[Resultado de wp_seo_test_integration]

## Score General
- Score técnico: __/100
- Score de contenido: __/100
- Score de performance: __/100

## Problemas Críticos
1. [Problema] — Afecta: [páginas] — Fix: [acción MCP]

## Quick Wins (hacer ahora)
1. [Acción específica via MCP]

## Oportunidades de Keywords
[Resultado de keyword research]

## Próximos Pasos
[Roadmap de 3 acciones priorizadas]
```
