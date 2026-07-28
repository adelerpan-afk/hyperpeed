import { ShaderMaterial, UniformsUtils } from 'three';
import { Pass } from './Pass.js';

class ShaderPass extends Pass {
    constructor(shader, textureID = 'tDiffuse') {
        super();

        this.textureID = textureID;

        if (shader instanceof ShaderMaterial) {
            this.uniforms = shader.uniforms;
            this.material = shader;
        } else {
            this.uniforms = UniformsUtils.clone(shader.uniforms);
            this.material = new ShaderMaterial({
                defines: Object.assign({}, shader.defines),
                uniforms: this.uniforms,
                vertexShader: shader.vertexShader,
                fragmentShader: shader.fragmentShader
            });
        }

        this.fsQuad = new FullScreenQuad(this.material);
    }

    render(renderer, writeBuffer, readBuffer) {
        if (this.uniforms[this.textureID]) {
            this.uniforms[this.textureID].value = readBuffer.texture;
        }

        this.fsQuad.material = this.material;

        if (this.renderToScreen) {
            renderer.setRenderTarget(null);
            this.fsQuad.render(renderer);
        } else {
            renderer.setRenderTarget(writeBuffer);
            if (this.clear) renderer.clear();
            this.fsQuad.render(renderer);
        }
    }

    setSize(width, height) {}

    dispose() {
        this.material.dispose();
        this.fsQuad.dispose();
    }
}

class FullScreenQuad {
    constructor(material) {
        this.material = material;
        this._camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
        this._geometry = new PlaneGeometry(2, 2);
        this._mesh = new Mesh(this._geometry, this.material);
    }

    render(renderer) {
        renderer.render(this._mesh, this._camera);
    }

    dispose() {
        this._geometry.dispose();
        this._mesh = null;
    }
}

import { OrthographicCamera, PlaneGeometry, Mesh } from 'three';

export { ShaderPass, FullScreenQuad };