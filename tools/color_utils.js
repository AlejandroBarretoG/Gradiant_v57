(function() {
    'use strict';
    // Se asegura de que el objeto global exista
    window.GradiantTools = window.GradiantTools || {};

    // --- FUNCIONES DE UTILIDAD DE COLOR ---

    function hexToRgb(hex) {
        let r = 0, g = 0, b = 0;
        if (hex.length == 4) {
            r = "0x" + hex[1] + hex[1];
            g = "0x" + hex[2] + hex[2];
            b = "0x" + hex[3] + hex[3];
        } else if (hex.length == 7) {
            r = "0x" + hex[1] + hex[2];
            g = "0x" + hex[3] + hex[4];
            b = "0x" + hex[5] + hex[6];
        }
        return { r: +r, g: +g, b: +b };
    }

    function rgbToHex(r, g, b) {
        const toHex = c => ("0" + Math.round(c).toString(16)).slice(-2);
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    function rgbToHsv(r, g, b) {
        r /= 255, g /= 255, b /= 255;
        let max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, v = max;
        let d = max - min;
        s = max == 0 ? 0 : d / max;
        if (max == min) { h = 0; } 
        else {
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }
        return { h: h * 360, s: s * 100, v: v * 100 };
    }

    function hsvToRgb(h, s, v) {
        s /= 100; v /= 100;
        let c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
        let r_prime, g_prime, b_prime;
        if (h >= 0 && h < 60) { [r_prime, g_prime, b_prime] = [c, x, 0]; }
        else if (h >= 60 && h < 120) { [r_prime, g_prime, b_prime] = [x, c, 0]; }
        else if (h >= 120 && h < 180) { [r_prime, g_prime, b_prime] = [0, c, x]; }
        else if (h >= 180 && h < 240) { [r_prime, g_prime, b_prime] = [0, x, c]; }
        else if (h >= 240 && h < 300) { [r_prime, g_prime, b_prime] = [x, 0, c]; }
        else { [r_prime, g_prime, b_prime] = [c, 0, x]; }
        return {
            r: Math.round((r_prime + m) * 255),
            g: Math.round((g_prime + m) * 255),
            b: Math.round((b_prime + m) * 255)
        };
    }

    // Se adjuntan las funciones al objeto global
    window.GradiantTools.hexToRgb = hexToRgb;
    window.GradiantTools.rgbToHex = rgbToHex;
    window.GradiantTools.rgbToHsv = rgbToHsv;
    window.GradiantTools.hsvToRgb = hsvToRgb;

})();