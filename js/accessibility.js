/* ==========================================================
   ACCESSIBILITY - Herramientas de accesibilidad
   ========================================================== */
const Accessibility = {
  settings: {
    fontSize: 100,   // percentage
    highContrast: false,
    grayscale: false,
    speechEnabled: false
  },

  init() {
    this.loadSettings();
    this.applyAll();
    this.createToolbar();
    this.setupKeyboardNav();
    this.setupAltTextMonitor();
  },

  loadSettings() {
    try {
      const saved = localStorage.getItem('halo_a11y');
      if (saved) Object.assign(this.settings, JSON.parse(saved));
    } catch {}
  },

  saveSettings() {
    localStorage.setItem('halo_a11y', JSON.stringify(this.settings));
  },

  applyAll() {
    this.applyFontSize();
    this.applyHighContrast();
    this.applyGrayscale();
  },

  applyFontSize() {
    document.documentElement.style.fontSize = `${this.settings.fontSize}%`;
    const indicator = document.getElementById('a11y-font-indicator');
    if (indicator) indicator.textContent = `${this.settings.fontSize}%`;
  },

  applyHighContrast() {
    document.documentElement.toggleAttribute('data-theme', this.settings.highContrast ? 'high-contrast' : false);
    const btn = document.querySelector('[data-a11y="contrast"]');
    if (btn) btn.classList.toggle('active', this.settings.highContrast);
  },

  applyGrayscale() {
    document.documentElement.toggleAttribute('data-theme', this.settings.grayscale ? 'grayscale' : false);
    const btn = document.querySelector('[data-a11y="grayscale"]');
    if (btn) btn.classList.toggle('active', this.settings.grayscale);
  },

  increaseFont() {
    if (this.settings.fontSize < 200) {
      this.settings.fontSize = Math.min(200, this.settings.fontSize + 10);
      this.saveSettings();
      this.applyFontSize();
    }
  },

  decreaseFont() {
    if (this.settings.fontSize > 50) {
      this.settings.fontSize = Math.max(50, this.settings.fontSize - 10);
      this.saveSettings();
      this.applyFontSize();
    }
  },

  toggleContrast() {
    this.settings.highContrast = !this.settings.highContrast;
    this.saveSettings();
    this.applyHighContrast();
  },

  toggleGrayscale() {
    this.settings.grayscale = !this.settings.grayscale;
    this.saveSettings();
    this.applyGrayscale();
  },

  toggleSpeech() {
    this.settings.speechEnabled = !this.settings.speechEnabled;
    const btn = document.querySelector('[data-a11y="speech"]');
    if (btn) btn.classList.toggle('active', this.settings.speechEnabled);
    if (this.settings.speechEnabled) {
      this.speak('Lectura por voz activada. Selecciona texto para escucharlo.');
      document.addEventListener('mouseup', this.handleSpeechSelect);
    } else {
      window.speechSynthesis?.cancel();
      document.removeEventListener('mouseup', this.handleSpeechSelect);
    }
  },

  handleSpeechSelect() {
    if (!Accessibility.settings.speechEnabled) return;
    const selection = window.getSelection()?.toString().trim();
    if (selection) {
      Accessibility.speak(selection);
    }
  },

  speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    window.speechSynthesis.speak(utterance);
  },

  createToolbar() {
    const toolbar = document.createElement('div');
    toolbar.className = 'a11y-toolbar';
    toolbar.setAttribute('role', 'toolbar');
    toolbar.setAttribute('aria-label', 'Barra de accesibilidad');
    
    toolbar.innerHTML = `
      <button class="a11y-btn" data-a11y="font-increase" title="Aumentar texto" aria-label="Aumentar tamaño de texto">A+</button>
      <button class="a11y-btn" data-a11y="font-decrease" title="Disminuir texto" aria-label="Disminuir tamaño de texto">A-</button>
      <button class="a11y-btn" data-a11y="contrast" title="Alto contraste" aria-label="Alternar alto contraste">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2v20z"/></svg>
      </button>
      <button class="a11y-btn" data-a11y="grayscale" title="Escala de grises" aria-label="Alternar escala de grises">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="2"/><path d="M2 12h20"/></svg>
      </button>
      <button class="a11y-btn" data-a11y="speech" title="Lectura por voz" aria-label="Alternar lectura por voz">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg>
      </button>
    `;

    document.body.appendChild(toolbar);

    toolbar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-a11y]');
      if (!btn) return;
      const action = btn.dataset.a11y;
      switch (action) {
        case 'font-increase': this.increaseFont(); break;
        case 'font-decrease': this.decreaseFont(); break;
        case 'contrast': this.toggleContrast(); break;
        case 'grayscale': this.toggleGrayscale(); break;
        case 'speech': this.toggleSpeech(); break;
      }
    });
  },

  setupKeyboardNav() {
    document.addEventListener('keydown', (e) => {
      // Ctrl+Shift+A to toggle accessibility panel
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        const firstBtn = document.querySelector('.a11y-btn');
        firstBtn?.focus();
      }
    });
  },

  setupAltTextMonitor() {
    // Monitor for images without alt text
    const observer = new MutationObserver(() => {
      document.querySelectorAll('img:not([alt])').forEach(img => {
        img.setAttribute('alt', '');
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
};

// Add ARIA landmarks support
document.addEventListener('DOMContentLoaded', () => {
  Accessibility.init();
});
