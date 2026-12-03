import pool from './db.js'
import { attachProductSlugs } from './slug.js'

// ── Products ──────────────────────────────────────────────────

export async function getAllProducts(data = {}) {
  const { category, search, limit = 50, offset = 0 } = data
  let sql = `
    SELECT p.id, p.title, p.price, p.location, p.views_count, p.created_at, p.status,
           p.description, p.property_type, p.is_featured, p.is_urgent,
           c.name AS category, c.slug AS category_slug,
           (SELECT image_url FROM product_images
            WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS primary_image,
           (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) AS images_count
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.status IN ('active', 'sold')`
  const params = []
  if (category) { sql += ' AND c.slug = ?'; params.push(category) }
  if (data.property_type) { sql += ' AND p.property_type = ?'; params.push(data.property_type) }
  if (search)   { sql += ' AND p.title LIKE ?'; params.push(`%${search}%`) }
  sql += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?'
  params.push(limit, offset)
  const [rows] = await pool.query(sql, params)
  return attachProductSlugs(rows)
}

export async function getProductById(idOrSlug, { incrementViews = true } = {}) {
  const raw = decodeURIComponent(String(idOrSlug || '')).trim()
  if (!raw) return null

  let product = null

  if (/^\d+$/.test(raw)) {
    const [[row]] = await pool.query(`
      SELECT p.*, c.name AS category
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = ? AND p.status IN ('active', 'sold')`, [Number(raw)])
    product = row || null
  } else {
    const [rows] = await pool.query(`
      SELECT p.*, c.name AS category
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.status IN ('active', 'sold')
      ORDER BY p.created_at DESC`)
    const withSlugs = attachProductSlugs(rows)
    product = withSlugs.find((r) => r.slug === raw) || null
  }

  if (!product) return null
  const [images] = await pool.query(
    'SELECT image_url, is_primary FROM product_images WHERE product_id = ? ORDER BY sort_order', [product.id])
  if (incrementViews) {
    await pool.query('UPDATE products SET views_count = views_count + 1 WHERE id = ?', [product.id])
  }
  return { ...product, images }
}

export async function getAllProductsAdmin() {
  const [rows] = await pool.query(`
    SELECT p.id, p.title, p.price, p.location, p.status, p.views_count, p.created_at,
           c.name AS category,
           (SELECT image_url FROM product_images
            WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS primary_image
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    ORDER BY p.created_at DESC`)
  return rows
}

