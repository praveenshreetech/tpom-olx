'use client'

import { useState, useRef, useEffect } from 'react'
import styles from '@/app/products/[id]/page.module.css'

export default function ShareButton({ title, price }) {
  const [copied, setCopied] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [currentUrl, setCurrentUrl] = useState('')
  const timerRef = useRef(null)
  const wrapRef = useRef(null)

  useEffect(() => {
    setCurrentUrl(window.location.href)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('touchstart', handleOutside)
    window.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('touchstart', handleOutside)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [menuOpen])

  const showCopiedState = () => {
    setCopied(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setCopied(false), 2500)
  }

  const copyFallback = (text) => {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.left = '-9999px'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    if (ok) showCopiedState()
  }

  const copyLink = async () => {
    const url = window.location.href
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
        showCopiedState()
      } else {
        copyFallback(url)
      }
    } catch {
      copyFallback(url)
    }
  }

  const formattedPrice = Number(price) > 0
    ? ` — ₹${Number(price).toLocaleString('en-IN')}`
    : ''
  const shareText = `Check out "${title}"${formattedPrice} on TPOM`

  const handleShare = async () => {
    const url = window.location.href

    // Native OS Share Sheet (opens Android/iOS "Sharing link" sheet on HTTPS live sites)
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: title || 'TPOM Product',
          text: `${shareText}:`,
          url,
        })
        return
      } catch (err) {
        if (err?.name === 'AbortError') return
      }
    }

    // Fallback for plain HTTP local IP or unsupported desktop browsers
    setCurrentUrl(url)
    setMenuOpen((prev) => !prev)
  }

  const url = currentUrl || ''
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`
  const tgShareUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText)}`
  const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`

  return (
    <div ref={wrapRef} className={styles.shareWrap}>
      <button
        type="button"
        onClick={handleShare}
        className={`${styles.shareBtn} ${copied ? styles.shareBtnCopied : ''}`}
        title="Share product link"
        aria-label="Share product link"
        aria-expanded={menuOpen}
      >
        {copied ? (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Link Copied!</span>
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <span>Share</span>
          </>
        )}
      </button>

      {menuOpen && (
        <div className={styles.shareMenu} role="menu">
          <a
            href={waShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.shareMenuItem}
            onClick={() => setMenuOpen(false)}
          >
            <span className={styles.shareIconWa}>💬</span>
            <span>WhatsApp</span>
          </a>
          <a
            href={tgShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.shareMenuItem}
            onClick={() => setMenuOpen(false)}
          >
            <span className={styles.shareIconTg}>✈️</span>
            <span>Telegram</span>
          </a>
          <a
            href={fbShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.shareMenuItem}
            onClick={() => setMenuOpen(false)}
          >
            <span className={styles.shareIconFb}>📘</span>
            <span>Facebook</span>
          </a>
          <button
            type="button"
            className={styles.shareMenuItem}
            onClick={() => {
              copyLink()
              setMenuOpen(false)
            }}
          >
            <span>🔗</span>
            <span>Copy Link</span>
          </button>
        </div>
      )}
    </div>
  )
}
