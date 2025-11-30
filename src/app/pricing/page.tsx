import Faq from '@/components/Faq'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PricingPlans from '@/components/PricingPlans'
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import PaymentMethodsSection from '../customElements/PaymentMethodsSection'


async function Page() {

  const paymentMethods = [
    {
      name: 'Mastercard',
      logo: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNFQjAwMUYiLz4KPGNpcmNsZSBjeD0iMjQiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNGRkY1RjAiLz4KPGNpcmNsZSBjeD0iMjQiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNGRjVGMDAiLz4KPC9zdmc+',
      bgClass: 'bg-gradient-to-br from-red-500/20 to-orange-500/20'
    },
    {
      name: 'Visa',
      logo: '/media/icons8-visa.svg',
      bgClass: 'bg-gradient-to-br from-blue-700/20 to-blue-800/20'
    },
    {
      name: 'Google Pay',
      logo: '/media/google-pay-primary-logo-logo-svgrepo-com.svg',
      bgClass: 'bg-gradient-to-br to-zinc-600/20'
    },
    {
      name: 'Discover',
      logo: '/media/icons8-discover-card.svg',
      bgClass: 'bg-gradient-to-br from-orange-500/20 to-red-500/20'
    },
    {
      name: 'Apple Pay',
      logo: '/media/icons8-apple-pay.svg',
      bgClass: 'bg-gradient-to-br from-white/90 to-white/40'
    },

    {
      name: 'American Express',
      logo: '/media/amex-svgrepo-com.svg',
      bgClass: 'bg-gradient-to-br from-blue-800/20 to-gray-700/20'
    }
  ];


  const forwarded = (await headers()).get('x-forwarded-for');
  const ip = forwarded?.split(',')[0] ?? '127.0.0.1';

  let userCountryCode = null;

  try {
    const IPINFO_API_TOKEN = process.env.IPINFO_API_TOKEN;

    if (!IPINFO_API_TOKEN) {
      console.error('IPINFO_API_TOKEN environment variable is not set. Geolocation will not work.');
    } else {
      const res = await fetch(`https://api.ipinfo.io/lite/${ip}?token=${IPINFO_API_TOKEN}`, {
        headers: {
          'Accept': 'application/json',
        },
        cache: 'no-store',
      });

      const data = await res.json();
      // console.log("This is ipinfo lite response: ", data);

      if (res.ok) {
        userCountryCode = data.country_code;
        // console.log("User country code:", userCountryCode);
      } else {
        console.error(`IPinfo API error: ${res.status} - ${data.error?.message || res.statusText}`);
      }
    }
  } catch (err) {
    console.error("Failed to detect country:", err);
  }

  if (userCountryCode === 'IN') {
    console.log("Redirecting to India-specific pricing page.");
    redirect('/pricing/in');
  }

  return (
    <div className="">

      {/* Background Ambience */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-purple-900/20 blur-[120px] rounded-full pointer-events-none" />

      <Header />

      <div className="pt-20">
        <PricingPlans />
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-20">
        <PaymentMethodsSection paymentMethods={paymentMethods} />
      </div>

      <div className="">
        <Faq />
      </div>

      <Footer />
    </div>
  )
}

export default Page;