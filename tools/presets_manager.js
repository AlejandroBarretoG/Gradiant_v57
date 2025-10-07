(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class PresetsManager {
        constructor() {
            this.dom = {
                presetsContainer: document.querySelector('.presets-container'),
                presets: document.querySelectorAll('.preset-swatch'),
            };
            this._initEventListeners();
        }

        _initEventListeners() {
            this.dom.presets.forEach(presetElement => {
                presetElement.addEventListener('click', () => {
                    const stopsData = JSON.parse(presetElement.dataset.stops);
                    this._dispatchEvent('presetSelected', { stops: stopsData });
                });
            });
        }

        // Dispara un evento personalizado para notificar a app.js
        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.dom.presetsContainer.dispatchEvent(event);
        }
    }

    window.GradiantTools.PresetsManager = PresetsManager;
})();