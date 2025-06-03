import CreditPlansIndia from '@/components/CreditsPlansIndia'
import Faq from '@/components/Faq'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import Link from 'next/link'
import React from 'react'

const page = () => {
  return (
    <div className="relative md:py-7 py-3">
      <Header />
      <div className="text-center mb-3 my-20">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
        Buy Extra Credits
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto">
          Simple, transparent pricing. No hidden fees.
          One time payment.
        </p>
      </div>
      <CreditPlansIndia/>


      <p className="text-center text-sm text-slate-500 my-20">
        Have any query or need help? <Link href="/contact" className="text-blue-400 hover:underline">Contact us</Link>
      </p>

      <div className="items-center flex flex-col w-full md:my-20 my-14" >
            <span className="md:text-3xl text-xl font-bold"  >Frequently Asked Questions</span>
            <p className="md:text-lg text-sm text-zinc-300  mt-3 mx-10" >Find quick and clear answers to the most common questions about Neamx</p>

            <Faq />
          </div>

      <Footer />
    </div>
  )
}

export default page