import Image from "next/image";
import { useState, useEffect } from "react";

const CreatorsScroll = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const creators = [
    {
      image: "/usedByCreators/SearchParty.jpg",
      name: "Search Party",
      subs: "711K+ subscribers",
      verified: true
    },
    {
      image: "/usedByCreators/ThinkSchool.jpg",
      name: "Think School", 
      subs: "4.5M+ subscribers",
      verified: true
    },
    {
      image: "/usedByCreators/DhruvRathee.jpg",
      name: "Dhruv Rathee",
      subs: "28.6M+ subscribers",
      verified: true
    },
    {
      image: "/usedByCreators/MegaBuilds.jpg",
      name: "MegaBuilds",
      subs: "1.5M+ subscribers",
      verified: true
    },
    {
      image: "/usedByCreators/BranchEducation.jpg",
      name: "Branch Education",
      subs: "2.4M+ subscribers",
      verified: true
    },
    {
      image: "/usedByCreators/JohnnyHarris.jpg",
      name: "Johnny Harris",
      subs: "6.6M+ subscribers",
      verified: true
    },
    {
      image: "/usedByCreators/ZemTV.jpg",
      name: "Zem TV",
      subs: "5.5M+ subscribers",
      verified: true
    },
    {
      image: "/usedByCreators/Yarnhub.jpg",
      name: "Yarnhub",
      subs: "2.2M+ subscribers",
      verified: true
    },
    {
      image: "/usedByCreators/Vox.jpg",
      name: "Vox",
      subs: "12.6M+ subscribers",
      verified: true
    },
    {
      image: "/usedByCreators/Moon.jpg",
      name: "Moon",
      subs: "1.5M+ subscribers",
      verified: true
    },
  ];

  // Verification checkmark SVG
  const VerifiedBadge = () => (
    <svg className="w-4 h-4 text-blue-500 dark:text-blue-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 01-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 01-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 01-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
    </svg>
  );

  const CreatorCard = ({ creator, index }:any) => (
    <div
      className="group flex items-center justify-center gap-3 mx-2 px-4 py-3 
                 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm
                 rounded-2xl border border-gray-200/50 dark:border-gray-700/50
                 hover:bg-white dark:hover:bg-gray-800
                 hover:shadow-lg hover:shadow-purple-500/10 dark:hover:shadow-purple-500/20
                 transition-all duration-300 hover:scale-105
                 min-w-[280px] sm:min-w-[320px] flex-shrink-0"
      style={{
        animationDelay: `${index * 0.1}s`
      }}
    >
      <div className="relative">
        <Image
          className="rounded-full w-12 h-12 sm:w-14 sm:h-14 object-cover 
                     ring-2 ring-gradient-to-r from-purple-500 to-blue-500 ring-offset-2
                     dark:ring-offset-gray-800 group-hover:ring-4 transition-all duration-300"
          src={creator.image}
          alt={`${creator.name} profile picture`}
          height={56}
          width={56}
          loading="lazy"
          quality={85}
        />
        {creator.verified && (
          <div className="absolute -bottom-1 -right-1 bg-white dark:bg-gray-800 rounded-full p-0.5">
            <VerifiedBadge />
          </div>
        )}
      </div>
      
      <div className="flex flex-col min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-base truncate">
            {creator.name}
          </span>
        </div>
        <span className="text-xs w-fit sm:text-sm text-gray-600 dark:text-gray-400 font-medium">
          {creator.subs}
        </span>
      </div>
    </div>
  );

  return (
    <section className="w-full py-12 sm:py-16 bg-grad">
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className={`text-center mb-8 sm:mb-12 transition-all duration-1000 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
            Inspired by Top Creators
          </h2>
          {/* <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base max-w-2xl mx-auto">
            Join millions of subscribers who trust creators using our platform to deliver exceptional content
          </p> */}
        </div>

        {/* Scrolling Container */}
        <div className="relative overflow-hidden">
          {/* Gradient Overlays */}
          <div className="absolute left-0 top-0 w-20 sm:w-32 h-full z-10 
                         bg-gradient-to-r from-gray-50 dark:from-gray-900 to-transparent pointer-events-none" />
          <div className="absolute right-0 top-0 w-20 sm:w-32 h-full z-10 
                         bg-gradient-to-l from-gray-50 dark:from-gray-900 to-transparent pointer-events-none" />
          
          {/* Scrolling Animation */}
          <div className="flex animate-infinite-scroll">
            {/* First Set */}
            <div className="flex gap-4 pr-4 w-fit">
              {creators.map((creator, index) => (
                <CreatorCard key={`first-${index}`} creator={creator} index={index} />
              ))}
            </div>
            
            {/* Second Set for Seamless Loop */}
            <div className="flex gap-4 pr-4 w-fit">
              {creators.map((creator, index) => (
                <CreatorCard key={`second-${index}`} creator={creator} index={index} />
              ))}
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className={`mt-8 sm:mt-12 text-center transition-all duration-1000 delay-500 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-8 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>700M+ Total Subscribers</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span>Verified Creators</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
              <span>Industry Leaders</span>
            </div>
          </div>
        </div>
      </div>

      
    </section>
  );
};

export default CreatorsScroll;