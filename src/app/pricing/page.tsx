'use client'
import CreditPlans from '@/components/CreditPlans'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PricingCompare from '@/components/PricingCompare'
import PricingPlans from '@/components/PricingPlans'
import { useSession } from 'next-auth/react'
import React from 'react'

const page = () => {

  const { data: session, status } = useSession()

  const currentPlan = session?.user.subscriptionType
  const userAuthenticated = status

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
      <PricingPlans currentPlan= {currentPlan} userAuthenticated = {userAuthenticated} userId = {session?.user.id} userEmail = {session?.user.email} />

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