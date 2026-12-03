'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import styles from './Navbar.module.css'

export default function Navbar() {
  const path = usePathname()
  const headerRef = useRef(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    const header = headerRef.current
    if (!header) return

    let isHidden = false
    let lastScrollY = window.scrollY || 0

    // Always start visible on mount and route change
    gsap.killTweensOf(header)
    gsap.set(header, { yPercent: 0 })

    const showMenu = () => {
      if (!isHidden) return
      isHidden = false
      gsap.to(header, {
        yPercent: 0,
        duration: 0.2,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    const hideMenu = () => {
      if (isHidden) return
      isHidden = true
      gsap.to(header, {
        yPercent: -100,
        duration: 0.2,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    const trigger = ScrollTrigger.create({
      start: 'top top',
      end: 'max',
      onUpdate: (self) => {
        const currentY = self.scroll()
        const delta = currentY - lastScrollY

        // Always show near the top of the page (prevents getting stuck hidden)
        if (currentY <= 80) {
          showMenu()
          lastScrollY = currentY
          return
        }

        // Ignore tiny sub-pixel / layout-shift jitter (e.g. form submit or mobile keyboard)
        if (Math.abs(delta) < 6) {
          return
        }

        if (delta < 0 || self.direction === -1) {
          showMenu()
        } else if (delta > 0 && self.direction === 1) {
          hideMenu()
        }

        lastScrollY = currentY
      },
    })

    const handleResize = () => {
      lastScrollY = window.scrollY || 0
      if (lastScrollY <= 80) {
        showMenu()
      }
      ScrollTrigger.refresh()
    }

    window.addEventListener('resize', handleResize)
    ScrollTrigger.refresh()

    return () => {
      window.removeEventListener('resize', handleResize)
      trigger.kill()
      gsap.killTweensOf(header)
      gsap.set(header, { clearProps: 'transform' })
    }
  }, [path])

  return (
    <header ref={headerRef} className={`${styles.header} main-tool-bar`}>
      <div className={`container ${styles.inner}`}>

        <Link href="/" className={styles.logo}>
          <Image src="/tpom-logo.webp" alt="tpom logo" width={100} height={100} priority />
        </Link>
        <Link href="/" className={styles.logo + ' ' + styles.logoMobile}>
          <Image src="/tpom-center-logo.webp" alt="tpom logo" className="center-logo" width={200} height={200} priority />
        </Link>

        <nav className={styles.nav}>
          <Link href="/" className={path === '/' ? styles.active : ''}>Browse</Link>
          <Link href="/contact" className={path === '/contact' ? styles.active : ''}>
            <span className={styles.desktopText}>Sell With Us</span>
            <span className={styles.mobileText}>Sell</span>
          </Link>
        </nav>

      </div>
    </header>
  )
}
