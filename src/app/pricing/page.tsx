import CreditPlans from '@/components/CreditPlans'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PricingCompare from '@/components/PricingCompare'
import PricingPlans from '@/components/PricingPlans'
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';


async function page () {

  // Get IP address from headers
    const forwarded = (await headers()).get('x-forwarded-for');
    const ip = forwarded?.split(',')[0] ?? '127.0.0.1';
    console.log("This is user ip address: ", ip)
    console.log("This is user forwarded address: ", forwarded)
  
    let country: string | null = null;
  
    try {
      const res = await fetch(`https://ipinfo.io/lite/me?token=${process.env.IPINFO_API_TOKEN}`, {
        headers: {
          'Accept': 'application/json',
        },
        cache: 'no-store',
      });
      const data = await res.json();
      console.log("This is ipinfo lite response: ",data)
      country = data.country_code || data.country;     
      console.log("User country:", country); 
    } catch (err) {
      console.error("Failed to detect country", err);
    }
  
    if (country === 'IN') {
      redirect('/pricing/in'); // Redirect to India-specific pricing
    }

  return (
    <div className="relative md:py-7 py-3" >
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

export default page