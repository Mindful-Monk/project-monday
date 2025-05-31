'use client'

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-black text-white px-6 py-20 md:px-20">
      <div className="max-w-4xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl font-bold mb-6 text-center"
        >
          About Neamx
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-lg md:text-xl text-gray-300 mb-12 text-center"
        >
          AI tools crafted for creators. Fast, playful, and powerful.
        </motion.p>

        <div className="space-y-12">
          <Card className="bg-gray-900 border border-gray-800 rounded-2xl shadow-xl">
            <CardContent className="p-6 md:p-10">
              <h2 className="text-2xl font-semibold mb-4">Our Mission</h2>
              <p className="text-gray-400 text-base md:text-lg">
                Neamx helps content creators stay ahead with AI-powered tools that generate thumbnails, titles, and video ideas instantly. No design skills needed. Just plug in your idea and go.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border border-gray-800 rounded-2xl shadow-xl">
            <CardContent className="p-6 md:p-10">
              <h2 className="text-2xl font-semibold mb-4">Why Neamx?</h2>
              <ul className="text-gray-400 list-disc pl-5 space-y-2 text-base md:text-lg">
                <li>Generate stunning thumbnails with AI</li>
                <li>Custom face support — make it truly yours</li>
                <li>Style controls for creative flexibility</li>
                <li>Designed for YouTubers, podcasters, marketers & brands</li>
                <li>Supports multiple languages</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border border-gray-800 rounded-2xl shadow-xl">
            <CardContent className="p-6 md:p-10">
              <h2 className="text-2xl font-semibold mb-4">Who It’s For</h2>
              <p className="text-gray-400 text-base md:text-lg">
                Neamx is made for creators who care about quality and speed. Whether you’re launching a new channel, growing an audience, or promoting your brand, our tools help you make more impact with less effort.
              </p>
            </CardContent>
          </Card>

          <div className="text-center">
            <Button className="text-white text-base md:text-lg px-6 py-3 rounded-xl">
              Get Started →
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
