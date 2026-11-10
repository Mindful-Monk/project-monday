'use client'

import Link from 'next/link'
import Image from 'next/image'
import { footerColumns, footerLegalLinks, footerSocialLinks, type FooterLink } from '@/config/footerLinks'
import styles from './Footer.module.css'

function FooterAnchor({ link }: { link: FooterLink }) {
  return link.external
    ? <a href={link.href} target="_blank" rel="noopener noreferrer" className={styles.link}>{link.label}</a>
    : <Link href={link.href} prefetch={false} className={styles.link}>{link.label}</Link>
}

export default function Footer() {
  return <footer className={styles.footer} role="contentinfo">
    <div className={styles.container}>
      <div className={styles.directory}>
        <div className={styles.brand}>
          <Link href="/" aria-label="NeamX home" className={styles.logo}>
            <span>Neam</span><Image src="/logo.webp" alt="" width={34} height={34} />
          </Link>
          <p className={styles.brandHeadline}>Make your next big idea happen.</p>
          <p className={styles.brandDescription}>AI images, thumbnails, titles, and keywords for your next creation.</p>
        </div>
        <nav className={styles.navigation} aria-label="Footer navigation">
          {footerColumns.map((column, columnIndex) => <div className={styles.column} key={column.map(group => group.title).join('-')}>
            {column.map((group, groupIndex) => <section className={styles.group} key={group.title} aria-labelledby={`footer-${columnIndex}-${groupIndex}`}>
              <h2 id={`footer-${columnIndex}-${groupIndex}`}>{group.title}</h2>
              <ul>{group.links.map(link => <li key={link.href}><FooterAnchor link={link} /></li>)}</ul>
            </section>)}
          </div>)}
        </nav>
      </div>
      <div className={styles.socialRow}>
        <a href="mailto:support@neamx.com" className={styles.link}>support@neamx.com</a>
        <nav className={styles.socialLinks} aria-label="Social media">
          {footerSocialLinks.map(link => <FooterAnchor key={link.href} link={link} />)}
        </nav>
      </div>
      <div className={styles.bottomBar}>
        <p className={styles.copyright}>© {new Date().getFullYear()} NeamX Inc. All rights reserved.</p>
        <nav className={styles.legalLinks} aria-label="Legal and sitemap">
          {footerLegalLinks.map(link => <FooterAnchor key={link.href} link={link} />)}
        </nav>
      </div>
    </div>
  </footer>
}