export async function createProduct({ category_id, title, description, price, location,
                                      model, ownership, year, kilometers, expected_price, property_type, images = [] }) {
  const [result] = await pool.query(
    `INSERT INTO products 
     (category_id, title, description, price, location, model, ownership, year, kilometers, expected_price, property_type) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [category_id || null, title, description, price, location,
     model || null, ownership || null, year || null, kilometers || null, expected_price || null, property_type || null])
  const productId = result.insertId
  if (images.length > 0) {
    const imageRows = images.map((url, i) => [productId, url, i === 0 ? 1 : 0, i])
    await pool.query('INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES ?', [imageRows])
  }
  return productId
}

export async function updateProductStatus(id, status) {
  await pool.query('UPDATE products SET status = ? WHERE id = ?', [status, id])
}

export async function deleteProduct(id) {
  await pool.query('DELETE FROM products WHERE id = ?', [id])
}

export async function getCategories() {
  const [rows] = await pool.query(`
    SELECT c.*, COUNT(p.id) AS count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id AND p.status IN ('active', 'sold')
    GROUP BY c.id
    ORDER BY c.name
  `)
  return rows
}

// ── Seller Submissions ────────────────────────────────────────

export async function createSubmission(data) {
  const { seller_name, seller_phone, seller_whatsapp, seller_email,
          product_title, description, price, location, image_urls, contact_method, category_id,
          model, ownership, year, kilometers, expected_price, property_type } = data
  const [result] = await pool.query(`
    INSERT INTO seller_submissions
      (seller_name, seller_phone, seller_whatsapp, seller_email,
       product_title, description, price, location, image_urls, contact_method, category_id,
       model, ownership, year, kilometers, expected_price, property_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [seller_name, seller_phone, seller_whatsapp || null, seller_email || null,
     product_title, description || null, price || null, location || null,
     image_urls || null, contact_method, category_id || null,
     model || null, ownership || null, year || null, kilometers || null, expected_price || null, property_type || null])
  return result.insertId
}

export async function getAllSubmissions() {
  const [rows] = await pool.query(`
    SELECT s.*, c.name AS category_name
    FROM seller_submissions s
    LEFT JOIN categories c ON s.category_id = c.id
    ORDER BY s.created_at DESC`)
  return rows
}

export async function updateSubmissionStatus(id, status, admin_notes) {
  await pool.query(
    'UPDATE seller_submissions SET status = ?, admin_notes = ? WHERE id = ?',
    [status, admin_notes || null, id])
}

export async function deleteSubmission(id) {
  await pool.query('DELETE FROM seller_submissions WHERE id = ?', [id])
}

// ── Buyer Inquiries ───────────────────────────────────────────

export async function createInquiry(data) {
  const { product_id, buyer_name, buyer_phone, buyer_email, message, contact_method } = data
  const [result] = await pool.query(`
    INSERT INTO inquiries (product_id, buyer_name, buyer_phone, buyer_email, message, contact_method)
    VALUES (?, ?, ?, ?, ?, ?)`,
    [product_id, buyer_name, buyer_phone || null, buyer_email || null, message, contact_method])
  return result.insertId
}

export async function getAllInquiries() {
  const [rows] = await pool.query(`
    SELECT i.*, p.title AS product_title, p.price AS product_price
    FROM inquiries i
    JOIN products p ON p.id = i.product_id
    ORDER BY i.created_at DESC`)
  return rows
}

export async function updateInquiryStatus(id, status, admin_notes) {
  await pool.query(
    'UPDATE inquiries SET status = ?, admin_notes = ? WHERE id = ?',
    [status, admin_notes || null, id])
}

// ── Need Requests (Tpom Needs Carousel Popup) ─────────────────

let needTableReadyPromise = null

export async function ensureNeedRequestsTable() {
  if (!needTableReadyPromise) {
    needTableReadyPromise = pool.query(`
      CREATE TABLE IF NOT EXISTS need_requests (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        banner_id INT UNSIGNED NULL,
        banner_title VARCHAR(200),
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        message TEXT NOT NULL,
        status ENUM('new','contacted','closed') DEFAULT 'new',
        admin_notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_need_status (status),
        INDEX idx_need_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `).catch((err) => {
      needTableReadyPromise = null
      throw err
    })
  }
  return needTableReadyPromise
}

export async function createNeedRequest({ banner_id, banner_title, name, phone, message }) {
  await ensureNeedRequestsTable()
  const [result] = await pool.query(
    `INSERT INTO need_requests (banner_id, banner_title, name, phone, message)
     VALUES (?, ?, ?, ?, ?)`,
    [banner_id || null, banner_title || null, name, phone, message]
  )
  return result.insertId
}

export async function getAllNeedRequests() {
  await ensureNeedRequestsTable()
  const [rows] = await pool.query(`
    SELECT n.*, b.image_url AS banner_image, b.title AS live_banner_title
    FROM need_requests n
    LEFT JOIN banners b ON b.id = n.banner_id
    ORDER BY n.created_at DESC
  `)
  return rows
}

export async function updateNeedRequestStatus(id, status, admin_notes) {
  await ensureNeedRequestsTable()
  await pool.query(
    'UPDATE need_requests SET status = ?, admin_notes = ? WHERE id = ?',
    [status, admin_notes || null, id]
  )
}

export async function deleteNeedRequest(id) {
  await ensureNeedRequestsTable()
  await pool.query('DELETE FROM need_requests WHERE id = ?', [id])
}

// ── Dashboard Stats ───────────────────────────────────────────

export async function getDashboardStats() {
  await ensureNeedRequestsTable()
  const [[{ total_products }]] = await pool.query("SELECT COUNT(*) AS total_products FROM products WHERE status='active'")
  const [[{ new_submissions }]] = await pool.query("SELECT COUNT(*) AS new_submissions FROM seller_submissions WHERE status='new'")
  const [[{ new_inquiries }]] = await pool.query("SELECT COUNT(*) AS new_inquiries FROM inquiries WHERE status='new'")
  const [[{ new_needs }]] = await pool.query("SELECT COUNT(*) AS new_needs FROM need_requests WHERE status='new'")
  const [[{ total_views }]] = await pool.query('SELECT SUM(views_count) AS total_views FROM products')
  return { total_products, new_submissions, new_inquiries, new_needs, total_views: total_views || 0 }
}
