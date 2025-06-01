import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function PricingPage() {
  // Get IP address from headers
  const forwarded = (await headers()).get('x-forwarded-for');
  const ip = forwarded?.split(',')[0] ?? '127.0.0.1';

  let country: string | null = null;

  try {
    const res = await fetch(`https://ipinfo.io/${ip}?token=${process.env.IPINFO_API_TOKEN}`, {
      cache: 'no-store',
    });
    const data = await res.json();
    country = data.country;
  } catch (err) {
    console.error("Failed to detect country", err);
  }

  if (country === 'IN') {
    redirect('/pricing/in'); // Redirect to India-specific pricing
  }

  return (
    <div>
      <h1>Default Pricing Page</h1>
      {/* Your default pricing content */}
    </div>
  );
}
