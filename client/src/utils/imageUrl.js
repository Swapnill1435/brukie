/**
 * Resolve a product image URL regardless of storage backend.
 *
 * - Cloudinary images: already a full HTTPS URL → use as-is
 * - placehold.co placeholders: already HTTPS → use as-is
 * - Legacy local uploads (/uploads/…): prefix with the API server origin
 * - null / undefined: return a category-appropriate placeholder
 */

const FALLBACK = 'https://placehold.co/400x500/111122/9b5de5?text=Art&font=oswald';

const CATEGORY_PLACEHOLDERS = {
  Marvel: 'https://placehold.co/400x500/1a0a0a/ff4d4d?text=Marvel+Art&font=oswald',
  DC: 'https://placehold.co/400x500/0a0a1a/4f8ef7?text=DC+Art&font=oswald',
  Anime: 'https://placehold.co/400x500/120a1a/c084fc?text=Anime+Art&font=oswald',
  Gaming: 'https://placehold.co/400x500/0a1a1a/00f5ff?text=Gaming+Art&font=oswald',
  '3D Art': 'https://placehold.co/400x500/1a1a0a/ffd60a?text=3D+Art&font=oswald',
  'Sci-Fi': 'https://placehold.co/400x500/0a1a0a/00f5ff?text=Sci-Fi+Art&font=oswald',
  Custom: 'https://placehold.co/400x500/0a1a0a/22c55e?text=Custom+Art&font=oswald',
};

/**
 * @param {string|undefined} imgPath  Raw image path from the database
 * @param {string} [category]         Optional product category for themed fallback
 * @returns {string} Resolved absolute image URL
 */
export const getImageUrl = (imgPath, category) => {
  if (!imgPath) {
    return CATEGORY_PLACEHOLDERS[category] || FALLBACK;
  }
  if (imgPath.startsWith('http')) {
    // Already an absolute URL (Cloudinary, placehold.co, etc.)
    return imgPath;
  }
  // Legacy local path — prefix with the backend origin
  const apiBase = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  return `${apiBase}${imgPath}`;
};

export { CATEGORY_PLACEHOLDERS, FALLBACK };
