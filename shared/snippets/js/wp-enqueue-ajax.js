/**
 * Snippets JS para WordPress — Enqueue, AJAX y REST API
 * Archivo: shared/snippets/js/wp-enqueue-ajax.js
 *
 * Datos disponibles via wp_localize_script('mi-script', 'wpData', {...})
 * en PHP: ajaxUrl, restUrl, nonce, userId, siteUrl
 */

/* ==================================================================
   1. AJAX con admin-ajax.php (Fetch API)
================================================================== */

/**
 * Llamada AJAX genérica a WordPress
 * @param {string} action - Nombre del wp_ajax_* hook
 * @param {object} data   - Datos a enviar
 * @returns {Promise}     - Promesa con data.data si success
 */
async function wpAjax(action, data = {}) {
    const formData = new FormData();
    formData.append('action', action);
    formData.append('nonce',  wpData.nonce);

    Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value);
    });

    const response = await fetch(wpData.ajaxUrl, {
        method: 'POST',
        body:   formData,
    });

    const result = await response.json();

    if (!result.success) {
        throw new Error(result.data?.message || 'AJAX error');
    }

    return result.data;
}

// Uso:
// try {
//     const data = await wpAjax('mi_accion', { producto_id: 42 });
//     console.log(data);
// } catch (err) {
//     console.error('Error:', err.message);
// }

/* ==================================================================
   2. REST API de WordPress (Fetch API)
================================================================== */

const wpREST = {
    /**
     * GET — Obtener recursos (no requiere auth para contenido público)
     */
    async get(endpoint, params = {}) {
        const url = new URL(wpData.restUrl + endpoint);
        Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

        const res = await fetch(url.toString(), {
            headers: { 'X-WP-Nonce': wpData.nonce },
        });

        if (!res.ok) throw new Error(`REST API error ${res.status}`);
        return res.json();
    },

    /**
     * POST — Crear recurso (requiere auth)
     */
    async post(endpoint, body = {}) {
        const res = await fetch(wpData.restUrl + endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-WP-Nonce':   wpData.nonce,
            },
            body: JSON.stringify(body),
        });

        if (!res.ok) throw new Error(`REST API error ${res.status}`);
        return res.json();
    },

    /**
     * PUT — Actualizar recurso (requiere auth)
     */
    async put(endpoint, body = {}) {
        const res = await fetch(wpData.restUrl + endpoint, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-WP-Nonce':   wpData.nonce,
            },
            body: JSON.stringify(body),
        });

        if (!res.ok) throw new Error(`REST API error ${res.status}`);
        return res.json();
    },

    /**
     * DELETE — Eliminar recurso (requiere auth)
     */
    async delete(endpoint) {
        const res = await fetch(wpData.restUrl + endpoint, {
            method: 'DELETE',
            headers: { 'X-WP-Nonce': wpData.nonce },
        });

        if (!res.ok) throw new Error(`REST API error ${res.status}`);
        return res.json();
    },
};

// Uso:
// const posts = await wpREST.get('posts', { per_page: 5, _fields: 'id,title,link' });
// const nuevoPost = await wpREST.post('posts', { title: 'Mi Post', status: 'draft' });

/* ==================================================================
   3. Menú Hamburguesa — Mobile Navigation
================================================================== */

(function () {
    'use strict';

    const menuToggle = document.querySelector('[data-menu-toggle]');
    const menu       = document.querySelector('[data-menu]');

    if (!menuToggle || !menu) return;

    menuToggle.addEventListener('click', function () {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';

        menuToggle.setAttribute('aria-expanded', String(!isExpanded));
        menu.classList.toggle('is-open');
        document.body.classList.toggle('menu-open');
    });

    // Cerrar con Escape
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) {
            menuToggle.setAttribute('aria-expanded', 'false');
            menu.classList.remove('is-open');
            document.body.classList.remove('menu-open');
            menuToggle.focus();
        }
    });
})();

/* ==================================================================
   4. Lazy Load para imágenes custom
================================================================== */

(function () {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;

            const img = entry.target;
            if (img.dataset.src) {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
            }
            if (img.dataset.srcset) {
                img.srcset = img.dataset.srcset;
                img.removeAttribute('data-srcset');
            }
            img.classList.add('loaded');
            observer.unobserve(img);
        });
    }, { rootMargin: '200px 0px' });

    document.querySelectorAll('img[data-src]').forEach(function (img) {
        observer.observe(img);
    });
})();

/* ==================================================================
   5. Smooth Scroll a anclas
================================================================== */

document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (!target) return;

        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Mantener foco accesible
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    });
});
