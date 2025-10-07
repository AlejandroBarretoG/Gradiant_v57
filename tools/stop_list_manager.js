(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class StopListManager {
        constructor(container) {
            this.container = container;
            this.layer = null;
            this._createUI();
            this._initEventListeners();
        }

        _createUI() {
            this.container.classList.add('stops-section');
            this.container.innerHTML = `
                <p class="section-title">PARADAS</p>
                <div class="stop-list"></div>
            `;
            this.listContainer = this.container.querySelector('.stop-list');
        }

        update(layer) {
            this.layer = layer;
            this.render();
        }

        render() {
            if (!this.layer) return;
            const { rgbToHex } = window.GradiantTools;

            this.listContainer.innerHTML = '';
            this.layer.stops.forEach((stop, index) => {
                const itemEl = document.createElement('div');
                itemEl.className = 'stop-item';
                itemEl.dataset.index = index;
                if (index === this.layer.activeStopIndex) {
                    itemEl.classList.add('active');
                }

                const colorPreview = document.createElement('div');
                colorPreview.className = 'stop-color-preview';
                colorPreview.style.backgroundColor = `rgba(${stop.color.r}, ${stop.color.g}, ${stop.color.b}, ${stop.color.a})`;

                const hexInput = document.createElement('input');
                hexInput.type = 'text';
                hexInput.value = rgbToHex(stop.color.r, stop.color.g, stop.color.b);
                hexInput.dataset.index = index;

                const posInput = document.createElement('input');
                posInput.type = 'number';
                posInput.value = stop.position;
                posInput.dataset.index = index;

                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-stop';
                deleteBtn.innerHTML = '&times;';
                deleteBtn.dataset.index = index;

                itemEl.append(colorPreview, hexInput, posInput, deleteBtn);
                this.listContainer.appendChild(itemEl);
            });
        }

        _initEventListeners() {
            this.container.addEventListener('click', e => {
                const item = e.target.closest('.stop-item');
                if (!item) return;

                const index = parseInt(item.dataset.index, 10);

                if (e.target.classList.contains('delete-stop')) {
                    this._dispatchEvent('stopListAction', { type: 'delete', index });
                } else {
                    this._dispatchEvent('stopListAction', { type: 'select', index });
                }
            });

            this.container.addEventListener('change', e => {
                if (!e.target.dataset.index) return;
                const index = parseInt(e.target.dataset.index, 10);
                if (e.target.type === 'text') { // Input HEX
                    const color = window.GradiantTools.hexToRgb(e.target.value);
                    if(color) this._dispatchEvent('stopListAction', { type: 'changeColor', index, color });
                } else if (e.target.type === 'number') { // Input de Posición
                    const position = parseInt(e.target.value, 10);
                    this._dispatchEvent('stopListAction', { type: 'changePosition', index, position });
                }
            });
        }

        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.container.dispatchEvent(event);
        }
    }

    window.GradiantTools.StopListManager = StopListManager;
})();
