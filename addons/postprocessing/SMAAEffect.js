import { ShaderPass } from './ShaderPass.js';
import { SMAAShader } from '../shaders/SMAAShader.js';
import { SMAATextures } from '../textures/SMAATextures.js';
import { WebGLRenderTarget, HalfFloatType, LinearFilter, Vector2 } from 'three';

const SMAAPreset = {
    LOW: 0,
    MEDIUM: 1,
    HIGH: 2,
    ULTRA: 3
};

class SMAAEffect extends ShaderPass {
    constructor(options = {}) {
        const preset = options.preset || SMAAPreset.MEDIUM;
        const shader = SMAAShader;
        
        super(shader);

        // Inisialisasi uniforms yang mungkin belum ada
        if (!this.uniforms['ortho']) {
            this.uniforms['ortho'] = { value: new Vector2(1, 1) };
        }
        if (!this.uniforms['subsampleIndices']) {
            this.uniforms['subsampleIndices'] = { value: new Vector2(0, 0) };
        }
        if (!this.uniforms['edgesTexture']) {
            this.uniforms['edgesTexture'] = { value: null };
        }
        if (!this.uniforms['weightsTexture']) {
            this.uniforms['weightsTexture'] = { value: null };
        }
        if (!this.uniforms['blendTexture']) {
            this.uniforms['blendTexture'] = { value: null };
        }

        this.uniforms['ortho'].value = new Vector2(1, 1);
        this.uniforms['subsampleIndices'].value = new Vector2(0, 0);

        const textures = SMAATextures;
        const edgeDetectionTexture = textures[preset]?.edgeDetectionTexture || textures[0].edgeDetectionTexture;
        const blendWeightTexture = textures[preset]?.blendWeightTexture || textures[0].blendWeightTexture;

        this.uniforms['edgesTexture'].value = edgeDetectionTexture;
        this.uniforms['weightsTexture'].value = blendWeightTexture;

        this._edgeRenderTarget = new WebGLRenderTarget(1, 1, {
            type: HalfFloatType,
            minFilter: LinearFilter,
            magFilter: LinearFilter,
            stencilBuffer: false
        });

        this._blendRenderTarget = new WebGLRenderTarget(1, 1, {
            type: HalfFloatType,
            minFilter: LinearFilter,
            magFilter: LinearFilter,
            stencilBuffer: false
        });

        this.setSize(1, 1);
    }

    setSize(width, height) {
        const w = Math.floor(width);
        const h = Math.floor(height);

        if (this._edgeRenderTarget) {
            this._edgeRenderTarget.setSize(w, h);
        }
        if (this._blendRenderTarget) {
            this._blendRenderTarget.setSize(w, h);
        }

        if (this.uniforms && this.uniforms['ortho']) {
            this.uniforms['ortho'].value.set(1 / Math.max(w, 1), 1 / Math.max(h, 1));
        }
        
        // Panggil parent setSize
        if (super.setSize) {
            super.setSize(w, h);
        }
    }

    render(renderer, writeBuffer, readBuffer) {
        // Pastikan fsQuad ada
        if (!this._fsQuad) {
            console.warn('SMAAEffect: _fsQuad is not initialized');
            return;
        }

        // Step 1: Edge detection
        if (this.uniforms && this.uniforms['tDiffuse']) {
            this.uniforms['tDiffuse'].value = readBuffer.texture;
            if (this.uniforms['tDiffuse'].value) {
                this.uniforms['tDiffuse'].value.needsUpdate = true;
            }
        }

        if (this._edgeRenderTarget) {
            renderer.setRenderTarget(this._edgeRenderTarget);
            this._fsQuad.material = this.material;
            if (this._fsQuad.material) {
                this._fsQuad.render(renderer);
            }
        }

        // Step 2: Blend weights
        if (this.uniforms && this.uniforms['edgesTexture']) {
            this.uniforms['edgesTexture'].value = this._edgeRenderTarget ? this._edgeRenderTarget.texture : null;
        }
        
        if (this._blendRenderTarget) {
            renderer.setRenderTarget(this._blendRenderTarget);
            if (this._fsQuad.material) {
                this._fsQuad.render(renderer);
            }
        }

        // Step 3: Apply SMAA
        if (this.uniforms && this.uniforms['tDiffuse']) {
            this.uniforms['tDiffuse'].value = readBuffer.texture;
        }
        if (this.uniforms && this.uniforms['blendTexture']) {
            this.uniforms['blendTexture'].value = this._blendRenderTarget ? this._blendRenderTarget.texture : null;
        }

        if (this.renderToScreen) {
            renderer.setRenderTarget(null);
            if (this._fsQuad.material) {
                this._fsQuad.render(renderer);
            }
        } else {
            renderer.setRenderTarget(writeBuffer);
            if (this.clear) {
                renderer.clear();
            }
            if (this._fsQuad.material) {
                this._fsQuad.render(renderer);
            }
        }
    }

    dispose() {
        if (super.dispose) {
            super.dispose();
        }
        if (this._edgeRenderTarget) {
            this._edgeRenderTarget.dispose();
        }
        if (this._blendRenderTarget) {
            this._blendRenderTarget.dispose();
        }
    }
}

export { SMAAEffect, SMAAPreset };
