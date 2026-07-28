import { Pass } from './Pass.js';
import { FullScreenQuad } from './ShaderPass.js';

class EffectPass extends Pass {
    constructor(camera, ...effects) {
        super();

        this.camera = camera;
        this.effects = effects;
        this.needsSwap = true;

        this._fsQuad = new FullScreenQuad(null);
    }

    render(renderer, writeBuffer, readBuffer) {
        let currentTarget = readBuffer;

        for (let i = 0; i < this.effects.length; i++) {
            const effect = this.effects[i];
            const isLastEffect = i === this.effects.length - 1;
            const target = isLastEffect ? writeBuffer : readBuffer;

            if (effect._mainPass) {
                effect._mainPass.render(renderer, target, currentTarget);
            } else if (effect.render) {
                effect.render(renderer, target, currentTarget);
            }

            if (!isLastEffect) {
                currentTarget = target;
            }
        }

        if (this.renderToScreen) {
            const target = writeBuffer;
            this._fsQuad.material = this.effects[this.effects.length - 1]._mainPass.material;
            renderer.setRenderTarget(null);
            this._fsQuad.render(renderer);
        }
    }

    setSize(width, height) {
        for (const effect of this.effects) {
            if (effect.setSize) {
                effect.setSize(width, height);
            }
        }
    }

    dispose() {
        for (const effect of this.effects) {
            if (effect.dispose) {
                effect.dispose();
            }
        }
        this._fsQuad.dispose();
    }
}

export { EffectPass };