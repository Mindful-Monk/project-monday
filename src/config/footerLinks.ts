import { youtubeCategories } from '@/types';

export interface FooterLink {
    label: string;
    href: string;
    external?: boolean;
}

export interface FooterGroup {
    title: string;
    links: FooterLink[];
}

/** Public navigation directory. Add new landing pages and articles here when published. */
export const footerColumns: FooterGroup[][] = [
    [{
        title: 'Create',
        links: [
            { label: 'AI Image Generator', href: '/image' },
            { label: 'AI Thumbnail Maker', href: '/thumbnail' },
            { label: 'Keyword Generator', href: '/keywords' },
            { label: 'Video Title Generator', href: '/title' },
            { label: 'Thumbnail Downloader', href: '/thumbnail-downloader' },
            { label: 'Style Library', href: '/styles' },
        ],
    }],
    [{
        title: 'YouTube tools',
        links: [
            { label: 'AI YouTube Thumbnail Maker', href: '/' },
            { label: 'YouTube Thumbnail Downloader', href: '/youtube-thumbnail-downloader' },
            { label: 'YouTube Keyword Generator', href: '/youtube-keyword-generator' },
            { label: 'YouTube Title Generator', href: '/youtube-title-generator' },
        ],
    }, {
        title: 'Compare',
        links: [{ label: 'ni3 Alternative', href: '/ni3-alternative' }],
    }],
    [{
        title: 'Explore',
        links: youtubeCategories.map(category => ({
            label: category === 'all'
                ? 'All Creations'
                : `${category.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')} Thumbnails`,
            href: `/explore/${encodeURIComponent(category)}`,
        })),
    }],
    [{
        title: 'Resources',
        links: [
            { label: 'Help Center', href: 'https://help.neamx.com', external: true },
            { label: 'How It Works', href: '/#how-it-works' },
            { label: 'Changelog', href: '/changelog' },
            { label: 'Free Credits', href: '/free-credits' },
        ],
    }, {
        title: 'Community',
        links: [
            { label: 'Feature Requests', href: '/feature-requests' },
            { label: 'Share Feedback', href: '/settings/feedback' },
        ],
    }],
    [{
        title: 'Company',
        links: [
            { label: 'About NeamX', href: '/about' },
            { label: 'Contact', href: '/contact' },
            { label: 'Pricing', href: '/pricing' },
            { label: 'Pricing in India', href: '/pricing/in' },
        ],
    }, {
        title: 'Workspace',
        links: [
            { label: 'My Creations', href: '/library' },
            { label: 'My Uploads', href: '/uploads' },
            { label: 'Account Settings', href: '/settings' },
            { label: 'Sign In', href: '/login' },
        ],
    }],
];

export const footerLegalLinks: FooterLink[] = [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms of Service', href: '/terms-and-conditions' },
    { label: 'Refund Policy', href: '/refund-policy' },
    { label: 'Sitemap', href: '/sitemap.xml' },
];

export const footerSocialLinks: FooterLink[] = [
    { label: 'X / Twitter', href: 'https://twitter.com/neamxai', external: true },
    { label: 'YouTube', href: 'https://youtube.com/@neamxai', external: true },
    { label: 'Instagram', href: 'https://instagram.com/neamx.ai', external: true },
    { label: 'Facebook', href: 'https://www.facebook.com/neamxai/', external: true },
];
