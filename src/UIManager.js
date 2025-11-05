const videoGrid = document.getElementById('videoGrid');

/**
 * Gestiona la creación y eliminación de elementos de video en la interfaz de usuario.
 * Maneja el auto-arrangement de las ventanas de video según el número de participantes.
 */
export const UIManager = {
    videoWrappers: new Map(), // Map of userId -> videoWrapper element
    
    /**
     * Crea un elemento de video con wrapper y overlay
     * @param {string} userId - El ID del usuario
     * @returns {HTMLVideoElement} - El elemento de video creado
     */
    createVideoElement: (userId) => {
        // Crear wrapper
        const wrapper = document.createElement('div');
        wrapper.className = 'video-wrapper';
        wrapper.setAttribute('data-user-id', userId);
        
        // Crear elemento de video
        const videoElement = document.createElement('video');
        videoElement.id = `video-${userId}`;
        videoElement.autoplay = true;
        videoElement.playsInline = true;
        videoElement.style.backgroundColor = 'transparent';
        
        // Crear overlay
        const overlay = document.createElement('div');
        overlay.className = 'video-overlay';
        
        const label = document.createElement('span');
        label.className = 'user-label';
        label.textContent = userId === 'local' ? 'You' : `User ${userId.substring(0, 8)}`;
		
		overlay.appendChild(label);

		// Controles por-usuario (solo remotos)
		if (userId !== 'local') {
			const controls = document.createElement('div');
			controls.className = 'remote-controls';
			const muteBtn = document.createElement('button');
			muteBtn.type = 'button';
			muteBtn.className = 'icon-btn';
			muteBtn.setAttribute('data-action', 'toggle-remote-mute');
			muteBtn.setAttribute('title', 'Mute user');
			muteBtn.innerHTML = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path></svg>';
			controls.appendChild(muteBtn);
			overlay.appendChild(controls);
		}
        wrapper.appendChild(videoElement);
        wrapper.appendChild(overlay);
        
        videoGrid.appendChild(wrapper);
        UIManager.videoWrappers.set(userId, wrapper);
        
        // Reorganizar layout
        UIManager.updateLayout();
        
        return videoElement;
    },
    
    /**
     * Elimina un elemento de video
     * @param {string} userId - El ID del usuario
     */
    removeVideoElement: (userId) => {
        const wrapper = UIManager.videoWrappers.get(userId);
        if (wrapper) {
            wrapper.remove();
            UIManager.videoWrappers.delete(userId);
            UIManager.updateLayout();
        }
    },
    
    /**
     * Actualiza el layout del grid según el número de participantes
     */
    updateLayout: () => {
        const count = UIManager.videoWrappers.size;
        
        // Remover todas las clases de layout
        videoGrid.className = 'video-grid';
        
        // Aplicar layout según el número de participantes
        if (count === 1) {
            videoGrid.classList.add('layout-1');
        } else if (count === 2) {
            videoGrid.classList.add('layout-2');
        } else if (count === 3) {
            videoGrid.classList.add('layout-3');
        } else if (count === 4) {
            videoGrid.classList.add('layout-4');
        } else if (count === 5 || count === 6) {
            videoGrid.classList.add(count === 5 ? 'layout-5' : 'layout-6');
        } else if (count >= 7 && count <= 9) {
            videoGrid.classList.add(`layout-${count}`);
        } else {
            videoGrid.classList.add('layout-10-plus');
        }
    },
    
    /**
     * Actualiza el indicador de mute en un video
     * @param {string} userId - El ID del usuario
     * @param {boolean} isMuted - Si está muteado o no
     */
    updateMuteIndicator: (userId, isMuted) => {
        const wrapper = UIManager.videoWrappers.get(userId);
        if (!wrapper) return;
        
        const overlay = wrapper.querySelector('.video-overlay');
        if (!overlay) return;
        
        // Remover indicador existente
        const existingIndicator = overlay.querySelector('.mute-indicator');
        if (existingIndicator) {
            existingIndicator.remove();
        }
        
        // Agregar indicador si está muteado
        if (isMuted) {
            const indicator = document.createElement('div');
            indicator.className = 'mute-indicator';
            overlay.insertBefore(indicator, overlay.firstChild);
        }
    },

	/**
	 * Actualiza el estado visual del botón de mute remoto
	 * @param {string} userId
	 * @param {boolean} isMuted
	 */
	updateRemoteMuteButton: (userId, isMuted) => {
		const wrapper = UIManager.videoWrappers.get(userId);
		if (!wrapper) return;
		const btn = wrapper.querySelector('[data-action="toggle-remote-mute"]');
		if (!btn) return;
		btn.classList.toggle('active', !!isMuted);
		btn.setAttribute('title', isMuted ? 'Unmute user' : 'Mute user');
	},
    
    /**
     * Obtiene el wrapper de un usuario
     * @param {string} userId - El ID del usuario
     * @returns {HTMLElement|null} - El wrapper del video
     */
    getVideoWrapper: (userId) => {
        return UIManager.videoWrappers.get(userId) || null;
    }
};
