// next-sitemap.config.js
module.exports = {
    siteUrl: 'https://neamx.com', // your full domain
    generateRobotsTxt: true,      // generates robots.txt as well
    changefreq: 'daily',
    priority: 0.7,
    sitemapSize: 5000,
    exclude: ['/library/*', '/dashboard/*,'], // Optional: exclude private routes
    robotsTxtOptions: {
      policies: [
        { userAgent: '*', allow: '/' },
        { userAgent: '*', disallow: '/admin/' }, // example
      ],
      additionalSitemaps: [
        'https://neamx.com/sitemap.xml',
      ],
    },
  };
  