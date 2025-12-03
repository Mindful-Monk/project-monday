'use client'

import Image from "next/image";
import { cn } from "@/lib/utils";

const creators = [
  { image: "/usedByCreators/5MinuteCrafts.webp", name: "5-Minute Crafts", subs: "82M" },
  { image: "/usedByCreators/AlejoIgoa.webp", name: "Alejo Igoa", subs: "92M" },
  { image: "/usedByCreators/MrBeast.webp", name: "MrBeast", subs: "441M" },
  { image: "/usedByCreators/TopperGuild.webp", name: "Topper Guild", subs: "78M" },
  { image: "/usedByCreators/MarkRober.webp", name: "Mark Rober", subs: "72M" },
  { image: "/usedByCreators/URCristiano.webp", name: "Cristiano", subs: "78M" },
  { image: "/usedByCreators/DudePerfect.webp", name: "Dude Perfect", subs: "62M" },
  { image: "/usedByCreators/FedeVigevani.webp", name: "Fede Vigevani", subs: "70M" },
  { image: "/usedByCreators/PANDABOI.webp", name: "PANDA BOI", subs: "60M" },
];

const CreatorsScroll = () => {
  return (
    <section className="w-full py-10 bg-transparent overflow-hidden">

      {/* 1. Header (Minimalist) */}
      <div className="text-center mb-10">
        <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">
          Inspired by the world's biggest channels
        </p>
      </div>

      {/* 2. Scroll Container */}
      <div className="relative flex w-full">

        {/* Left/Right Fades (Crucial for the 'infinite' look) */}
        <div className="absolute left-0 top-0 bottom-0 w-32 z-20 bg-gradient-to-r from-black via-black/80 to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-32 z-20 bg-gradient-to-l from-black via-black/80 to-transparent pointer-events-none" />

        <div className="flex animate-infinite-scroll hover:[animation-play-state:paused]">
          {[...creators, ...creators].map((creator, idx) => (
            <CreatorItem key={idx} creator={creator} />
          ))}
        </div>
      </div>
    </section>
  );
};

// --- Sub-Component ---
const CreatorItem = ({ creator }: { creator: any }) => (
  <div className="flex items-center gap-4 mx-8 group cursor-default min-w-max opacity-60 hover:opacity-100 transition-opacity duration-300">

    {/* Avatar with B&W -> Color effect */}
    <div className="relative w-12 h-12 rounded-full overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-500 ring-2 ring-transparent group-hover:ring-purple-500/50">
      <Image
        src={creator.image}
        alt={creator.name}
        fill
        className="object-cover"
      />
    </div>

    {/* Text Info */}
    <div className="flex flex-col">
      <span className="text-white font-bold text-lg tracking-tight group-hover:text-purple-400 transition-colors">
        {creator.name}
      </span>
      <span className="text-gray-500 text-xs font-mono">
        {creator.subs} Subs
      </span>
    </div>

  </div>
);

export default CreatorsScroll;