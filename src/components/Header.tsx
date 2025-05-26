'use client'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "./ui/button"
import { Sparkles } from "lucide-react"
import { useSession } from "next-auth/react"

const Header = () => {


const {data: session} = useSession()


  return (
    <div className='flex w-full  mx-4 my-4 justify-between items-center'>
    <Breadcrumb className='w-fit hidden md:block' >
        <BreadcrumbList>
            <BreadcrumbItem>
                <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
                <BreadcrumbLink href="/thumbnail">Thumbnail</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
                <BreadcrumbPage>Generate</BreadcrumbPage>
            </BreadcrumbItem>
        </BreadcrumbList>
    </Breadcrumb>
    <div className='md:hidden' >

    </div>

    <Button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:bg-gradient-to-br hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] transition delay-50 duration-200 hover:cursor-pointer text-white py-4 rounded-4xl px-5' type="submit">
        <span className='text-sm flex items-center gap-1'> <Sparkles />{session?.user.credits}</span>

        <span className='text-sm opacity-40 flex items-center gap-2'>|</span>
        <span className='text-sm flex items-center gap-2'> Upgrade</span>

    </Button>

</div>
  )
}

export default Header