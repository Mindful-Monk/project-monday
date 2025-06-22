import React from 'react'
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, DollarSign, Play, Star, Users } from 'lucide-react'
import Image from 'next/image';


const HeroImage = () => {

    const stats = [
        { icon: Play, label: "Views", value: "3.6M", color: "text-blue-500" },
        { icon: DollarSign, label: "Revenue", value: "$200K", color: "text-green-500" },
        { icon: Users, label: "Subscribers", value: "122K", color: "text-purple-500" }
      ];
      
  return (
    <motion.div
    initial={{ opacity: 0, x: 50 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.8, ease: "easeOut" }}
    className="flex-1 relative max-w-lg mx-auto lg:mx-0"
  >
    {/* Background Gradient */}
    <motion.div
    //   animate={{ rotate: [0, 360] }}
    //   transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
    />
    
    {/* Main Character */}
    <motion.div
    //   initial={{ scale: 0.8, opacity: 0 }}
    //   animate={{ scale: 1, opacity: 1 }}
    //   transition={{ delay: 0.5, duration: 0.8, type: "spring" }}
    >
      {/* Character Image */}
      {/* <motion.img
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.6 }}
        src="/media/custoer1.png"
        alt="Success Story"
        className="w-72 h-96 object-cover rounded-2xl shadow-xl mx-auto"
      /> */}

<Image height={200} width={400} alt='' src='/media/custoer1.png'></Image>
      
      {/* Floating Stats */}
      {stats.map((stat, index) => (
        <motion.div
          key={index}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ 
            delay: 1 + index * 0.2, 
            type: "spring", 
            stiffness: 200,
            damping: 10
          }}
          whileHover={{ scale: 1.1, rotate: 5 }}
          className={`absolute ${
            index === 0 ? 'top-4 right-4' : 
            index === 1 ? 'top-16 -right-8' : 
            'bottom-16 -left-8'
          } bg-white dark:bg-gray-800 rounded-xl px-4 py-2 shadow-lg border border-gray-100 dark:border-gray-700`}
        >
          <div className="flex items-center space-x-2">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className={`p-1 rounded-full ${
                index === 0 ? 'bg-blue-100 dark:bg-blue-900' :
                index === 1 ? 'bg-green-100 dark:bg-green-900' :
                'bg-purple-100 dark:bg-purple-900'
              }`}
            >
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </motion.div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
              <motion.p
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1.2 + index * 0.2, type: "spring" }}
                className="font-bold text-gray-900 dark:text-white"
              >
                {stat.value}
              </motion.p>
            </div>
          </div>
        </motion.div>
      ))}

      {/* Trending Arrow */}
      
      {/* Floating Particles */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ 
            opacity: [0, 1, 0],
            scale: [0, 1, 0],
            y: [0, -30, -60],
            x: [0, Math.random() * 40 - 20, Math.random() * 80 - 40]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: i * 0.5,
            ease: "easeOut"
          }}
          className={`absolute w-2 h-2 rounded-full ${
            i % 3 === 0 ? 'bg-yellow-400' :
            i % 3 === 1 ? 'bg-blue-400' : 'bg-purple-400'
          }`}
          style={{
            left: `${20 + i * 10}%`,
            top: `${30 + i * 5}%`
          }}
        />
      ))}
    </motion.div>
  </motion.div>
  )
}

export default HeroImage