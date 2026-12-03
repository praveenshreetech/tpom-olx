'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getProductHref } from '@/lib/slug'
import styles from '@/app/page.module.css'

export default function ProductSection({ initialProducts = [], categories = [], searchParam }) {
  const [activeCategory, setActiveCategory] = useState(null)
  const [activeType, setActiveType] = useState(null)
  const [activeListingType, setActiveListingType] = useState('all') // 'all', 'buy', 'rent'
  const [products, setProducts] = useState(initialProducts)
  const [loading, setLoading] = useState(false)

  const CATEGORY_ORDER = ['cars', 'real-estate', 'bikes', 'home-appliances']

  const sortedCategories = [...categories].sort((a, b) => {
    const ai = CATEGORY_ORDER.indexOf(a.slug)
    const bi = CATEGORY_ORDER.indexOf(b.slug)
    if (ai === -1 && bi === -1) return 0
    if (ai === -1) return 1
    if (bi === -1) return -1
    return ai - bi
  })

  // Calculate total count across all categories
  const totalCount = categories.reduce((sum, c) => sum + (Number(c.count) || 0), 0) || initialProducts.length

  const fetchFilteredProducts = async (cat, type) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (cat) params.set('category', cat)
      if (type) params.set('type', type)
      if (searchParam) params.set('search', searchParam)

      const res = await fetch(`/api/products?${params.toString()}`)
      const data = await res.json()
      if (Array.isArray(data)) {
        setProducts(data)
      }
    } catch (err) {
      console.error('Failed to fetch products:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCategoryClick = (slug) => {
    const nextCat = activeCategory === slug ? null : slug
    setActiveCategory(nextCat)
    fetchFilteredProducts(nextCat, activeType)
  }

  const handleTypeClick = (type) => {
    const nextType = activeType === type ? null : type
    setActiveType(nextType)
    if (nextType === 'Sale') {
      setActiveListingType('buy')
    } else if (nextType === 'Rent') {
      setActiveListingType('rent')
    } else if (!nextType) {
      setActiveListingType('all')
    }
    fetchFilteredProducts(activeCategory, nextType)
  }

  const handleListingTypeClick = (mode) => {
    if (activeListingType === mode) {
      setActiveListingType('all')
      setActiveType(null)
      fetchFilteredProducts(activeCategory, null)
      return
    }

    setActiveListingType(mode)
    let nextType = null
    if (mode === 'buy') nextType = 'Sale'
    if (mode === 'rent') nextType = 'Rent'
    setActiveType(nextType)
    fetchFilteredProducts(activeCategory, nextType)
  }

  const handleClearFilters = () => {
    setActiveCategory(null)
    setActiveType(null)
    setActiveListingType('all')
    fetchFilteredProducts(null, null)
  }

  // Update products when searchParam changes
  useEffect(() => {
    fetchFilteredProducts(activeCategory, activeType)
  }, [searchParam])

  // Price formatting helpers
  const formatCardPrice = (p) => {
    if (p.property_type === 'Rent') {
      if (parseFloat(p.price) > 0) {
        return `₹${Number(p.price).toLocaleString('en-IN')}`
      }
      return 'Rent'
    }
    if (parseFloat(p.price) > 0) {
      return `₹${Number(p.price).toLocaleString('en-IN')}`
    }
    return 'Contact'
  }

  const formatPriceDisplay = (price, propertyType) => {
    if (propertyType === 'Rent') {
      if (parseFloat(price) > 0) {
        return `₹${Number(price).toLocaleString('en-IN')}`
      }
      return 'Rent'
    }
    if (parseFloat(price) > 0) {
      return `₹${Number(price).toLocaleString('en-IN')}`
    }
    return 'Contact for price'
  }

  // The newly posted product is shown in the top spotlight spot
  const featuredProduct = products.length > 0 ? products[0] : null
  // Grid products show the remaining products in order
  const gridProducts = featuredProduct && products.length > 1
    ? products.slice(1)
    : products

  const currentCategoryName = categories.find(c => c.slug === activeCategory)?.name

  return (
    <section className={styles.productShowcaseSection}>
      <div className="container">
        <div className={styles.productLayout}>
          
          {/* ── Left Filter Sidebar ── */}
          <aside className={styles.sidebarCol}>
            <div className={styles.sidebarCard}>
              
              {/* Category Group */}
              <div className={styles.filterGroupTitle}>Categories</div>
              <div className={styles.categoryList}>
                <button
                  type="button"
                  onClick={() => handleCategoryClick(null)}
                  className={`${styles.catBtn} ${!activeCategory ? styles.catBtnActive : ''}`}
                >
                  <span>All</span>
                  <span className={!activeCategory ? styles.catBadgeActive : styles.catCount}>
                    {totalCount}
                  </span>
                </button>

                {sortedCategories.map(cat => {
                  const isActive = activeCategory === cat.slug
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryClick(cat.slug)}
                      className={`${styles.catBtn} ${isActive ? styles.catBtnActive : ''}`}
                    >
                      <span>{cat.name}</span>
                      <span className={isActive ? styles.catBadgeActive : styles.catCount}>
                        {cat.count ?? 0}
                      </span>
                    </button>
                  )
                })}
              </div>

            </div>
          </aside>

          {/* ── Right Content Area ── */}
          <main className={styles.mainContentCol}>
            
            {/* Header with Title and Count Badge */}
            <div className={styles.listingsHeader}>
              <h2 className={styles.mainTitle}>
                {searchParam
                  ? `Results for "${searchParam}"`
                  : activeCategory
                  ? currentCategoryName || activeCategory.replace('-', ' ')
                  : 'Latest Listings'}
              </h2>
              <span className={styles.headerCountBadge}>
                {loading ? '...' : `${products.length} items`}
              </span>
            </div>

            {loading ? (
              <div className={styles.emptyState}>
                <p>Loading listings...</p>
              </div>
            ) : products.length === 0 ? (
              <div className={styles.emptyState}>
                <p>No listings found matching your criteria.</p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className={styles.resetBtn}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                {/* ── Featured Highlight Hero Card ── */}
                {featuredProduct && (
                  <Link
                    href={getProductHref(featuredProduct)}
                    className={styles.featuredCard}
                  >
                    <div className={styles.featuredInner}>
                      <div className={styles.featuredImgWrap}>
                        {featuredProduct.primary_image ? (
                          <img
                            src={featuredProduct.primary_image}
                            alt={featuredProduct.title}
                          />
                        ) : (
                          <div className={styles.noImg}>No Image</div>
                        )}
                        <span className={styles.featuredBadge}>
                          {featuredProduct.is_featured ? 'FEATURED' : 'NEW'}
                        </span>
                      </div>
                      
                      <div className={styles.featuredContent}>
                        <div className={styles.featuredTop}>
                          <span className={styles.featuredCat}>
                            {featuredProduct.category || 'Featured'}
                          </span>
                          <h3 className={styles.featuredTitle}>
                            {featuredProduct.title}
                          </h3>
                          <p className={styles.featuredDesc}>
                            {featuredProduct.description ||
                              'Verified authentic listing available on Tpom marketplace. Contact seller for full details and inspection.'}
                          </p>
                        </div>

                        <div className={styles.featuredBottom}>
                          <span className={styles.featuredPrice}>
                            {formatPriceDisplay(
                              featuredProduct.price,
                              featuredProduct.property_type
                            )}
                          </span>
                          <span className={styles.featuredLoc}>
                            <svg
                              className={styles.pinIcon}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            <span>{featuredProduct.location || 'Location upon inquiry'}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                )}

                {/* ── 3-Column Product Grid ── */}
                <div className={styles.cardsGrid}>
                  {gridProducts.map((p) => {
                    const priceBadgeText = formatCardPrice(p)
                    const isSold = p.status === 'sold'
                    const isUrgent = Boolean(p.is_urgent)

                    return (
                      <Link
                        key={p.id}
                        href={getProductHref(p)}
                        className={styles.cardItem}
                        style={isSold ? { opacity: 0.85 } : {}}
                      >
                        <div className={styles.cardImgWrap}>
                          {p.primary_image ? (
                            <img
                              src={p.primary_image}
                              alt={p.title}
                              style={isSold ? { filter: 'grayscale(50%)' } : {}}
                            />
                          ) : (
                            <div className={styles.noImg}>No Image</div>
                          )}

                          {/* Top Left Status / Urgent / Sold Badge */}
                          {isSold ? (
                            <span className={styles.badgeSold}>SOLD OUT</span>
                          ) : isUrgent ? (
                            <span className={styles.badgeUrgent}>URGENT SALE</span>
                          ) : null}

                          {/* Top Right Images Count Badge */}
                          {p.images_count > 1 && (
                            <span className={styles.badgeImgCount}>
                              +{p.images_count - 1}
                            </span>
                          )}

                          {/* Bottom Right Floating Price Pill */}
                          <span className={styles.cardPricePill}>
                            {priceBadgeText}
                          </span>
                        </div>

                        <div className={styles.cardBody}>
                          {p.category && (
                            <span className={styles.cardCat}>{p.category}</span>
                          )}
                          <h4 className={styles.cardTitle}>{p.title}</h4>
                          <div className={styles.cardLoc}>
                            <svg
                              className={styles.pinIcon}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            <span>{p.location || 'Location on request'}</span>
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </>
            )}

          </main>
        </div>
      </div>
    </section>
  )
}
