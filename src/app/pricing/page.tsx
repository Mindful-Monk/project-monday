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
import { ArrowUpRight } from 'lucide-react'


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
      <Link href='/dashboard/recreate' >
        <div className="relative w-full z-50 hover:opacity-70">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-2 -left-4 w-8 h-8 bg-purple-500/20 rounded-full blur-xl animate-float"></div>
            <div className="absolute top-4 right-8 w-6 h-6 bg-blue-500/20 rounded-full blur-lg animate-float-delayed"></div>
            <div className="absolute -bottom-1 left-1/3 w-4 h-4 bg-indigo-500/20 rounded-full blur-md animate-float"></div>
          </div>
          <div className="relative flex items-center justify-center px-4 py-3 sm:py-4">
            <div className="text-center flex items-center justify-center gap-3 text-white">
              <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-purple-500/25">
                <span className="relative">
                  NEW

                </span>
              </div>
              <div className="flex items-center gap-2 text-sm sm:text-base">
                <span className="font-medium dark:text-gray-200 text-black">
                  Recreate viral images without prompts
                </span>
              </div>
              <div className="relative group">
                <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-300 group-hover:text-white transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <div className="absolute inset-0 bg-white/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            </div>
          </div>
        </div>
      </Link>
      <Header />
      

      <div className=" md:w-full my-40 mb-20 md:max-w-3xl  mx-7 md:mx-auto text-xl font-semibold text-white ">
        <CountdownTimer />
      </div>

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