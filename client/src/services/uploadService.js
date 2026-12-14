import api from './api.js';

export const uploadService = {
  /**
   * Request upload configuration/signature and upload image to active provider
   * (Cloudflare R2 / Cloudflare Images / Local Disk via server, or direct Cloudinary).
   */
  async uploadImage(file, folder = 'jahzbuilds/projects') {
    // 1. Check active provider / request signature from Express backend
    const signatureData = await api.post('/api/uploads/signature', { folder });

    // 2. Upload through backend API when using Cloudflare R2, Cloudflare Images, or local storage
    if (
      signatureData.useServerUpload ||
      signatureData.provider !== 'cloudinary' ||
      signatureData.signature === 'mock_signature_dev' ||
      !signatureData.apiKey ||
      signatureData.apiKey === 'mock_key'
    ) {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const response = await api.post('/api/uploads/media', {
        image: base64,
        filename: file.name,
        folder
      });

      return {
        url: response.url,
        publicId: response.publicId,
        provider: response.provider
      };
    }

    // 3. Direct signed upload to Cloudinary API (legacy fallback when Cloudinary is active)
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', signatureData.apiKey);
    formData.append('timestamp', signatureData.timestamp);
    formData.append('signature', signatureData.signature);
    formData.append('folder', signatureData.folder);

    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`;

    const response = await fetch(cloudinaryUrl, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Cloudinary upload failed: ${errText}`);
    }

    const data = await response.json();
    return {
      url: data.secure_url,
      publicId: data.public_id,
      provider: 'cloudinary'
    };
  },

  async deleteAsset(publicId) {
    return api.delete('/api/uploads', { params: { publicId } });
  }
};
