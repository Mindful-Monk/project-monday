'use client'

import Image from "next/image";
import { cn } from "@/lib/utils";

const creators = [
  { image: "/usedByCreators/5MinuteCrafts.webp", name: "5-Minute Crafts", subs: "81M" },
  { image: "/usedByCreators/AlejoIgoa.webp", name: "Alejo Igoa", subs: "118M" },
  { image: "/usedByCreators/MrBeast.webp", name: "MrBeast", subs: "504M" },
  { image: "/usedByCreators/TopperGuild.webp", name: "Topper Guild", subs: "92M" },
  { image: "/usedByCreators/MarkRober.webp", name: "Mark Rober", subs: "79M" },
  { image: "/usedByCreators/URCristiano.webp", name: "Cristiano", subs: "81M" },
  { image: "/usedByCreators/DudePerfect.webp", name: "Dude Perfect", subs: "62M" },
  { image: "/usedByCreators/FedeVigevani.webp", name: "Fede Vigevani", subs: "75M" },
  { image: "/usedByCreators/PANDABOI.webp", name: "PANDA BOI", subs: "63M" },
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
      <div className="relative flex w-full overflow-hidden">

        {/* Left/Right Fades (Crucial for the 'infinite' look) */}
        <div className="absolute left-0 top-0 bottom-0 w-32 z-20 bg-linear-to-r from-black via-black/80 to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-32 z-20 bg-linear-to-l from-black via-black/80 to-transparent pointer-events-none" />

        <div className="flex w-max">
          {/* Track 1: Original items */}
          <div className="flex animate-infinite-scroll shrink-0">
            {creators.map((creator, idx) => (
              <CreatorItem key={`a-${idx}`} creator={creator} />
            ))}
          </div>

          {/* Track 2: Cloned items for seamless loop */}
          <div className="flex animate-infinite-scroll shrink-0" aria-hidden="true">
            {creators.map((creator, idx) => (
              <CreatorItem key={`b-${idx}`} creator={creator} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// --- Sub-Component ---
const CreatorItem = ({ creator }: { creator: any }) => (
  <div className="flex items-center gap-4 mx-8 cursor-default min-w-max">

    {/* Avatar */}
    <div className="relative w-12 h-12 rounded-full overflow-hidden border border-white/[0.08]">
      <Image
        src={creator.image}
        alt={creator.name}
        fill
        className="object-cover"
      />
    </div>

    {/* Text Info */}
    <div className="flex flex-col">
      <span className="text-white font-bold text-lg tracking-tight">
        {creator.name}
      </span>
      <span className="text-gray-500 text-xs font-mono">
        {creator.subs} Subs
      </span>
    </div>

  </div>
);

export default CreatorsScroll;