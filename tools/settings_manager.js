(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class SettingsManager {
        constructor() {
            this.dom = {
                settingsContainer: document.querySelector('.settings-container'),
                gradientType: document.getElementById('gradient-type'),
                inputAngle: document.getElementById('input-angle'),
                radialPosition: document.getElementById('radial-position'),
                ellipseX: document.getElementById('ellipse-x'),
                ellipseY: document.getElementById('ellipse-y'),
                posX: document.getElementById('pos-x'),
                posY: document.getElementById('pos-y'),
            };
            this.layer = null;
            this._initEventListeners();
        }

        update(layer) {
            this.layer = layer;
            this.render();
        }

        render() {
            if (!this.layer) return;

            this.dom.gradientType.value = this.layer.type;
            this.dom.inputAngle.value = this.layer.angle;

            const [shapeX, shapeY] = this.layer.shapeSize.split(' ').map(s => parseFloat(s) || 50);
            this.dom.ellipseX.value = shapeX;
            this.dom.ellipseY.value = shapeY;
            
            if (this.layer.position.includes('%')) {
                this.dom.radialPosition.value = 'custom';
                const [x, y] = this.layer.position.split(' ');
                this.dom.posX.value = parseFloat(x) || 50;
                this.dom.posY.value = parseFloat(y) || 50;
            } else {
                this.dom.radialPosition.value = this.layer.position;
            }
        }

        _initEventListeners() {
            this.dom.settingsContainer.addEventListener('change', e => {
                const target = e.target;
                const setting = target.id.replace('input-', '').replace('gradient-', 'gradient').replace('radial-', 'radial');
                let value = target.value;
                
                if (setting === 'radialposition' && value === 'custom') {
                    value = `${this.dom.posX.value}% ${this.dom.posY.value}%`;
                }

                this._dispatchEvent('settingChange', { setting, value });
            });

            const handleCustomInput = () => {
                const sizeValue = `${this.dom.ellipseX.value}% ${this.dom.ellipseY.value}%`;
                const posValue = `${this.dom.posX.value}% ${this.dom.posY.value}%`;
                
                this._dispatchEvent('settingChange', { setting: 'radialsize', value: sizeValue });
                
                if (this.dom.radialPosition.value === 'custom') {
                    this._dispatchEvent('settingChange', { setting: 'radialposition', value: posValue });
                }
            };
            
            this.dom.ellipseX.addEventListener('input', handleCustomInput);
            this.dom.ellipseY.addEventListener('input', handleCustomInput);
            this.dom.posX.addEventListener('input', handleCustomInput);
            this.dom.posY.addEventListener('input', handleCustomInput);
        }

        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.dom.settingsContainer.dispatchEvent(event);
        }
    }

    window.GradiantTools.SettingsManager = SettingsManager;
})();