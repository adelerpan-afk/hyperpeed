import { ShaderPass } from './ShaderPass.js';
import { LuminosityHighPassShader } from '../shaders/LuminosityHighPassShader.js';
import { CopyShader } from '../shaders/CopyShader.js';
import { ShaderMaterial, UniformsUtils, Color, Vector2 } from 'three';

class BloomEffect {
    constructor(options = {}) {
        this.luminosityThreshold = options.luminosityThreshold || 0.2;
        this.luminositySmoothing = options.luminositySmoothing || 0.0;
        this.resolutionScale = options.resolutionScale || 1.0;
        this.intensity = options.intensity || 1.0;

        const shader = LuminosityHighPassShader;
        this.uniforms = UniformsUtils.clone(shader.uniforms);

        this.uniforms['luminosityThreshold'].value = this.luminosityThreshold;
        this.uniforms['smoothWidth'].value = this.luminositySmoothing;

        this._mainPass = new ShaderPass(shader);
        this._mainPass.material.uniforms = this.uniforms;
        this._mainPass.material.blending = 2;

        this._copyPass = new ShaderPass(CopyShader);
        this._copyPass.material.blending = 2;
    }

    render(renderer, writeBuffer, readBuffer) {
        this._mainPass.render(renderer, writeBuffer, readBuffer);
        // Apply intensity
        if (this.intensity !== 1.0) {
            this._copyPass.material.uniforms['opacity'].value = this.intensity;
            this._copyPass.render(renderer, writeBuffer, writeBuffer);
        }
    }

    setSize(width, height) {
        this._mainPass.setSize(width, height);
        this._copyPass.setSize(width, height);
    }

    dispose() {
        this._mainPass.dispose();
        this._copyPass.dispose();
    }
}

export { BloomEffect };