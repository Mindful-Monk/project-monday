import Image from "next/image";

const ThumbnailScrollLeft = () => {

  const images = [
    "/showcaseImg/up/1.webp",
    "/showcaseImg/up/2.webp",
    "/showcaseImg/up/3.webp",
    "/showcaseImg/up/4.webp",
    "/showcaseImg/up/5.webp",
    "/showcaseImg/up/6.webp",
    "/showcaseImg/up/7.webp",
    "/showcaseImg/up/8.webp",
    "/showcaseImg/up/9.webp",
    "/showcaseImg/up/10.webp",
    "/showcaseImg/up/11.webp",
    "/showcaseImg/up/12.webp",
    "/showcaseImg/up/13.webp",
    "/showcaseImg/up/14.webp",
    "/showcaseImg/up/15.webp",
  ];


  return (

    <div className="relative w-full overflow-hidden ">

      {/* Left shadow overlay */}
      <div className="absolute left-0 top-0 md:w-64 w-16 h-full z-10 bg-gradient-to-r from-black to-transparent pointer-events-none" />

      {/* Right shadow overlay */}
      <div className="absolute right-0 top-0 md:w-64 w-16 h-full z-10 bg-gradient-to-l from-black to-transparent pointer-events-none" />

      <div className=" md:w-[calc(370px*15)] w-[calc(300px*15)]  flex relative">
        {/* First set of images */}
        <div className="flex min-w-[100%] animate-infinite-scroll ">
          {images.map((image, index) => (
            <div
              key={`first-${index}`}
              className="md:w-[370px] w-[300px] flex-shrink-0 px-2"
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
        <div className="flex min-w-[100%] animate-infinite-scroll ">
          {images.map((image, index) => (
            <div
              key={`second-${index}`}
              className="md:w-[370px] w-[300px] flex-shrink-0 px-2"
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

export default ThumbnailScrollLeft;