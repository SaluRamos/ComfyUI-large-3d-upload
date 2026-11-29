const { api } = window.comfyAPI.api;
const { app } = window.comfyAPI.app;
const MAX_3D_UPLOAD_MB = 1024;

async function raiseLoad3DUploadLimit() {
  try {
    const response = await api.fetchApi('/large_3d_upload/frontend_module');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { url, export: exportName } = await response.json();
    const module = await import(url);
    const Load3dUtils = module[exportName];
    if (!Load3dUtils) throw new Error('Load3dUtils não foi exportado pelo frontend.');

    // ComfyUI's current frontend hardcodes this class limit at 100 MB.
    Object.defineProperty(Load3dUtils, 'MAX_UPLOAD_SIZE_MB', {
      configurable: true,
      writable: true,
      value: MAX_3D_UPLOAD_MB
    });
    console.info(`[Large 3D Upload] Limite do node Load 3D: ${MAX_3D_UPLOAD_MB} MB`);
  } catch (error) {
    console.error('[Large 3D Upload] Não foi possível ajustar o limite:', error);
  }
}

raiseLoad3DUploadLimit();
app.registerExtension({
  name: 'Comfy.Large3DUpload',
  setup() { raiseLoad3DUploadLimit(); }
});
