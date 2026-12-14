/**
 * Generates an optimized Cloudinary delivery URL with automatic format and compression
 */
export function getOptimizedImageUrl(url, options = {}) {
  if (!url) return '';
  
  // If not a Cloudinary URL, return as-is
  if (!url.includes('cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }

  const {
    width,
    height,
    crop = 'fill',
    quality = 'auto',
    format = 'auto'
  } = options;

  const transforms = [`f_${format}`, `q_${quality}`];
  if (width) transforms.push(`w_${width}`);
  if (height) transforms.push(`h_${height}`);
  if (width || height) transforms.push(`c_${crop}`);

  const transformString = transforms.join(',');
  return url.replace('/upload/', `/upload/${transformString}/`);
}
