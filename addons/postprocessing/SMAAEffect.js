constructor(options = {}) {
    const preset = options.preset || SMAAPreset.MEDIUM;
    const shader = SMAAShader;
    
    super(shader);

    // TAMBAHKAN INI - Inisialisasi uniforms yang mungkin belum ada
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
