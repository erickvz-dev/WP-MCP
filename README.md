# WP-MCP — Entorno Experto de Programación Web

Entorno de desarrollo web asistido por IA con acceso directo a WP-Admin via MCP. Antigravity puede crear páginas, gestionar contenido, auditar SEO y configurar el sitio **sin salir del entorno**.

---

## 🗂️ Estructura del Proyecto

```
WP-MCP/
├── AGENTS.md                          ← Spec central del agente (roles, MCP, skills, flujos)
├── README.md                          ← Este archivo
│
├── .antigravity/skills/               ← 9 skills especializados
│   ├── wp-mcp-core/                   ← MCP tools (siempre activo)
│   ├── wordpress-architecture/        ← Hooks, template hierarchy, WP_Query, REST API
│   ├── html-css-fundamentals/         ← HTML semántico, CSS moderno, responsive, a11y
│   ├── php-wordpress-dev/             ← PHP en WP, child themes, hooks, seguridad
│   ├── woocommerce-dev/               ← WooCommerce, pedidos, zonas de envío
│   ├── js-wordpress-frontend/         ← JS, Gutenberg, AJAX, REST API frontend
│   ├── seo-performance/               ← SEO técnico, Core Web Vitals, schema
│   ├── wp-security/                   ← Hardening, roles, sanitización, headers
│   └── wp-production-gotchas/         ← Debug, conflictos de plugins, errores comunes
│
├── cerebros-expertos/                 ← Especificaciones técnicas de dominio
│   ├── cerebro-wordpress-core.md      ← Hooks, WP_Query, REST API, constantes
│   ├── cerebro-woocommerce.md         ← Ciclo de pedidos, precios, REST API WC
│   ├── cerebro-gutenberg-blocks.md    ← block.json, edit/save, dynamic blocks
│   ├── cerebro-wp-performance.md      ← Caché, transients, Core Web Vitals
│   └── cerebro-wp-security.md        ← Hardening, roles, threat model, headers
│
├── shared/
│   ├── mcp-tools-reference.md         ← Referencia completa de todas las tools MCP
│   ├── snippets/
│   │   ├── php/wp-query-patterns.php  ← 7 patrones de WP_Query + CPT registration
│   │   ├── css/wp-theme-base.css      ← Design tokens, reset, layout, componentes
│   │   └── js/wp-enqueue-ajax.js      ← AJAX helper, REST API wrapper, nav, lazy load
│   └── prompts/
│       ├── create-page-prompt.md      ← Template para crear páginas via MCP
│       ├── seo-audit-prompt.md        ← Template para auditorías SEO via MCP
│       └── woocommerce-config-prompt.md ← Template para configurar WooCommerce
│
└── StreetCulto/                       ← Proyecto activo
    ├── README.md
    ├── Media_Library.md
    ├── pages/
    └── StreetCulto_Media/             ← Imágenes del sitio
```

---

## ⚡ Capacidad Central — MCP Conectado a WP-Admin

El servidor MCP está activo y conectado directamente a WP-Admin. Antigravity puede ejecutar acciones reales sin copy-paste:

```
wp_test_auth          → Verificar conexión
wp_create_page        → Crear y publicar páginas
wp_update_post        → Editar contenido
wp_upload_media       → Subir imágenes al media library
wp_seo_site_audit     → Auditoría SEO completa
wp_cache_clear        → Limpiar caché
wp_performance_stats  → Métricas en tiempo real
```

Ver referencia completa → [`shared/mcp-tools-reference.md`](shared/mcp-tools-reference.md)

---

## 🚀 Cómo Usar Este Entorno

1. Abre el proyecto en tu editor con Antigravity activo
2. El `AGENTS.md` se carga automáticamente como contexto del agente
3. Haz tu pedido en lenguaje natural — Antigravity cargará el skill correcto
4. Para forzar un skill específico: `@skill nombre-del-skill`

---

## 🔒 Seguridad

Las credenciales (`App_password.txt`, `mcp-wordpress.config.json`) están en `.gitignore` y **nunca se incluyen en el repositorio**.

---

## 📦 Requisitos

- Node.js (para el servidor MCP)
- `mcp-wordpress.config.json` configurado con credenciales del sitio
- Plugin MCP activo en la instalación de WordPress
