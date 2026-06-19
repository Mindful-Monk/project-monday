import Script from 'next/script';

type FAQItem = {
    question: string
    answer: string
}

export default function FAQSchema({ faqs }: { faqs: FAQItem[] }) {
    return (
        <Script
            id="faq-schema"
            type="application/ld+json"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    mainEntity: faqs.map((faq) => ({
                        "@type": "Question",
                        name: faq.question,
                        acceptedAnswer: {
                            "@type": "Answer",
                            text: faq.answer,
                        },
                    })),
                }),
            }}
        />
    )
}