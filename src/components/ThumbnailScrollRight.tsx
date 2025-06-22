import Image from "next/image";

const ThumbnailScrollRight = () => {
  const images = [
    "/showcaseImg/down/1.webp",
    "/showcaseImg/down/2.webp",
    "/showcaseImg/down/3.webp",
    "/showcaseImg/down/4.webp",
    "/showcaseImg/down/5.webp",
    "/showcaseImg/down/6.webp",
    "/showcaseImg/down/7.webp",
    "/showcaseImg/down/8.webp",
    "/showcaseImg/down/9.webp",
    "/showcaseImg/down/10.webp",
    "/showcaseImg/down/11.webp",
    "/showcaseImg/down/12.webp",
    "/showcaseImg/down/13.webp",
    "/showcaseImg/down/14.webp",
    "/showcaseImg/down/15.webp",
  ];

  return (
    <div className="relative w-full mt-5 overflow-hidden ">

    {/* Left shadow overlay */}
    <div className="absolute left-0 top-0 md:w-64 w-16 h-full z-10 bg-gradient-to-r from-black to-transparent pointer-events-none" />

    {/* Right shadow overlay */}
    <div className="absolute right-0 top-0 md:w-64 w-16 h-full z-10 bg-gradient-to-l from-black to-transparent pointer-events-none" />

    <div className=" md:w-[calc(370px*15)] w-[calc(300px*15)]  flex relative">
      {/* First set of images */}
      <div className="flex min-w-[100%] animate-infinite-scroll-opposite ">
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
      <div className="flex min-w-[100%] animate-infinite-scroll-opposite ">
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

export default ThumbnailScrollRight;
