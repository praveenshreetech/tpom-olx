export function toShortSlug(title, maxWords = 4) {
  if (!title) return 'product'
  const clean = String(title)
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/([a-z])\.([a-z])/g, '$1$2')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')

  const words = clean.split(' ').filter(Boolean).slice(0, maxWords)
  let slug = words.join('-').replace(/-+/g, '-').replace(/^-|-$/g, '')
  if (!slug) slug = 'product'
  if (slug.length > 40) slug = slug.slice(0, 40).replace(/-+$/g, '')
  return slug
}

export function attachProductSlugs(products = []) {
  const seen = new Set()
  return products.map((p) => {
    const base = toShortSlug(p.title)
    if (!seen.has(base)) {
      seen.add(base)
      return { ...p, slug: base }
    }
    return { ...p, slug: `${base}-${p.id}` }
  })
}

export function getProductHref(product) {
  if (!product) return '/'
  if (product.slug) return `/products/${product.slug}`
  return `/products/${toShortSlug(product.title)}`
}
