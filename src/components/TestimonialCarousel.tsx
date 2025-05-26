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
    return (
        <div className="w-5/6 m-auto" >
            <Carousel>
                <CarouselContent>
                    <CarouselItem>

                        <div className="text-center w-full my-10" >
                            <span className="text-2xl"  >Creators love us</span>
                            <div className="flex m-20 justify-between"  >
                                <span className="space-y-5 text-left w-2/3 " >
                                    <h1 className="text-5xl" >Easy Integration</h1>
                                    <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Tempora qui dolorem numquam laboriosam magnam. Eligendi.</p>
                                    <Button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:bg-gradient-to-br hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] transition delay-50 duration-200 hover:cursor-pointer text-white py-4 rounded-4xl px-5' type="submit">
                                        <span className='text-sm flex items-center gap-2'>Explore</span>
                                    </Button>
                                </span>
                                <Image src='/media/1.png' alt="" width={512} height={288} ></Image>
                            </div>
                        </div>
                    </CarouselItem>
                    <CarouselItem>.sssssssss..</CarouselItem>
                    <CarouselItem>..1111111111.</CarouselItem>
                    <CarouselItem>..hahahahaha.</CarouselItem>
                    <CarouselItem>.sssssssss..</CarouselItem>
                    <CarouselItem>..1111111111.</CarouselItem>
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
            </Carousel>

        </div>
    )
}

export default TestimonialCarousel