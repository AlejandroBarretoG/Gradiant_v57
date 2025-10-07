(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class PreviewManager {
        constructor(previewElement) {
            this.previewElement = previewElement;
            this.layer = null;
            this._initEventListeners();
        }

        update(layer) {
            this.layer = layer;
        }

        _initEventListeners() {
            this.previewElement.addEventListener('mousedown', e => {
                if (!this.layer) return;

                const rect = this.previewElement.getBoundingClientRect();
                
                if (this.layer.type === 'linear') {
                    const onAngleDrag = (moveEvent) => {
                        const centerX = rect.left + rect.width / 2;
                        const centerY = rect.top + rect.height / 2;
                        const angleRad = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX);
                        let angleDeg = Math.round(angleRad * 180 / Math.PI) + 90;
                        if (angleDeg < 0) angleDeg += 360;
                        this._dispatchEvent('previewInteraction', { type: 'angle', value: angleDeg });
                    };
                    document.addEventListener('mousemove', onAngleDrag);
                    document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onAngleDrag), { once: true });
                    onAngleDrag(e);
                }
                else if (this.layer.type === 'radial') {
                    if (e.ctrlKey) { // Drag size
                        const startX = e.clientX;
                        const startY = e.clientY;
                        const onSizeDrag = (moveEvent) => {
                            const dx = moveEvent.clientX - startX;
                            const dy = moveEvent.clientY - startY;
                            let widthPercent, heightPercent;
                            if (moveEvent.shiftKey) {
                                const distance = Math.hypot(dx, dy);
                                const proportionalSize = (distance / Math.min(rect.width, rect.height)) * 200;
                                widthPercent = proportionalSize;
                                heightPercent = proportionalSize;
                            } else {
                                widthPercent = (Math.abs(dx) / rect.width) * 200;
                                heightPercent = (Math.abs(dy) / rect.height) * 200;
                            }
                            const value = `${Math.round(widthPercent)}% ${Math.round(heightPercent)}%`;
                            this._dispatchEvent('previewInteraction', { type: 'shapeSize', value });
                        };
                        document.addEventListener('mousemove', onSizeDrag);
                        document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onSizeDrag), { once: true });
                        onSizeDrag(e);
                    }
                    else { // Drag position
                        const onPositionDrag = (moveEvent) => {
                            let x = Math.round((moveEvent.clientX - rect.left) / rect.width * 100);
                            let y = Math.round((moveEvent.clientY - rect.top) / rect.height * 100);
                            x = Math.max(0, Math.min(100, x));
                            y = Math.max(0, Math.min(100, y));
                            const value = `${x}% ${y}%`;
                            this._dispatchEvent('previewInteraction', { type: 'position', value });
                        };
                        document.addEventListener('mousemove', onPositionDrag);
                        document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onPositionDrag), { once: true });
                        onPositionDrag(e);
                    }
                } else if (this.layer.type === 'conic') {
                    if (e.ctrlKey) { // Arrastrar ángulo para Cónico
                        const onAngleDrag = (moveEvent) => {
                            let [centerXPercent, centerYPercent] = this.layer.position.split(' ').map(val => parseFloat(val) || 50);
                            const centerX = rect.left + (rect.width * centerXPercent / 100);
                            const centerY = rect.top + (rect.height * centerYPercent / 100);

                            const angleRad = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX);
                            let angleDeg = Math.round(angleRad * 180 / Math.PI);
                            if (angleDeg < 0) angleDeg += 360;
                            this._dispatchEvent('previewInteraction', { type: 'angle', value: angleDeg });
                        };
                        document.addEventListener('mousemove', onAngleDrag);
                        document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onAngleDrag), { once: true });
                        onAngleDrag(e);
                    } else { // Arrastrar posición para Cónico
                        const onPositionDrag = (moveEvent) => {
                            let x = Math.round((moveEvent.clientX - rect.left) / rect.width * 100);
                            let y = Math.round((moveEvent.clientY - rect.top) / rect.height * 100);
                            x = Math.max(0, Math.min(100, x));
                            y = Math.max(0, Math.min(100, y));
                            const value = `${x}% ${y}%`;
                            this._dispatchEvent('previewInteraction', { type: 'position', value });
                        };
                        document.addEventListener('mousemove', onPositionDrag);
                        document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onPositionDrag), { once: true });
                        onPositionDrag(e);
                    }
                }
            });
        }

        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.previewElement.dispatchEvent(event);
        }
    }

    window.GradiantTools.PreviewManager = PreviewManager;
})();
