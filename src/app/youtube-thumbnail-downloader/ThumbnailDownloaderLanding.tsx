'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronDown, Download, FolderOpen, Image as ImageIcon, Layers, Lightbulb, Link2 } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DynamicBackground from '@/components/DynamicBackground';
import { THUMBNAIL_SIZES } from '@/lib/youtubeThumbnails';
import hero from '@/components/ToolHero.module.css';
import { thumbnailDownloaderFaqs } from './content';
import styles from './ThumbnailDownloader.module.css';

const steps = [
    { icon: Link2, title: 'Open the downloader', description: 'Head to your NeamX workspace and paste a regular video, Shorts, or youtu.be link.' },
    { icon: ImageIcon, title: 'Take a closer look', description: 'Preview the source image and choose from the sizes available for that video.' },
    { icon: Download, title: 'Save the original image', description: 'Download the selected thumbnail to your device, with its original proportions.' },
];

const researchIdeas = [
    { icon: Layers, title: 'Study the composition', description: 'Compare colors, subjects, and text placement across thumbnails in your niche.' },
    { icon: FolderOpen, title: 'Build a reference library', description: 'Keep useful examples together so you can revisit ideas when planning your next video.' },
    { icon: Lightbulb, title: 'Find your own direction', description: 'Turn the patterns you notice into a fresh thumbnail for your own channel.' },
];

export default function ThumbnailDownloaderLanding() {
    return <div className={styles.page}>
        <DynamicBackground />
        <Header />
        <section className={styles.hero} aria-labelledby="downloader-heading">
            <p className={styles.eyebrow}><Download size={13} aria-hidden="true" />Free YouTube Thumbnail Downloader</p>
            <h1 id="downloader-heading" className={styles.heroTitle}>
                YouTube{' '}
                <span className={hero.thumbnailCard}>
                    <span className={hero.cardFace}><span className={hero.accentText}>thumbnails.</span></span>
                    <span className={hero.downloadBadge} aria-hidden="true"><Download /></span>
                </span>
                <br /><span className={styles.heroEnding}>One link away.</span>
            </h1>
            <p className={styles.heroDescription}>Paste a video or Shorts link. Preview the available sizes and save the original image.</p>
            <div className={styles.heroActions}>
                <Link href="/thumbnail-downloader" className={styles.primaryCta}>Open thumbnail downloader<ArrowRight size={16} aria-hidden="true" /></Link>
                <a href="#how-it-works" className={styles.secondaryCta}>How it works</a>
            </div>
            <p className={styles.heroNote}>Free to use with a NeamX account.</p>
        </section>

        <section id="how-it-works" className={styles.section} aria-labelledby="downloader-steps">
            <div className={styles.sectionHeading}>
                <h2 id="downloader-steps">From link to saved image.</h2>
                <p>Open the workspace, paste a link, and choose your image.</p>
            </div>
            <ol className={styles.steps}>
                {steps.map((step, index) => <li key={step.title} className={styles.step}>
                    <div className={styles.stepTop}><span>{String(index + 1).padStart(2, '0')}</span><step.icon size={19} strokeWidth={1.5} aria-hidden="true" /></div>
                    <h3>{step.title}</h3><p>{step.description}</p>
                </li>)}
            </ol>
        </section>

        <section id="available-sizes" className={styles.section} aria-labelledby="size-guide-heading">
            <div className={styles.guide}>
                <div className={styles.guideIntro}>
                    <h2 id="size-guide-heading">Five sizes.<br />The right one for you.</h2>
                    <p>Choose a larger image for a closer look, or a smaller preview for your reference library.</p>
                    <p>These are typical dimensions. Availability and actual image sizes can vary by video.</p>
                    <a href="https://developers.google.com/youtube/data/reference/rest/v3/thumbnails" target="_blank" rel="noopener noreferrer" className={styles.textLink}>About YouTube thumbnail sizes<ArrowUpRight size={12} aria-hidden="true" /></a>
                </div>
                <div className={styles.sizeTableWrap}>
                    <table className={styles.sizeTable}>
                        <caption className="sr-only">Typical YouTube thumbnail dimensions. Some sizes may be unavailable.</caption>
                        <thead><tr><th scope="col">Image size</th><th scope="col">Typical dimensions</th></tr></thead>
                        <tbody>{THUMBNAIL_SIZES.map(size => <tr key={size.key}><td>{size.label}</td><td>{size.width} × {size.height} px</td></tr>)}</tbody>
                    </table>
                </div>
            </div>
        </section>

        <section className={styles.section} aria-labelledby="research-heading">
            <div className={styles.sectionHeading}>
                <h2 id="research-heading">Keep the thumbnails worth studying.</h2>
                <p>A YouTube thumbnail downloader makes it easier to collect references, compare ideas, and plan the visual direction of your next video.</p>
            </div>
            <div className={styles.researchGrid}>
                {researchIdeas.map(idea => <article key={idea.title} className={styles.researchCard}>
                    <idea.icon size={20} strokeWidth={1.5} aria-hidden="true" />
                    <h3>{idea.title}</h3><p>{idea.description}</p>
                </article>)}
            </div>
        </section>

        <section className={styles.section} aria-label="Create your own thumbnail">
            <div className={styles.creatorCta}>
                <Image src="/showcaseImg/demo/4.webp" alt="" width={320} height={180} sizes="190px" className={styles.ctaImage} />
                <div className={styles.ctaCopy}><h2>Make a thumbnail of your own.</h2><p>Start with your video idea, bring your own references, and create something for your channel with NeamX.</p></div>
                <Link href="/thumbnail" className={styles.ctaLink}>Create a thumbnail<ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
        </section>

        <section className={`${styles.section} ${styles.faqSection}`} aria-labelledby="downloader-faq-heading">
            <div className={styles.faqLayout}>
                <div className={styles.sectionHeading}>
                    <h2 id="downloader-faq-heading">A few things<br />you might be wondering.</h2>
                    <p>More about links, image sizes, and downloading thumbnails.</p>
                    <Link href="/contact" className={styles.textLink}>Still need a hand?<ArrowUpRight size={12} aria-hidden="true" /></Link>
                </div>
                <div className={styles.faqList}>
                    {thumbnailDownloaderFaqs.map(faq => <details key={faq.q} className={styles.faqItem}>
                        <summary><span>{faq.q}</span><ChevronDown size={15} aria-hidden="true" /></summary>
                        <p>{faq.a}</p>
                    </details>)}
                </div>
            </div>
        </section>
        <Footer />
    </div>;
}
