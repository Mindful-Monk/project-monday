import Image from "next/image";

const EnhanceThumbnailScrollRight = () => {

const images = [
    "/showcaseImg/enhance/1.png",
    "/showcaseImg/enhance/3.png",
    "/showcaseImg/enhance/6.png",
    "/showcaseImg/enhance/7.png",
    "/showcaseImg/enhance/8.png",
    "/showcaseImg/enhance/9.png",
    "/showcaseImg/enhance/10.png",
    "/showcaseImg/enhance/11.png",
  ];


  return (
      <div className="relative w-full mt-5 overflow-hidden ">
  
      {/* Left shadow overlay */}
      <div className="absolute left-0 top-0 md:w-64 w-16 h-full z-10 bg-gradient-to-r from-black to-transparent pointer-events-none" />
  
      {/* Right shadow overlay */}
      <div className="absolute right-0 top-0 md:w-64 w-16 h-full z-10 bg-gradient-to-l from-black to-transparent pointer-events-none" />
  
      <div className=" md:w-[calc(470px*8)] w-[calc(300px*8)]  flex relative">
        {/* First set of images */}
        <div className="flex min-w-[100%] animate-infinite-scroll-opposite ">
          {images.map((image, index) => (
            <div
              key={`first-${index}`}
              className="md:w-[470px] w-[300px] flex-shrink-0 px-2"
            >
              <img
                src={image}
                alt={`Scroll item ${index + 1}`}
                className="w-full border border-gray-900 h-auto object-cover shadow-black rounded-lg"
              />
            </div>
          ))}
        </div>
        {/* Second set of images */}
        <div className="flex min-w-[100%] animate-infinite-scroll-opposite ">
          {images.map((image, index) => (
            <div
              key={`second-${index}`}
              className="md:w-[470px] w-[300px] flex-shrink-0 px-2"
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
    </div>
    );
  };

export default EnhanceThumbnailScrollRight;