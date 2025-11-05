import { VideoConferenceApp } from './VideoConferenceApp.js';
import { UIManager } from './UIManager.js';

// --- Elementos del DOM y Variables Globales ---
const localVideo = document.getElementById('localVideo');
let app = null;

// --- Inicialización de la Aplicación ---
async function main() {
    try {
        // Registrar el wrapper del video local
        const localWrapper = document.querySelector('.local-video');
        if (localWrapper) {
            UIManager.videoWrappers.set('local', localWrapper);
        }

        app = new VideoConferenceApp(localVideo);
        await app.start();
        
        // Actualizar layout después de inicializar
        UIManager.updateLayout();
        
        // Inicializar controles de la toolbar
        initializeToolbar();

		// Inicializar controles por-usuario (delegación)
		initializePerUserControls();
    } catch (error) {
        console.error('Fallo al iniciar la aplicación:', error);
    }
}

/**
 * Inicializa los controles de la toolbar
 */
function initializeToolbar() {
    const muteSelfBtn = document.getElementById('muteSelfBtn');
    const muteOthersBtn = document.getElementById('muteOthersBtn');

    if (muteSelfBtn) {
        muteSelfBtn.addEventListener('click', () => {
            if (app) {
                app.toggleSelfMute(!app.isSelfMuted);
            }
        });
    }

    if (muteOthersBtn) {
        muteOthersBtn.addEventListener('click', () => {
            if (app) {
                app.toggleOthersMute(!app.areOthersMuted);
            }
        });
    }
}

/**
 * Delegación de eventos para controles por-usuario en el grid
 */
function initializePerUserControls() {
    const grid = document.getElementById('videoGrid');
    if (!grid) return;
    grid.addEventListener('click', (ev) => {
        const btn = ev.target.closest('[data-action="toggle-remote-mute"]');
        if (!btn) return;
        const wrapper = btn.closest('.video-wrapper');
        if (!wrapper) return;
        const userId = wrapper.getAttribute('data-user-id');
        if (!userId || userId === 'local') return;
        const isMuted = app?.remoteMuteStates?.get(userId) === true;
        app?.toggleRemoteMute(userId, !isMuted);
    });
}

main().catch(console.error);
