/**
 * ============================================================================
 * CONTROLADOR DE PÁGINA: CATÁLOGO DE CANCIONES (index.html)
 * ============================================================================
 */

import { renderSharedChrome } from '../components/navbar.js';
import { getAllSongs, saveCustomSong, deleteCustomSong } from '../core/storage.js';
import { getChordById } from '../data/chords.js';
import { DEFAULT_SONGS } from '../data/songs.js';

let activeDifficulty = 'all';

function showAlert(msg) {
    const banner = document.getElementById('statusAlert');
    const text = document.getElementById('statusAlertText');
    if (!banner || !text) return;
    text.textContent = msg;
    banner.classList.remove('hidden');
}

function renderSongCatalog() {
    const grid = document.getElementById('songCatalogGrid');
    const searchInput = document.getElementById('songSearchInput');
    if (!grid) return;

    const search = (searchInput?.value || '').toLowerCase().trim();
    const songs = getAllSongs();

    const filtered = songs.filter(song => {
        const matchesSearch = !search
            || song.title.toLowerCase().includes(search)
            || song.artist.toLowerCase().includes(search)
            || (song.genre || '').toLowerCase().includes(search);
        const matchesDiff = activeDifficulty === 'all' || song.difficulty === activeDifficulty;
        return matchesSearch && matchesDiff;
    });

    const countEl = document.getElementById('songCountLabel');
    if (countEl) {
        countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'canción' : 'canciones'}`;
    }

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="panel" style="grid-column: 1 / -1; text-align:center; padding:2.5rem;">
                <p style="color:var(--text-secondary); font-size:0.95rem;">No se encontraron canciones con ese filtro.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = '';

    filtered.forEach(song => {
        const chordBadges = (song.chords || []).slice(0, 6).map(cid => {
            const ch = getChordById(cid);
            if (!ch) return `<span class="badge badge-neutral">${cid}</span>`;
            const cls = ch.isPowerChord ? 'badge-coral' : (ch.shapeType === 'Cejilla' ? 'badge-sky' : 'badge-neutral');
            return `<span class="badge ${cls}" title="${ch.fullNameClassic} (${ch.shapeType})">${ch.classic} · ${ch.anglo}</span>`;
        }).join('');

        const card = document.createElement('article');
        card.className = 'song-card';
        card.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:0.55rem;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                    <span class="badge badge-teal">${song.genre || 'Guitarra'}</span>
                    <div style="display:flex; align-items:center; gap:0.4rem;">
                        <span class="badge badge-amber">${song.bpm} BPM · ${song.timeSignature || '4/4'}</span>
                        ${song.isCustom ? '<span class="badge badge-sky">Importada</span>' : ''}
                    </div>
                </div>

                <div>
                    <h2 class="song-card-title">${song.title}</h2>
                    <p class="song-card-artist">${song.artist}</p>
                </div>

                <p class="song-card-desc">${song.description || ''}</p>

                ${chordBadges ? `<div class="song-card-chords">${chordBadges}</div>` : ''}
            </div>

            <div class="song-card-footer">
                <span class="mono" style="font-size:0.75rem; color:var(--text-muted);">
                    ${song.notes.length} pasos · ${song.difficulty || 'Intermedio'}
                </span>
                <div style="display:flex; align-items:center; gap:0.45rem;">
                    ${song.isCustom ? `<button type="button" class="btn btn-danger btn-sm delete-song-btn" data-id="${song.id}" title="Eliminar canción importada">Eliminar</button>` : ''}
                    <a href="./pages/practica.html?id=${encodeURIComponent(song.id)}" class="btn btn-primary btn-sm">
                        Practicar →
                    </a>
                </div>
            </div>
        `;

        card.addEventListener('click', (e) => {
            if (e.target.closest('button') || e.target.closest('a')) return;
            window.location.href = `./pages/practica.html?id=${encodeURIComponent(song.id)}`;
        });

        const delBtn = card.querySelector('.delete-song-btn');
        if (delBtn) {
            delBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteCustomSong(song.id);
                renderSongCatalog();
            });
        }

        grid.appendChild(card);
    });
}

function setupJsonModal() {
    const modal = document.getElementById('jsonModal');
    const textarea = document.getElementById('jsonSongInput');
    const openBtn = document.getElementById('openJsonModalBtn');
    const closeBtns = document.querySelectorAll('[data-close-modal]');
    const importBtn = document.getElementById('importJsonSongBtn');

    const closeModal = () => modal?.classList.add('hidden');

    openBtn?.addEventListener('click', () => {
        if (textarea) textarea.value = JSON.stringify(DEFAULT_SONGS[0], null, 2);
        modal?.classList.remove('hidden');
    });

    closeBtns.forEach(btn => btn.addEventListener('click', closeModal));
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    importBtn?.addEventListener('click', () => {
        try {
            const raw = textarea?.value || '';
            const parsed = JSON.parse(raw);
            if (!parsed.title || !Array.isArray(parsed.notes) || parsed.notes.length === 0) {
                throw new Error('Formato inválido: debe incluir "title" y un array "notes" con al menos un elemento.');
            }
            parsed.id = parsed.id || `custom_${Date.now()}`;
            parsed.bpm = Number(parsed.bpm) || 90;
            parsed.timeSignature = parsed.timeSignature || '4/4';
            saveCustomSong(parsed);
            closeModal();
            renderSongCatalog();
            window.location.href = `./pages/practica.html?id=${encodeURIComponent(parsed.id)}`;
        } catch (err) {
            showAlert(`Error en el JSON: ${err.message}`);
        }
    });
}

function init() {
    renderSharedChrome({ activePage: 'library', basePath: '.' });

    document.getElementById('songSearchInput')?.addEventListener('input', renderSongCatalog);

    document.querySelectorAll('[data-diff-filter]').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('[data-diff-filter]').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            activeDifficulty = chip.dataset.diffFilter || 'all';
            renderSongCatalog();
        });
    });

    document.getElementById('closeAlertBtn')?.addEventListener('click', () => {
        document.getElementById('statusAlert')?.classList.add('hidden');
    });

    setupJsonModal();
    renderSongCatalog();
}

window.addEventListener('DOMContentLoaded', init);
