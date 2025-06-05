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


async function Page() {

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
      console.log("This is ipinfo lite response: ", data);

      if (res.ok) {
        userCountryCode = data.country_code;
        console.log("User country code:", userCountryCode);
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
    <div className="relative md:py-7 py-3">
      <Header />
      {/* <div className="text-center mb-3 my-20">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
          Choose the right plan for you
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto">
          Simple, transparent pricing. No hidden fees.
          Cancel Anytime.
        </p>
      </div> */}


        {/* credits only plan starts here */}
      <div className="text-center  my-20 mb-3">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
        Buy Extra Credits
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto">
          Simple, transparent pricing. No hidden fees.
          One time payment.
        </p>
      </div>

      {/* <div className='flex'>
     <Badge variant="outline" className="ml-2 border-green-600 m-auto mt-8 text-base p-2 px-4 text-green-600">Limited offer: Get extra credits on purchase above $10.     </Badge>
      </div> */}

      <CreditPlans />
      {/* credits only plan ends here  */}

      {/* <PricingPlans /> */}

      {/* <div className="text-center mb-3 my-20 mt-32">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
          Buy Extra Credits
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto">
          Top up your credits on top of your subscription.
        </p>
      </div>
       */}

      <p className="text-center text-sm text-slate-500 my-20">
        Have any query or need help? <Link href="/contact" className="text-blue-400 hover:underline">Contact us</Link>
      </p>

      <div className="items-center flex flex-col w-full md:my-20 my-14" >
            <span className="md:text-3xl text-xl font-bold"  >Frequently Asked Questions</span>
            <p className="md:text-lg text-sm text-zinc-300  mt-3 mx-10" >Find quick and clear answers to the most common questions about Neamx</p>

            <Faq />
          </div>
      {/* <PricingCompare /> */}
      <Footer />
    </div>
  )
}

export default Page;