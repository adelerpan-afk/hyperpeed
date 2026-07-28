function generateSMAAEdgesTexture() {
    const size = 64;
    const data = new Uint8Array(size * size * 4);
    
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const i = (y * size + x) * 4;
            const isEdge = (x % 8 < 4) || (y % 8 < 4);
            data[i] = isEdge ? 255 : 0;
            data[i+1] = isEdge ? 255 : 0;
            data[i+2] = isEdge ? 255 : 0;
            data[i+3] = 255;
        }
    }
    
    return data;
}

function generateSMAAWeightsTexture() {
    const size = 64;
    const data = new Uint8Array(size * size * 4);
    
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const i = (y * size + x) * 4;
            const weight = Math.floor((x / size) * 255);
            data[i] = weight;
            data[i+1] = weight;
            data[i+2] = 0;
            data[i+3] = 255;
        }
    }
    
    return data;
}

class SMAAImageData {
    constructor() {
        this.width = 64;
        this.height = 64;
    }
}

const SMAATextures = {
    0: { // LOW
        edgeDetectionTexture: new SMAAImageData(),
        blendWeightTexture: new SMAAImageData()
    },
    1: { // MEDIUM
        edgeDetectionTexture: new SMAAImageData(),
        blendWeightTexture: new SMAAImageData()
    },
    2: { // HIGH
        edgeDetectionTexture: new SMAAImageData(),
        blendWeightTexture: new SMAAImageData()
    },
    3: { // ULTRA
        edgeDetectionTexture: new SMAAImageData(),
        blendWeightTexture: new SMAAImageData()
    }
};

// Initialize textures
for (const key in SMAATextures) {
    const tex = SMAATextures[key];
    tex.edgeDetectionTexture.data = generateSMAAEdgesTexture();
    tex.blendWeightTexture.data = generateSMAAWeightsTexture();
}

export { SMAATextures };
