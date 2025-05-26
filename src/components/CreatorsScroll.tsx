const CreatorsScroll = () => {
  const images = [
    "/media/1.png",
    "/media/2.png",
    "/media/3.png",
    "/media/4.png",
    "/media/5.png",
    "/media/6.png",
    "/media/7.jpeg",
  ];

  return (
    <div className="relative flex w-full overflow-hidden ">
      {/* Left shadow overlay */}
      <div className="absolute left-0 top-0 md:w-64 w-16 h-full z-10 bg-gradient-to-r from-black to-transparent pointer-events-none" />
      
      {/* Right shadow overlay */}
      <div className="absolute right-0 top-0 md:w-64 w-16 h-full z-10 bg-gradient-to-l from-black to-transparent pointer-events-none" />
      
        <div className="flex border border-yellow-400 animate-infinite-scroll">
          {[...images, ...images].map((image, index) => (
            <div 
              key={`first-${index}`} 
              className="md:w-[170px] w-[100px] flex-shrink-0 px-2"
            >
              <img
                src={image}
                alt={`Scroll item ${index + 1}`}
                className="w-full border border-gray-900 h-auto object-cover shadow-black rounded-lg"
              />
            </div>
          ))}
        </div>
    </div>
  );
};

export default CreatorsScroll;