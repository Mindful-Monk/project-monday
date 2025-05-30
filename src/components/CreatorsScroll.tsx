import Image from "next/image";

const CreatorsScroll = () => {
  const creators = [
    {
      image: "/usedByCreators/SearchParty.jpg",
      name: "Search Party",
      subs: "711K+ subscribers"
    },
    {
      image: "/usedByCreators/ThinkSchool.jpg",
      name: "Think School",
      subs: "4.5M+ subscribers"
    },
    {
      image: "/usedByCreators/DhruvRathee.jpg",
      name: "Dhruv Rathee",
      subs: "28.6M+ subscribers"
    },
    {
      image: "/usedByCreators/MegaBuilds.jpg",
      name: "MegaBuilds",
      subs: "1.5M+ subscribers"
    },
    {
      image: "/usedByCreators/BranchEducation.jpg",
      name: "Branch Education",
      subs: "2.4M+ subscribers"
    },
    {
      image: "/usedByCreators/JohnnyHarris.jpg",
      name: "Johnny Harris",
      subs: "6.6M+ subscribers"
    },
    {
      image: "/usedByCreators/ZemTV.jpg",
      name: "Zem TV",
      subs: "5.5M+ subscribers"
    },
    {
      image: "/usedByCreators/Yarnhub.jpg",
      name: "Yarnhub",
      subs: "2.2M+ subscribers"
    },
    {
      image: "/usedByCreators/Vox.jpg",
      name: "Vox",
      subs: "12.6M+ subscribers"
    },
    {
      image: "/usedByCreators/Moon.jpg",
      name: "Moon",
      subs: "1.5M+ subscribers"
    },
  ];

  return (
    <div className="relative flex w-full  overflow-hidden ">
      {/* Left shadow overlay */}
      <div className="absolute left-0 top-0 md:w-64 w-16 h-full z-10 bg-gradient-to-r from-black to-transparent pointer-events-none" />
      
      {/* Right shadow overlay */}
      <div className="absolute right-0 top-0 md:w-64 w-16 h-full z-10 bg-gradient-to-l from-black to-transparent pointer-events-none" />
      
        <div className="flex animate-infinite-scroll">
          {[...creators, ...creators].map((item, index) => (
            <div 
              key={`first-${index}`} 
              className=" flex gap-1 m-1 md:w-[250px] w-[200px] flex-shrink-0 px-2"
            >
              <div className="flex gap-3 items-center md:h-30 h-20" >
              

              <Image className="rounded-full grayscale w-10 h-10 md:w-auto md:h-auto opacity-60" src={item.image} alt="" height={50} width={50} ></Image>
              <div className="flex flex-col" >

              <span className="w-fit md:text-base text-sm">{item.name}</span>
              <span className="w-fit md:text-sm text-xs text-zinc-500">{item.subs}</span>
              </div>
            </div>
            </div>
          ))}
        </div>
    </div>
  );
};

export default CreatorsScroll;