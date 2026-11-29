/**
 * ============================================================================
 * BARRA DE NAVEGACIÓN Y PIE DE PÁGINA COMPARTIDOS
 * Usa rutas relativas compatibles con GitHub Pages (subcarpetas incluidas).
 * ============================================================================
 */

export function renderSharedChrome({ activePage = 'library', basePath = '.', rightSlotHtml = '' } = {}) {
    const headerHost = document.getElementById('appHeader');
    const footerHost = document.getElementById('appFooter');

    const links = [
        {
            id: 'library',
            label: 'Canciones',
            href: `${basePath}/index.html`,
            icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`
        },
        {
            id: 'acordes',
            label: 'Acordes y Notas',
            href: `${basePath}/pages/acordes.html`,
            icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/></svg>`
        },
        {
            id: 'cambios',
            label: 'Cambios de Acordes',
            href: `${basePath}/pages/cambios.html`,
            icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`
        },
        {
            id: 'rasgueo',
            label: 'Práctica de Rasgueo',
            href: `${basePath}/pages/rasgueo.html`,
            icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M7 8l5-5 5 5"/><path d="M7 16l5 5 5-5"/></svg>`
        }
    ];

    if (headerHost) {
        headerHost.className = 'site-header';
        headerHost.innerHTML = `
            <div class="header-inner">
                <a class="brand" href="${basePath}/index.html" aria-label="GuitarStudio Inicio">
                    <div class="brand-mark">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M9 19V6l12-3v13"/>
                            <circle cx="6" cy="19" r="3"/>
                            <circle cx="18" cy="16" r="3"/>
                        </svg>
                    </div>
                    <div>
                        <div class="brand-title">
                            <span>GuitarStudio</span>
                            <span class="badge badge-amber">STUDIO</span>
                        </div>
                        <p class="brand-subtitle">Repertorio, Acordes, Cambios y Rasgueo</p>
                    </div>
                </a>

                <nav class="main-nav" aria-label="Navegación principal">
                    ${links.map(link => `
                        <a href="${link.href}" class="nav-link ${activePage === link.id ? 'active' : ''}" ${activePage === link.id ? 'aria-current="page"' : ''}>
                            ${link.icon}
                            <span>${link.label}</span>
                        </a>
                    `).join('')}
                </nav>

                ${rightSlotHtml ? `<div class="header-actions">${rightSlotHtml}</div>` : ''}
            </div>
        `;
    }

    if (footerHost) {
        footerHost.className = 'site-footer';
        footerHost.innerHTML = `
            <div class="footer-inner">
                <span>GuitarStudio · Notación Clásica (Do–Si) y Anglosajona (C–B) · Preparado para GitHub Pages</span>
                <div class="footer-links">
                    <a href="${basePath}/index.html">Canciones</a>
                    <a href="${basePath}/pages/acordes.html">Acordes y Notas</a>
                    <a href="${basePath}/pages/cambios.html">Cambios de Acordes</a>
                    <a href="${basePath}/pages/rasgueo.html">Rasgueo</a>
                </div>
            </div>
        `;
    }
}
