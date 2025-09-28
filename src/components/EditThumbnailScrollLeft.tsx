import Image from "next/image";

const EditThumbnailScrollLeft = () => {

const images = [
    "/showcaseImg/up/1.png",
    "/showcaseImg/up/2.png",
    "/showcaseImg/up/3.png",
    "/showcaseImg/up/4.png",
    "/showcaseImg/up/5.png",
    "/showcaseImg/up/6.png",
    "/showcaseImg/up/7.png",
    "/showcaseImg/up/8.png",
    "/showcaseImg/up/9.png",
  ];


  return (

    <div className="relative w-full overflow-hidden ">

      {/* Left shadow overlay */}
      <div className="absolute left-0 top-0 md:w-72 w-20 h-full z-10 bg-gradient-to-r from-black to-transparent pointer-events-none" />

      {/* Right shadow overlay */}
      <div className="absolute right-0 top-0 md:w-72 w-20 h-full z-10 bg-gradient-to-l from-black to-transparent pointer-events-none" />

      <div className=" md:w-[calc(470px*9)] w-[calc(300px*9)]  flex relative">
        {/* First set of images */}
        <div className="flex min-w-[100%] animate-infinite-scroll ">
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
        <div className="flex min-w-[100%] animate-infinite-scroll ">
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

export default EditThumbnailScrollLeft;