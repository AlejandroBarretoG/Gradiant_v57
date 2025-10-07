(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    const initialize = () => {
        if (!document.querySelector('.gradient-generator')) {
            console.error("Error Crítico: El DOM no está listo o el contenedor principal '.gradient-generator' no existe.");
            return;
        }

        const { hexToRgb, rgbToHex, GradientSlider, ColorPicker, LayerManager, SettingsManager, StopListManager, PresetsManager, VisualizersManager, PreviewManager } = window.GradiantTools;

        window.GradiantTools.generateSingleGradientCss = function(layer) {
            const stopsString = layer.stops.map(s => `rgba(${s.color.r}, ${s.color.g}, ${s.color.b}, ${s.color.a}) ${s.position}%`).join(', ');
            switch (layer.type) {
                case 'linear':
                    return `linear-gradient(${layer.angle}deg, ${stopsString})`;
                case 'radial':
                    return `radial-gradient(ellipse ${layer.shapeSize} at ${layer.position}, ${stopsString})`;
                case 'conic':
                    return `conic-gradient(from ${layer.angle}deg at ${layer.position}, ${stopsString})`;
                default:
                    return '';
            }
        };

        let state = {
            layers: [{
                visible: true,
                type: 'linear',
                blendMode: 'normal',
                angle: 90,
                shapeSize: '50% 50%',
                position: 'center',
                stops: [
                    { color: { r: 131, g: 58, b: 180, a: 1 }, position: 0 },
                    { color: { r: 253, g: 29, b: 29, a: 1 }, position: 50 },
                    { color: { r: 252, g: 176, b: 69, a: 1 }, position: 100 }
                ],
                activeStopIndex: 1,
                isSketchActive: false, // Unified sketch state
            }],
            activeLayerIndex: 0,
        };

        const dom = {
            gradientGenerator: document.querySelector('.gradient-generator'),
            settingsContainer: document.querySelector('.settings-container'),
            presetsContainer: document.querySelector('.presets-container'),
            gradientPreview: document.getElementById('gradient-preview'),
            gradientBar: document.getElementById('gradient-bar'),
            stopInputsContainer: document.getElementById('stop-inputs'),
            stopList: document.getElementById('stop-list'),
            layerList: document.getElementById('layer-list'),
            angleRow: document.getElementById('angle-row'),
            radialSizeRow: document.getElementById('radial-size-row'),
            radialPositionRow: document.getElementById('radial-position-row'),
            xyInputsContainer: document.getElementById('xy-inputs-container'),
        };

        const gradientSlider = new GradientSlider(dom.gradientBar, dom.stopInputsContainer);
        const colorPicker = new ColorPicker();
        const layerManager = new LayerManager({
            layerList: document.getElementById('layer-list'),
            addLayerBtn: document.getElementById('add-layer-btn'),
            deleteLayerBtn: document.getElementById('delete-layer-btn'),
            duplicateLayerBtn: document.getElementById('duplicate-layer-btn'),
            moveLayerUpBtn: document.getElementById('move-layer-up-btn'),
            moveLayerDownBtn: document.getElementById('move-layer-down-btn'),
        });
        const settingsManager = new SettingsManager();
        const stopListManager = new StopListManager(dom.stopList);
        new PresetsManager();
        const visualizersManager = new VisualizersManager();
        const previewManager = new PreviewManager(dom.gradientPreview);

        function updateUI() {
            const activeLayer = state.layers[state.activeLayerIndex];
            if (!activeLayer) return;

            updateControlsVisibility();

            const visibleLayers = state.layers.filter(l => l.visible);
            const allGradients = visibleLayers.map(layer => window.GradiantTools.generateSingleGradientCss(layer)).reverse();

            dom.gradientPreview.style.background = allGradients.join(', ');
            dom.gradientPreview.style.backgroundBlendMode = visibleLayers.map(l => l.blendMode).slice(0, -1).reverse().join(', ');

            gradientSlider.update(activeLayer);
            layerManager.update(state.layers, state.activeLayerIndex);
            settingsManager.update(activeLayer);
            stopListManager.update(activeLayer);
            
            visualizersManager.update(activeLayer);
            visualizersManager.toggleAngle(activeLayer.isSketchActive && activeLayer.type === 'linear');
            visualizersManager.togglePosition(activeLayer.isSketchActive && activeLayer.type === 'radial');
            visualizersManager.toggleConic(activeLayer.isSketchActive && activeLayer.type === 'conic');

            previewManager.update(activeLayer);
            updateColorControls();
        }

        function updateColorControls() {
            const activeLayer = state.layers[state.activeLayerIndex];
            const activeStop = activeLayer.stops[activeLayer.activeStopIndex];
            if (!activeStop) return;
            colorPicker.update(activeStop.color);
        }

        function updateControlsVisibility() {
            const activeLayer = state.layers[state.activeLayerIndex];
            const isLinear = activeLayer.type === 'linear';
            const isRadial = activeLayer.type === 'radial';
            const isConic = activeLayer.type === 'conic';

            dom.angleRow.style.display = isLinear || isConic ? 'flex' : 'none';
            dom.radialSizeRow.style.display = isRadial ? 'flex' : 'none';
            dom.radialPositionRow.style.display = isRadial || isConic ? 'flex' : 'none';
            dom.xyInputsContainer.style.display = (isRadial || isConic) && activeLayer.position.includes('%') ? 'flex' : 'none';

            dom.gradientPreview.classList.toggle('is-draggable', !isLinear);
        }

        function setActiveStop(index) {
            state.layers[state.activeLayerIndex].activeStopIndex = parseInt(index, 10);
            updateUI();
        }

        function updateActiveColor(newColor) {
            const activeLayer = state.layers[state.activeLayerIndex];
            const stop = activeLayer.stops[activeLayer.activeStopIndex];
            stop.color = { ...stop.color, ...newColor };
            updateUI();
        }

        function getColorAtPosition(position, stops) {
            const sortedStops = [...stops].sort((a, b) => a.position - b.position);
            if (position <= sortedStops[0].position) return { ...sortedStops[0].color };
            if (position >= sortedStops[sortedStops.length - 1].position) return { ...sortedStops[sortedStops.length - 1].color };
            let stop1, stop2;
            for (let i = 0; i < sortedStops.length - 1; i++) {
                if (position >= sortedStops[i].position && position <= sortedStops[i + 1].position) {
                    stop1 = sortedStops[i];
                    stop2 = sortedStops[i + 1];
                    break;
                }
            }
            if (!stop1 || !stop2) return { r: 0, g: 0, b: 0, a: 1 };
            const positionRatio = (position - stop1.position) / (stop2.position - stop1.position);
            const r = Math.round(stop1.color.r + (stop2.color.r - stop1.color.r) * positionRatio);
            const g = Math.round(stop1.color.g + (stop2.color.g - stop1.color.g) * positionRatio);
            const b = Math.round(stop1.color.b + (stop2.color.b - stop1.color.b) * positionRatio);
            const a = stop1.color.a + (stop2.color.a - stop1.color.a) * positionRatio;
            return { r, g, b, a };
        }

        dom.gradientGenerator.addEventListener('colorChange', e => updateActiveColor(e.detail.color));
        dom.gradientBar.addEventListener('stopSelect', e => setActiveStop(e.detail.index));
        dom.gradientBar.addEventListener('stopRemove', e => {
            const activeLayer = state.layers[state.activeLayerIndex];
            if (activeLayer.stops.length <= 2) return;
            activeLayer.stops.splice(e.detail.index, 1);
            if (activeLayer.activeStopIndex >= e.detail.index) {
                activeLayer.activeStopIndex = Math.max(0, activeLayer.activeStopIndex - 1);
            }
            updateUI();
        });
        dom.gradientBar.addEventListener('stopMove', e => {
            const activeLayer = state.layers[state.activeLayerIndex];
            const stopToMove = activeLayer.stops[e.detail.index];
            stopToMove.position = e.detail.position;
            activeLayer.stops.sort((a, b) => a.position - b.position);
            activeLayer.activeStopIndex = activeLayer.stops.indexOf(stopToMove);
            updateUI();
        });
        dom.gradientBar.addEventListener('stopAdd', e => {
            const activeLayer = state.layers[state.activeLayerIndex];
            const newColor = getColorAtPosition(e.detail.position, activeLayer.stops);
            const newStop = { color: newColor, position: e.detail.position };
            activeLayer.stops.push(newStop);
            activeLayer.stops.sort((a, b) => a.position - b.position);
            activeLayer.activeStopIndex = activeLayer.stops.indexOf(newStop);
            updateUI();
        });
        dom.layerList.addEventListener('layerAction', e => {
            const { type, index, blendMode } = e.detail;
            const currentIndex = state.activeLayerIndex;
            switch (type) {
                case 'add':
                    state.layers.push(JSON.parse(JSON.stringify(state.layers[currentIndex])));
                    state.activeLayerIndex = state.layers.length - 1;
                    break;
                case 'delete':
                    if (state.layers.length > 1) {
                        state.layers.splice(currentIndex, 1);
                        state.activeLayerIndex = Math.max(0, currentIndex - 1);
                    }
                    break;
                case 'duplicate':
                    state.layers.splice(currentIndex + 1, 0, JSON.parse(JSON.stringify(state.layers[currentIndex])));
                    state.activeLayerIndex++;
                    break;
                case 'moveUp':
                    if (currentIndex > 0) {
                        const [m] = state.layers.splice(currentIndex, 1);
                        state.layers.splice(currentIndex - 1, 0, m);
                        state.activeLayerIndex--;
                    }
                    break;
                case 'moveDown':
                    if (currentIndex < state.layers.length - 1) {
                        const [m] = state.layers.splice(currentIndex, 1);
                        state.layers.splice(currentIndex + 1, 0, m);
                        state.activeLayerIndex++;
                    }
                    break;
                case 'select':
                    state.activeLayerIndex = index;
                    break;
                case 'toggleVisibility':
                    state.layers[index].visible = !state.layers[index].visible;
                    break;
                case 'changeBlendMode':
                    state.layers[index].blendMode = blendMode;
                    break;
                case 'toggleSketchVisualizer':
                    state.layers[index].isSketchActive = !state.layers[index].isSketchActive;
                    break;
            }
            updateUI();
        });
        dom.settingsContainer.addEventListener('settingChange', e => {
            const { setting, value } = e.detail;
            const activeLayer = state.layers[state.activeLayerIndex];
            const keyMap = { gradienttype: 'type', angle: 'angle', radialsize: 'shapeSize', radialposition: 'position' };
            
            if (keyMap[setting]) {
                activeLayer[keyMap[setting]] = value;
            }
            updateUI();
        });
        dom.stopList.addEventListener('stopListAction', e => {
            const { type, index, color, position } = e.detail;
            const activeLayer = state.layers[state.activeLayerIndex];
            switch (type) {
                case 'select':
                    setActiveStop(index);
                    break;
                case 'delete':
                    if (activeLayer.stops.length > 2) {
                        activeLayer.stops.splice(index, 1);
                        if (activeLayer.activeStopIndex >= index) {
                            activeLayer.activeStopIndex = Math.max(0, activeLayer.activeStopIndex - 1);
                        }
                        updateUI();
                    }
                    break;
                case 'changeColor':
                    Object.assign(activeLayer.stops[index].color, color);
                    updateUI();
                    break;
                case 'changePosition':
                    activeLayer.stops[index].position = position;
                    updateUI();
                    break;
            }
        });
        dom.presetsContainer.addEventListener('presetSelected', e => {
            const activeLayer = state.layers[state.activeLayerIndex];
            activeLayer.stops = e.detail.stops.map(s => ({ color: { ...hexToRgb(s.color), a: 1 }, position: s.position }));
            setActiveStop(0);
        });
        dom.gradientPreview.addEventListener('previewInteraction', e => {
            const { type, value } = e.detail;
            const activeLayer = state.layers[state.activeLayerIndex];

            if (type === 'shapeSize' && !activeLayer.shapeSize.includes('%')) {
                activeLayer.shapeSize = '50% 50%';
            }
            if (type === 'position' && !activeLayer.position.includes('%')) {
                activeLayer.position = '50% 50%';
            }

            const keyMap = { angle: 'angle', shapeSize: 'shapeSize', position: 'position' };
            if (keyMap[type]) {
                activeLayer[keyMap[type]] = value;
            }
            updateUI();
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Delete' || e.key === 'Backspace') {
                const activeLayer = state.layers[state.activeLayerIndex];
                if (activeLayer.stops.length > 2) {
                    activeLayer.stops.splice(activeLayer.activeStopIndex, 1);
                    activeLayer.activeStopIndex = Math.max(0, activeLayer.activeStopIndex - 1);
                    updateUI();
                }
            }
        });

        updateUI();
    };

    window.GradiantTools.initializeApp = initialize;

})();