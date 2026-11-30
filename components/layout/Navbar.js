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

    const showAnim = gsap.from(header, {
      yPercent: -100,
      paused: true,
      duration: 0.2,
      ease: 'power2.out'
    }).progress(1)

    const trigger = ScrollTrigger.create({
      start: 'top top',
      end: 'max',
      onUpdate: (self) => {
        if (self.direction === -1 || self.scroll() <= 10) {
          showAnim.play()
        } else {
          showAnim.reverse()
        }
      }
    })

    return () => {
      trigger.kill()
      showAnim.kill()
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
