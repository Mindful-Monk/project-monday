import CreditPlans from '@/components/CreditPlans'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PricingCompare from '@/components/PricingCompare'
import PricingPlans from '@/components/PricingPlans'
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';


async function Page() { // Renamed from 'page' to 'Page' for Next.js convention

  // Get IP address from headers
  // 'x-forwarded-for' is crucial when your app is behind a proxy (like a VPS setup)
  // It can contain a comma-separated list of IPs, so we take the first one.
  const forwarded = (await headers()).get('x-forwarded-for');
  const ip = forwarded?.split(',')[0] ?? '127.0.0.1'; // Fallback to localhost for dev

  console.log("This is user ip address: ", ip);
  console.log("This is user forwarded address: ", forwarded);

  let userCountryCode = null; // Changed from 'country' to 'userCountryCode' for clarity

  try {
    // IMPORTANT: Use the 'ip' variable here instead of hardcoded '8.8.8.8'
    const IPINFO_API_TOKEN = process.env.IPINFO_API_TOKEN;

    if (!IPINFO_API_TOKEN) {
      console.error('IPINFO_API_TOKEN environment variable is not set. Geolocation will not work.');
      // You might want to handle this case more gracefully, e.g., show a default page
      // or redirect to a generic error page if the token is critical.
      // For now, we'll proceed with userCountryCode as null.
    } else {
      const res = await fetch(`https://api.ipinfo.io/lite/${ip}?token=${IPINFO_API_TOKEN}`, {
        headers: {
          'Accept': 'application/json',
        },
        cache: 'no-store', // Ensure fresh data on each request
      });

      const data = await res.json();
      console.log("This is ipinfo lite response: ", data);

      if (res.ok) {
        // IPinfo Lite provides 'country' or 'country_code'
        userCountryCode = data.country || data.country_code;
        console.log("User country code:", userCountryCode);
      } else {
        console.error(`IPinfo API error: ${res.status} - ${data.error?.message || res.statusText}`);
      }
    }
  } catch (err) {
    console.error("Failed to detect country:", err);
  }

  // If the user's country code is 'IN' (India), redirect them
  if (userCountryCode === 'IN') {
    console.log("Redirecting to India-specific pricing page.");
    redirect('/pricing/in'); // Redirect to India-specific pricing
  }

  // Render the default pricing page for other countries
  return (
    <div className="relative md:py-7 py-3">
      <Header />
      <div className="text-center mb-3 my-20">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
          Choose the right plan for you
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto">
          Simple, transparent pricing. No hidden fees.
          Cancel Anytime.
        </p>
      </div>
      <PricingPlans />

      <div className="text-center mb-3 my-20 mt-32">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
          Buy Extra Credits
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto">
          Top up your credits on top of your subscription.
        </p>
      </div>
      <CreditPlans />

      <p className="text-center text-sm text-slate-500 my-20">
        Have any query or need help? <a href="/contact-sales" className="text-blue-400 hover:underline">Contact us</a>
      </p>
      {/* <PricingCompare /> */}
      <Footer />
    </div>
  )
}

export default Page;