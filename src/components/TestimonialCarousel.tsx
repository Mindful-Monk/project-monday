import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel"
import { Button } from "./ui/button"
import Image from "next/image"

const TestimonialCarousel = () => {


    const testimonials = [
        {
            content: "NeamX literally saved me hours every week. I now create scroll-stopping thumbnails in minutes!",
            name: "Jordan Kim",
            genre: "Tech Reviewer",
            image: "/testimonials/testimonial5.jpg"
        },
        {
            content: "My client content looks 10x more polished now. This tool’s a no-brainer for any social media manager.",
            name: "Lena Ortiz",
            genre: "Instagram Reels Coach",
            image: "/testimonials/testimonial4.jpg"
        },
        {
            content: "Thumbnails that pop, titles that hook, and I didn’t have to touch Photoshop. NeamX is what all I need.",
            name: "Chris Dawson",
            genre: "Gaming Streamer",
            image: "/testimonials/testimonial6.jpg"
        },
        {
            content: "I launched my YouTube channel using NeamX. First 5 videos hit over 10K views — the results speak for themselves.",
            name: "Riya Mehta",
            genre: "Personal Finance Creator",
            image: "/testimonials/testimonial2.jpg"
        },
        {
            content: "I’ve tried all the AI tools. NeamX stands out with speed, accuracy, and creativity.",
            name: "Daniel Okoye",
            genre: "AI & Productivity Influencer",
            image: "/testimonials/testimonial1.jpg"
        },
        {
            content: "AI + creativity is the future. NeamX gave my content the edge it needed.",
            name: "Ethan Brooks",
            genre: "Indie Musician",
            image: "/testimonials/testimonial3.jpg"
        },

    ]

    return (
        <div className="md:w-5/6 w-9/12 mt-10" >
            <Carousel>
                <CarouselContent className="mx-1" >
                    {
                        testimonials.map((item, index) => (
                            <CarouselItem key={index} className="md:basis-1/3 bg-white/80 text-black md:p-7 border dark:border-0 p-4 rounded-4xl md:m-10 my-1 lg:basis-1/4">
                                <div className="flex flex-col md:gap-5 gap-3"  >
                                    <span className="flex gap-2 items-center" >
                                        <Image src={item.image} className="rounded-full " alt="" width={48} height={48} ></Image>
                                        <span className="flex flex-col" >
                                            <span className="font-bold md:text-base text-sm" >{item.name}</span>
                                            <span className="md:text-sm text-xs" >{item.genre}</span>
                                        </span>


                                    </span>
                                    <p className="text-left md:text-xl text-sm " >"{item.content}"</p>
                                    

                                </div>
                            </CarouselItem>
                        ))
                    }
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
            </Carousel>

        </div>
    )
}

export default TestimonialCarousel