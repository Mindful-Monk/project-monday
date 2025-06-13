'use client'
import React, { useState, useEffect } from 'react';
import { CheckCircle, Sparkles, Zap, ArrowRight, Star } from 'lucide-react';
import Header from '@/components/Header';
import Link from 'next/link';

const CreditsPurchaseSuccess = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [particlesVisible, setParticlesVisible] = useState(false);
  const [creditsAdded, setCreditsAdded] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [mounted, setMounted] = useState(false);
  const [creditsFromUrl, setCreditsFromUrl] = useState(0);
  const [orderIdFromUrl, setOrderIdFromUrl] = useState("")

  // Extract credits from URL on client side
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const credits = parseInt(urlParams.get('credits') || '0');
      const orderId = urlParams.get('order_id') || transactionId;
      setCreditsFromUrl(credits);
      setOrderIdFromUrl(orderId)
    }
  }, []);

  // Mock data - replace with actual props/data
  const purchaseData = {
    creditsAmount: creditsFromUrl,
    totalCredits: creditsFromUrl,
    transactionId: orderIdFromUrl,
    purchaseDate: new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit' 
    }),
    nextBilling: "Never (One-time purchase)"
  };

  useEffect(() => {
    setMounted(true);
    // Generate transaction ID only on client side
    setTransactionId("NX-" + Math.random().toString(36).substr(2, 9).toUpperCase());
    
    setIsVisible(true);
    setParticlesVisible(true);
    setShowConfetti(true);
    
    // Animate credits counter - only start when we have credits from URL
    if (creditsFromUrl > 0) {
      const timer = setTimeout(() => {
        let current = 0;
        const increment = creditsFromUrl / 50;
        const counter = setInterval(() => {
          current += increment;
          if (current >= creditsFromUrl) {
            current = creditsFromUrl;
            clearInterval(counter);
          }
          setCreditsAdded(Math.floor(current));
        }, 30);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [creditsFromUrl]);

  const FloatingParticle = ({ delay = 0, size = 'w-2 h-2', index = 0 }) => (
    <div 
      className={`absolute ${size} bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-70 animate-bounce`}
      style={{
        left: `${(index * 13 + 17) % 100}%`, // Deterministic positioning
        top: `${(index * 23 + 31) % 100}%`,
        animationDelay: `${delay}s`,
        animationDuration: `${2 + (index % 3)}s` // Deterministic duration
      }}
    />
  );

  return (
    <div className="min-h-screen bg-black py-3 relative overflow-hidden">
      <Header/>
      {/* Floating Particles */}
      {mounted && particlesVisible && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <FloatingParticle key={i} delay={i * 0.1} index={i} />
          ))}
          {[...Array(10)].map((_, i) => (
            <FloatingParticle key={`large-${i}`} delay={i * 0.2} size="w-3 h-3" index={i + 20} />
          ))}
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen px-4 py-8">
        <div className={`max-w-4xl w-full transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
          
          {/* Main Success Card */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
            {/* Enhanced Glassmorphism overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/15 via-white/5 to-transparent rounded-3xl"></div>
            <div className="absolute inset-0 backdrop-blur-xl rounded-3xl"></div>
            
            {/* Success Icon with Animation */}
            <div className="relative text-center mb-8">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full mb-6 shadow-lg animate-pulse">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
              
              {/* Sparkles Animation */}
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-4">
                <Sparkles className="w-8 h-8 text-yellow-400 animate-spin" style={{animationDuration: '3s'}} />
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-4">
                Purchase Successful!
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-300 mb-2">
                Your credits have been added instantly
              </p>
              
              <div className="flex items-center justify-center space-x-2 text-emerald-400">
                <Zap className="w-5 h-5" />
                <span className="text-lg font-semibold">Ready to use right now!</span>
              </div>
            </div>

            {/* Credits Display */}
            <div className="flex justify-center mb-8">
              <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-8 text-center shadow-2xl">
                <div className="text-4xl md:text-5xl font-bold text-white mb-3">
                  +{creditsAdded.toLocaleString()}
                </div>
                <div className="text-gray-300 text-lg uppercase tracking-wide">Credits Added</div>
              </div>
            </div>

            {/* Transaction Details */}
            <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-6 mb-8 shadow-xl">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                <CheckCircle className="w-5 h-5 mr-2 text-green-400" />
                Transaction Details
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between items-center py-2 border-b border-white/20">
                  <span className="text-gray-300">Transaction ID:</span>
                  <span className="text-white font-mono">{orderIdFromUrl || 'Loading...'}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/20">
                  <span className="text-gray-300">Purchase Date:</span>
                  <span className="text-white">{purchaseData.purchaseDate}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/20">
                  <span className="text-gray-300">Credits:</span>
                  <span className="text-white">{creditsFromUrl ? creditsFromUrl.toLocaleString() : 'Loading...'}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/20">
                  <span className="text-gray-300">Status:</span>
                  <span className="text-green-400">Completed</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center">
              <Link href="/dashboard" >
              <button className="group relative overflow-hidden bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center space-x-2">
                <span>Start Using Credits</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              </button>
              </Link>
            </div>
          </div>

          {/* Additional Info Cards */}
          <div className="grid md:grid-cols-3 gap-4 mt-8">
            <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-6 text-center hover:bg-white/15 transition-all duration-300 shadow-xl">
              <Zap className="w-8 h-8 text-yellow-400 mx-auto mb-3" />
              <h4 className="text-white font-semibold mb-2">Instant Access</h4>
              <p className="text-gray-300 text-sm">Credits are available immediately in your account</p>
            </div>
            
            <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-6 text-center hover:bg-white/15 transition-all duration-300 shadow-xl">
              <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-3" />
              <h4 className="text-white font-semibold mb-2">Secure Payment</h4>
              <p className="text-gray-300 text-sm">Your transaction was processed securely</p>
            </div>
            
            <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-6 text-center hover:bg-white/15 transition-all duration-300 shadow-xl">
              <Star className="w-8 h-8 text-blue-400 mx-auto mb-3" />
              <h4 className="text-white font-semibold mb-2">Premium Quality</h4>
              <p className="text-gray-300 text-sm">Unlock advanced tools and capabilities</p>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-8 text-gray-300 text-sm">
            <p>Need help? Contact our support team anytime at support@neamx.com</p>
            <p className="mt-2">Thank you for choosing NeamX!</p>
          </div>
        </div>
      </div>

      {/* SEO Meta Tags would go in Head component */}
      <div className="hidden">
        <h1>NeamX Credits Purchase Successful</h1>
        <p>Your credit purchase has been completed successfully. Credits have been added to your NeamX account instantly.</p>
      </div>
    </div>
  );
};

export default CreditsPurchaseSuccess;