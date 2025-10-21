import CountdownTimer from '@/components/CountdownTimer'
import CreditPlans from '@/components/CreditPlans'
import Faq from '@/components/Faq'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PricingCompare from '@/components/PricingCompare'
import PricingPlans from '@/components/PricingPlans'
import { Badge } from '@/components/ui/badge'
import { headers } from 'next/headers';
import Link from 'next/link'
import { redirect } from 'next/navigation';
import PaymentMethodsSection from '../customElements/PaymentMethodsSection'
import { AlertCircle, ArrowUpRight } from 'lucide-react'
import AnnouncementBar from '@/components/AnnouncementBar'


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
    <div className="relative ">

      {/* <AnnouncementBar /> */}


      <Header />


      <div className=" md:w-full my-40 mb-20 md:max-w-3xl  mx-7 md:mx-auto text-xl font-semibold text-white ">
        <CountdownTimer />
      </div>

      {/* <div className="flex items-center justify-center p-4">
        <div className="w-full max-w-3xl bg-white rounded-lg shadow-md border border-yellow-200 p-8">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-8 h-8 text-yellow-600 flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Currently payments are not accepted
              </h2>
              <p className="text-gray-600">
                We're working on it. We'll be back online shortly. Thank you for your patience!
              </p>
            </div>
          </div>
        </div>
      </div> */}

      <PricingPlans />

      {/* <CreditPlans /> */}

      <p className="text-center text-sm text-slate-500 ">
        Have any query or need help? <Link href="/contact" className="text-blue-400 hover:underline">Contact us</Link>
      </p>

      <PaymentMethodsSection paymentMethods={paymentMethods} />

      <div className="items-center flex flex-col w-full" >
        <Faq />
      </div>
      {/* <PricingCompare /> */}
      <Footer />
    </div>
  )
}

export default Page;