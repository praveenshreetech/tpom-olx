import { notFound } from 'next/navigation'
import { getProductById } from '@/lib/queries'
import { getAdminWhatsAppNumber } from '@/lib/fast2sms'
import InquiryForm from '@/components/InquiryForm'
import styles from './page.module.css'
import ProductGallery from '@/components/ProductGallery'
import ShareButton from '@/components/ShareButton'

export async function generateMetadata({ params }) {
  const { id } = await params
  const product = await getProductById(id, { incrementViews: false })
  if (!product) return { title: 'Not Found' }
  return { title: `${product.title} — Marketplace` }
}

export default async function ProductPage({ params }) {
  const { id } = await params
  const product = await getProductById(id)
  if (!product) notFound()

  const adminWA = getAdminWhatsAppNumber()
  const waMsg  = encodeURIComponent(
    `Hi! I'm interested in: *${product.title}*\nPrice: ₹${Number(product.price).toLocaleString('en-IN')}\nProduct ID: ${product.id}`
  )
  const waLink = `https://wa.me/${adminWA}?text=${waMsg}`

  const images = product.images?.length > 0
    ? product.images
    : [{ image_url: null, is_primary: 1 }]

  return (
    <div className={styles.tabContainer}>
      <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
        <div className={styles.layout}>

          {/* Images */}
          <ProductGallery images={images} title={product.title} />

          {/* Details */}
          <div className={styles.details}>
            <div className={styles.detailsTopRow}>
              {product.category ? (
                <span className={styles.catLabel}>{product.category}</span>
              ) : (
                <span />
              )}
              <ShareButton title={product.title} price={product.price} />
            </div>
            <h1 className={styles.title}>
              {product.title}
              {product.status === 'sold' && (
                <span className="badge" style={{ marginLeft: 12, verticalAlign: 'middle', background: '#dc2626', color: '#fff', fontSize: 14, fontWeight: 700, padding: '4px 12px' }}>SOLD OUT</span>
              )}
            </h1>
            {product.description && (
              <p className={styles.desc}>{product.description}</p>
            )}
            <div className={styles.price}>
              {product.price > 0
                ? `₹${Number(product.price).toLocaleString('en-IN')}`
                : 'Contact for price'}
            </div>
            {product.location && (
              <p className={styles.location}>📍 {product.location}</p>
            )}

            <div className={styles.meta}>
              <span>👁 {product.views_count} views</span>
              <span>🕐 {new Date(product.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</span>
            </div>

            {/* Contact section */}
            {product.status === 'sold' ? (
              <div className={styles.soldOutBox}>
                <h3 className={styles.soldOutTitle}>🏷️ Sold Out</h3>
                <p className={styles.soldOutSub}>This item has been sold and is no longer available.</p>
              </div>
            ) : (
              <div className={styles.contactBox}>
                <h3 className={styles.contactTitle}>Interested in this?</h3>
                <p className={styles.contactSub}>Contact our admin — we'll get back to you right away.</p>

                <a href={waLink} target="_blank" rel="noopener noreferrer" className={`btn btn-whatsapp ${styles.waBtn}`}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                  WhatsApp Admin
                </a>

                <div className="divider">or send a message</div>

                <InquiryForm productId={product.id} productTitle={product.title} productPrice={product.price} />
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
