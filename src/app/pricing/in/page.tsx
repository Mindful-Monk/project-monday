import PaymentMethodsSection from '@/app/customElements/PaymentMethodsSection'
import AnnouncementBar from '@/components/AnnouncementBar'
import CountdownTimer from '@/components/CountdownTimer'
import CreditPlansIndia from '@/components/CreditsPlansIndia'
import Faq from '@/components/Faq'
import FeaturebaseSupport from '@/components/FeaturebaseSupport'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

const page = () => {

  const paymentMethods = [
    {
      name: 'UPI',
      logo: '/media/icons8-bhim.svg',
      bgClass: 'bg-gradient-to-br from-blue-500/20 to-blue-600/20'
    },
    {
      name: 'Mastercard',
      logo: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNFQjAwMUYiLz4KPGNpcmNsZSBjeD0iMjQiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNGRkY1RjAiLz4KPGNpcmNsZSBjeD0iMjQiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNGRjVGMDAiLz4KPC9zdmc+',
      bgClass: 'bg-gradient-to-br from-red-500/20 to-orange-500/20'
    },
    {
      name: 'RuPay',
      logo: '/media/icons8-rupay-100.webp',
      bgClass: 'bg-gradient-to-br from-white/90 to-white/40'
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
      name: 'American Express',
      logo: '/media/amex-svgrepo-com.svg',
      bgClass: 'bg-gradient-to-br from-blue-800/20 to-gray-700/20'
    }
  ];


  return (
    <div className="relative">
      {/* <FeaturebaseSupport /> */}

      {/* <AnnouncementBar/> */}

      {/* Background Ambience */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-purple-900/20 blur-[120px] rounded-full pointer-events-none" />


      <Header />

      {/* <div className=" md:w-full my-40 mb-20 md:max-w-3xl  mx-7 md:mx-auto text-xl font-semibold text-white ">
        <CountdownTimer />
      </div> */}


      <div className="pt-20">
        <CreditPlansIndia />
      </div>


      {/* <p className="text-center text-sm text-slate-500 my-20">
        Have any query or need help? <Link href="/contact" className="text-blue-400 hover:underline">Contact us</Link>
      </p> */}

      <PaymentMethodsSection paymentMethods={paymentMethods} />







      <div className="items-center flex flex-col w-full md:my-20 my-14" >
        <Faq />
      </div>

      <Footer />
    </div>
  )
}

export default page