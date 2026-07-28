const SMAAShader = {
    uniforms: {
        tDiffuse: { value: null },
        edgesTexture: { value: null },
        blendTexture: { value: null },
        ortho: { value: new THREE.Vector2(1, 1) },
        subsampleIndices: { value: new THREE.Vector2(0, 0) }
    },
    vertexShader: `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,
    fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform sampler2D edgesTexture;
        uniform sampler2D blendTexture;
        uniform vec2 ortho;
        uniform vec2 subsampleIndices;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            vec4 edges = texture2D(edgesTexture, vUv);
            vec4 blend = texture2D(blendTexture, vUv);
            
            // Simple SMAA approximation
            vec2 offset = vec2(blend.r, blend.g) * ortho;
            vec4 smaaColor = texture2D(tDiffuse, vUv + offset);
            
            gl_FragColor = mix(color, smaaColor, edges.r);
        }
    `
};

import * as THREE from 'three';

export { SMAAShader };