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

        this.uniforms['ortho'].value = new Vector2(1, 1);
        this.uniforms['subsampleIndices'].value = new Vector2(0, 0);

        const textures = SMAATextures;
        const edgeDetectionTexture = textures[preset].edgeDetectionTexture;
        const blendWeightTexture = textures[preset].blendWeightTexture;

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

        this._edgeRenderTarget.setSize(w, h);
        this._blendRenderTarget.setSize(w, h);

        this.uniforms['ortho'].value.set(1 / w, 1 / h);
        super.setSize(w, h);
    }

    render(renderer, writeBuffer, readBuffer) {
        // Step 1: Edge detection
        this.uniforms['tDiffuse'].value = readBuffer.texture;
        this.uniforms['tDiffuse'].value.needsUpdate = true;

        renderer.setRenderTarget(this._edgeRenderTarget);
        this._fsQuad.material = this.material;
        this._fsQuad.render(renderer);

        // Step 2: Blend weights
        this.uniforms['edgesTexture'].value = this._edgeRenderTarget.texture;
        renderer.setRenderTarget(this._blendRenderTarget);
        this._fsQuad.render(renderer);

        // Step 3: Apply SMAA
        this.uniforms['tDiffuse'].value = readBuffer.texture;
        this.uniforms['blendTexture'].value = this._blendRenderTarget.texture;

        if (this.renderToScreen) {
            renderer.setRenderTarget(null);
            this._fsQuad.render(renderer);
        } else {
            renderer.setRenderTarget(writeBuffer);
            if (this.clear) renderer.clear();
            this._fsQuad.render(renderer);
        }
    }

    dispose() {
        super.dispose();
        this._edgeRenderTarget.dispose();
        this._blendRenderTarget.dispose();
    }
}

export { SMAAEffect, SMAAPreset };