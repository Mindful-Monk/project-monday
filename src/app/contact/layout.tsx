import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Contact NeamX — Support & Partnerships",
  description: "Get in touch with the NeamX team for support, partnerships, or feedback. We're here to help.",
  alternates: { canonical: "https://neamx.com/contact" },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
