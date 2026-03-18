# Walkthrough — Entorno Experto WP-MCP

## ✅ Qué se construyó

Entorno completo de programación web asistida por IA, modelado en la arquitectura de CursoN8N pero orientado a WordPress profesional con MCP activo.

---

## Archivos Creados

### Archivo Central
- **[AGENTS.md](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/AGENTS.md)** — Spec principal del agente: identidad, tabla de herramientas MCP, catálogo de skills, protocolo de trabajo y convenciones
- **[README.md](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/README.md)** — Actualizado con mapa completo del entorno

### Skills `.antigravity/skills/` (9 skills)

| Skill | Descripción |
|---|---|
| [wp-mcp-core](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/.antigravity/skills/wp-mcp-core/SKILL.md) | Siempre activo — todas las tools MCP, flujo estándar, patrones |
| [wordpress-architecture](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/.antigravity/skills/wordpress-architecture/SKILL.md) | Hooks, template hierarchy, WP_Query, REST API, CPT |
| [html-css-fundamentals](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/.antigravity/skills/html-css-fundamentals/SKILL.md) | HTML semántico, CSS moderno, BEM, responsive, a11y |
| [php-wordpress-dev](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/.antigravity/skills/php-wordpress-dev/SKILL.md) | PHP en WP, child themes, sanitización, nonces, AJAX |
| [woocommerce-dev](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/.antigravity/skills/woocommerce-dev/SKILL.md) | Hooks WC, WC_Order, REST API WC, zonas de envío |
| [js-wordpress-frontend](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/.antigravity/skills/js-wordpress-frontend/SKILL.md) | wp_enqueue, AJAX, REST API desde JS, Gutenberg blocks |
| [seo-performance](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/.antigravity/skills/seo-performance/SKILL.md) | SEO técnico, Core Web Vitals, schema, tools MCP SEO |
| [wp-security](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/.antigravity/skills/wp-security/SKILL.md) | Hardening, roles/caps, sanitize/escape, HTTP headers |
| [wp-production-gotchas](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/.antigravity/skills/wp-production-gotchas/SKILL.md) | Debug, caché, conflictos de plugins, errores reales |

### Cerebros `cerebros-expertos/` (5 documentos)

| Cerebro | Contenido |
|---|---|
| [cerebro-wordpress-core.md](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/cerebros-expertos/cerebro-wordpress-core.md) | Hooks, WP_Query completo, REST API, constantes |
| [cerebro-woocommerce.md](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/cerebros-expertos/cerebro-woocommerce.md) | Ciclo de pedidos, WC_Order API, REST API WC, templates |
| [cerebro-gutenberg-blocks.md](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/cerebros-expertos/cerebro-gutenberg-blocks.md) | block.json completo, Edit/Save components, dynamic blocks |
| [cerebro-wp-performance.md](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/cerebros-expertos/cerebro-wp-performance.md) | Transients, WP_Query optimizado, preload, CWV plan |
| [cerebro-wp-security.md](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/cerebros-expertos/cerebro-wp-security.md) | Threat model, hardening 3 niveles, roles tabla, headers |

### Recursos Compartidos `shared/`

| Archivo | Descripción |
|---|---|
| [mcp-tools-reference.md](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/shared/mcp-tools-reference.md) | Tabla completa de las 40+ tools MCP con parámetros |
| [snippets/php/wp-query-patterns.php](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/shared/snippets/php/wp-query-patterns.php) | 7 patrones de WP_Query + CPT registration |
| [snippets/css/wp-theme-base.css](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/shared/snippets/css/wp-theme-base.css) | Design tokens CSS + reset + layout + componentes comunes |
| [snippets/js/wp-enqueue-ajax.js](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/shared/snippets/js/wp-enqueue-ajax.js) | AJAX helper, REST API wrapper, nav hamburguesa, lazy load |
| [prompts/create-page-prompt.md](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/shared/prompts/create-page-prompt.md) | Template para crear páginas via MCP |
| [prompts/seo-audit-prompt.md](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/shared/prompts/seo-audit-prompt.md) | Template para auditorías SEO completas via MCP |
| [prompts/woocommerce-config-prompt.md](file:///C:/Users/sopo-sistemas/Desktop/WP-MCP/shared/prompts/woocommerce-config-prompt.md) | Template para configurar WooCommerce y productos |

---

## Nota sobre MCP

La verificación `wp_test_auth` retornó "No estás conectado" al finalizar la creación de archivos. Esto es independiente del entorno construido — el sitio WordPress puede estar temporalmente offline o la sesión del servidor MCP puede necesitar reiniciarse.

Para verificar la conexión: abre una nueva conversación y ejecuta `wp_test_auth`.

---

## Cómo Usar el Entorno

```
1. El AGENTS.md se carga automáticamente como contexto del agente

2. Para iniciar cualquier tarea:
   "Quiero crear la página de Contacto para StreetCulto"
   → Antigravity cargará wp-mcp-core + html-css-fundamentals + ejecutará via MCP

3. Para forzar un skill específico:
   @skill woocommerce-dev
   Configura las zonas de envío para México

4. Para usar un prompt template:
   Abre shared/prompts/create-page-prompt.md
   Llena el template y envíalo al agente
```
