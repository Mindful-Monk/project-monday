'use client'
import Header from '@/components/Header'
import axios from 'axios'
import React, { useState } from 'react'

const page = () => {
  const [showPopup, setShowPopup] = useState(false)
  const [email, setEmail] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  async function handleSubmit() {
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/transferCredits`, { email })
    //   console.log("This is transfer credits API res:", res)
      setSuccessMessage("Thank you for moving to the new version. Your credits will be transferred within 2 hours.")
      setShowPopup(false)
    } catch (error) {
      console.error("Error transferring credits:", error)
      alert("There was an error. Please use different email address or try again.")
    }
  }

  return (
    <div className="min-h-screen bg-[#0E0E0E] text-white">
      <Header />
      <div className="max-w-4xl mx-auto text-center py-16 px-6">
        <h1 className="text-4xl font-bold mb-4">We Are Moving to NeamX</h1>
        <p className="text-lg text-gray-300 mb-6">
          We're excited to announce that we're transitioning to NeamX! This change will bring you better features, more affordable pricing, and a modernized experience.
          Please note that our previous version will be discontinued after <strong>18/06/2025</strong>.
        </p>

        <div className="bg-[#1A1A1A] p-6 rounded-lg shadow-lg mb-8">
          <h2 className="text-2xl font-semibold mb-4">Why NeamX?</h2>
          <ul className="text-left text-gray-300 space-y-2">
            <li>✔️ Custom faces in thumbnails</li>
            <li>✔️ Affordable pricing</li>
            <li>✔️ Sleek, modern design</li>
            <li>✔️ Enhanced thumbnail generation</li>
            <li>✔️ More powerful features</li>
          </ul>
        </div>

        <h3 className="text-xl font-semibold mb-4">What Should I Do?</h3>
        <p className="text-gray-300 mb-6">
          If you've made any payments and want your credits transferred to NeamX, click "Yes" below. Your credits will be transferred within 2 hours.
        </p>

        <div className="flex justify-center gap-4">
          <button
            onClick={() => setShowPopup(true)}
            className="px-6 py-3 bg-blue-600 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Yes, Transfer My Credits
          </button>
          {/* <a href="https://www.ni3.app/">
            <button className="px-6 py-3 bg-gray-700 rounded-lg font-semibold hover:bg-gray-800 transition">
              No, I Want to Stay
            </button>
          </a> */}
        </div>

        {successMessage && (
          <p className="text-green-500 mt-4">{successMessage}</p>
        )}
      </div>

      {/* Popup */}
      {showPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#1A1A1A] p-6 rounded-lg shadow-lg w-96 text-center">
            <h2 className="text-2xl font-semibold mb-4">Enter Your Email</h2>
            <p className="text-gray-300 mb-6">
              Please enter the email address you use to log in to NeamX.
            </p>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full px-4 py-2 mb-4 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSubmit}
              className="px-6 py-3 bg-blue-600 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Submit
            </button>
            <button
              onClick={() => setShowPopup(false)}
              className="px-6 py-3 mt-4 bg-gray-700 rounded-lg font-semibold hover:bg-gray-800 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default page
