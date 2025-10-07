(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class GradientSlider {
        constructor(gradientBar, stopInputsContainer) {
            this.gradientBar = gradientBar;
            this.stopInputsContainer = stopInputsContainer;
            this.stops = [];
            this.activeStopIndex = 0;
            this.layer = null;

            this._initEventListeners();
        }

        update(layer) {
            this.layer = layer;
            this.stops = layer.stops;
            this.activeStopIndex = layer.activeStopIndex;
            this.render();
        }

        render() {
            if (!this.layer) return;

            this.gradientBar.innerHTML = '';
            this.stopInputsContainer.innerHTML = '';
            // Llama a la función global que ahora vive en app.js
            this.gradientBar.style.background = window.GradiantTools.generateSingleGradientCss(this.layer);

            this.stops.forEach((stop, index) => {
                const stopEl = document.createElement('div');
                stopEl.className = 'color-stop';
                stopEl.style.left = `${stop.position}%`;
                stopEl.style.backgroundColor = `rgba(${stop.color.r}, ${stop.color.g}, ${stop.color.b}, ${stop.color.a})`;
                stopEl.dataset.index = index;
                if (index === this.activeStopIndex) {
                    stopEl.classList.add('active');
                }
                this.gradientBar.appendChild(stopEl);

                const inputEl = document.createElement('input');
                inputEl.type = 'number';
                inputEl.value = stop.position;
                inputEl.dataset.index = index;
                if (index === this.activeStopIndex) {
                    inputEl.classList.add('active');
                }
                this.stopInputsContainer.appendChild(inputEl);
            });
        }

        _initEventListeners() {
            this.gradientBar.addEventListener('mousedown', e => {
                if (e.target.classList.contains('color-stop')) {
                    this._handleStopMouseDown(e);
                } else {
                    this._handleBarMouseDown(e);
                }
            });
        }

        _handleStopMouseDown(e) {
            const index = parseInt(e.target.dataset.index, 10);
            
            this._dispatchEvent('stopSelect', { index });

            if (e.detail === 2) { // Doble clic
                if (this.stops.length > 2) {
                    this._dispatchEvent('stopRemove', { index });
                }
                return;
            }

            const onMouseMove = (moveEvent) => {
                const rect = this.gradientBar.getBoundingClientRect();
                let percent = (moveEvent.clientX - rect.left) / rect.width * 100;
                percent = Math.round(Math.max(0, Math.min(100, percent)));
                
                this._dispatchEvent('stopMove', { index, position: percent });
            };

            const onMouseUp = () => {
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            };

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp, { once: true });
        }

        _handleBarMouseDown(e) {
            const rect = this.gradientBar.getBoundingClientRect();
            const position = Math.round((e.clientX - rect.left) / rect.width * 100);
            this._dispatchEvent('stopAdd', { position });
        }
        
        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, {
                detail,
                bubbles: true,
                cancelable: true
            });
            this.gradientBar.dispatchEvent(event);
        }
    }

    window.GradiantTools.GradientSlider = GradientSlider;
})();