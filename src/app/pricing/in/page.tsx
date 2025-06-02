import CreditPlansIndia from '@/components/CreditsPlansIndia'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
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
          Cancel Anytime.
        </p>
      </div>
      <CreditPlansIndia/>


      <p className="text-center text-sm text-slate-500 my-20">
        Have any query or need help? <a href="/contact-sales" className="text-blue-400 hover:underline">Contact us</a>
      </p>
      <Footer />
    </div>
  )
}

export default page