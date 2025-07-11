'use client'

import { ChevronDown, CircleFadingPlus, Compass, Folder, Home, ImageIcon, Layers2, WandSparkles } from "lucide-react"

import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import Image from "next/image"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible"
import Link from "next/link"
import { signOut, useSession } from "next-auth/react"
import BillingButton from "./BillingButton"
import SuperUserBadge from "@/app/customElements/SuperUserBadge"
import NewBadge from "./NewBadge"
import DarkModeBtn from "./DarkModeBtn"



export function AppSidebar() {
    const { data: session, status, update } = useSession()
    const userAuthenticated = status
    const isSuperUser = session?.user.isSuperUser
    const credits = session?.user.credits


    function handleLogout() {
        signOut();
    }

    return (
        <Sidebar className="pl-2" >

            <SidebarHeader>
                {(isSuperUser && userAuthenticated === "authenticated") && <SuperUserBadge heading="SuperUser" />}
                <div className="flex items-center gap-2">
                    <Link href='/' >
                        <div className='flex ml-2 my-3 items-center mt-6 gap-0' >
                            <h1 className='dark:text-white/90 text-3xl font-extrabold ' >Neam</h1>
                            <Image className='' width={40} height={40} src='/logo1.png' alt=''></Image>
                        </div>
                    </Link>

                    {/* {(credits! > 0 && userAuthenticated==="authenticated") && <SuperUserBadge heading = "Pro" />} */}

                    {/* { (subscriptionType != "Free" || isSuperUser) && <SuperUserBadge isSuperUser={isSuperUser || false} subscriptionType={subscriptionType} />} */}
                </div>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    {/* <SidebarGroupLabel>Application</SidebarGroupLabel> */}
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem >
                                <SidebarMenuButton className="rounded-4xl" asChild>
                                    <a href='/dashboard'>
                                        <Home />
                                        <span >Dashboard</span>
                                    </a>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            {/* Thumbnail here */}
                            {/* <Collapsible className="group/collapsible"> */}
                            {/* <SidebarMenuItem> */}
                            {/* <CollapsibleTrigger asChild>
                                        <div>
                                            <SidebarMenuButton className="rounded-4xl" asChild>
                                                <div className="cursor-pointer select-none" >
                                                    <ImageIcon />
                                                    <span>Thumbnail</span>
                                                    <div className=" bg-gradient-to-r from-yellow-200 to-orange-300 text-black text-xs px-2 py-1 rounded-full font-bold">
    New
</div>
                                                    <ChevronDown
                                                        className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180 hover:cursor-pointer"
                                                    />
                                                </div>
                                            </SidebarMenuButton>
                                        </div>
                                    </CollapsibleTrigger> */}
                            {/* <CollapsibleContent> */}
                            {/* <SidebarMenuSub> */}
                            {/* <SidebarMenuSubItem>
                                                <SidebarMenuButton className="rounded-4xl" asChild>
                                                    <Link href='/dashboard/thumbnail-generate'>
                                                        <CircleFadingPlus />
                                                        <span>Generate</span>
                                                    </Link>
                                                </SidebarMenuButton>
                                                <SidebarMenuButton className="rounded-4xl" asChild>
                                                    <Link href='/dashboard/thumbnail-enhance'>
                                                        <WandSparkles />
                                                        <span>Enhance</span>
                                                        <div className=" bg-gradient-to-r from-yellow-200 to-orange-300 text-black text-xs px-2 py-1 rounded-full font-bold">
    New
</div>
                                                    </Link>
                                                </SidebarMenuButton> */}
                            {/* <SidebarMenuButton className="rounded-4xl" asChild>
                                                    <a href='#'>
                                                        <Layers2 />
                                                        <span>Enhance</span>
                                                    </a>
                                                </SidebarMenuButton>
                                                <SidebarMenuButton className="rounded-4xl" asChild>
                                                    <a href='#'>
                                                        <Brush />
                                                        <span>Edit</span>
                                                    </a>
                                                </SidebarMenuButton> */}
                            {/* </SidebarMenuSubItem> */}
                            {/* </SidebarMenuSub> */}
                            {/* </CollapsibleContent> */}
                            {/* </SidebarMenuItem> */}
                            {/* </Collapsible> */}

                            <SidebarMenuItem>
                                <SidebarMenuButton className="rounded-4xl" asChild>
                                    <Link href='/dashboard/thumbnail-generate'>
                                        <CircleFadingPlus />
                                        <span>Generate</span>
                                        <div className=" bg-gradient-to-r from-yellow-200 to-orange-300 text-black text-xs px-2 py-1 rounded-full font-bold">
                                            New V2
                                        </div>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>


                            <SidebarMenuItem>
                                <SidebarMenuButton className="rounded-4xl" asChild>
                                    <Link href='/dashboard/thumbnail-enhance'>
                                        <WandSparkles />
                                        <span>Enhance</span>
                                        {/* <div className=" bg-gradient-to-r from-yellow-200 to-orange-300 text-black text-xs px-2 py-1 rounded-full font-bold">
                                            New
                                        </div> */}
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton className="rounded-4xl" asChild>
                                    <a href='/explore'>
                                        <Compass />
                                        <span>Explore</span>
                                    </a>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                    <SidebarGroupLabel>Library</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton className="rounded-4xl" asChild>
                                    <a href='/library'>
                                        <Folder />
                                        <span>My Media</span>
                                    </a>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                {/* <SidebarMenuButton className="rounded-4xl" asChild>
                                    <a href='#'>
                                        <BookOpen />
                                        <span>Tutorials</span>
                                    </a>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton className="rounded-4xl" asChild>
                                    <a href='#'>
                                        <BellDot />
                                        <span>What's New</span>
                                    </a>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton className="rounded-4xl" asChild>
                                    <a href='#'>
                                        <CircleDollarSign />
                                        <span>Affiliates</span>
                                    </a>
                                </SidebarMenuButton> */}
                            </SidebarMenuItem>

                            <Collapsible className="group/collapsible">
                                <SidebarMenuItem>
                                    <CollapsibleTrigger asChild>
                                        <div>
                                            <SidebarMenuButton className="rounded-4xl" asChild>
                                                <div className="cursor-pointer select-none" >
                                                    <ImageIcon />
                                                    <span>Settings</span>
                                                    <ChevronDown
                                                        className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180 hover:cursor-pointer"
                                                    />
                                                </div>
                                            </SidebarMenuButton>
                                        </div>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent>
                                        <SidebarMenuSub>
                                            <SidebarMenuSubItem>

                                                <SidebarMenuButton className="rounded-4xl" asChild>
                                                    <a href='/about'>
                                                        {/* <Layers2 /> */}
                                                        <span>About</span>
                                                    </a>
                                                </SidebarMenuButton>
                                                <SidebarMenuButton className="rounded-4xl" asChild>
                                                    <a href='/contact'>
                                                        {/* <Brush /> */}
                                                        <span>Contact</span>
                                                    </a>
                                                </SidebarMenuButton>
                                                <SidebarMenuButton className="rounded-4xl mb-3" asChild>
                                                    <button className="hover:cursor-pointer" onClick={handleLogout}>
                                                        {/* <CircleFadingPlus /> */}
                                                        <span>Logout</span>
                                                    </button>
                                                </SidebarMenuButton>
                                                <SidebarMenuButton asChild>
                                                    <DarkModeBtn />
                                                </SidebarMenuButton>
                                            </SidebarMenuSubItem>
                                        </SidebarMenuSub>
                                    </CollapsibleContent>
                                </SidebarMenuItem>
                            </Collapsible>


                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>



            </SidebarContent>

            {/* <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton>
                    <User2 /> Username
                    <ChevronUp className="ml-auto" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  side="top"
                  className="w-[--radix-popper-anchor-width]"
                >
                  <DropdownMenuItem>
                    <span>Account</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <span>Billing</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <span>Sign out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter> */}

        </Sidebar>
    )
}
