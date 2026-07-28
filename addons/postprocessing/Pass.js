import { EventDispatcher } from 'three';

class Pass extends EventDispatcher {
    constructor() {
        super();
        this.enabled = true;
        this.needsSwap = true;
        this.clear = false;
        this.renderToScreen = false;
    }

    setSize(width, height) {}

    render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
        console.error('THREE.Pass: .render() must be implemented in derived pass.');
    }

    dispose() {}
}

export { Pass };