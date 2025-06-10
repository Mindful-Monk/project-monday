'use client'

import { BellDot, BookOpen, Brush, ChevronDown, ChevronUp, CircleDollarSign, CircleFadingPlus, Compass, Folder, Home, ImageIcon, Layers, Layers2, Settings, Sparkles, TrendingUp, User2, WandSparkles } from "lucide-react"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@radix-ui/react-dropdown-menu"
import Link from "next/link"
import { signOut, useSession } from "next-auth/react"
import BillingButton from "./BillingButton"



export function AppSidebar() {
    const { data: session, status, update } = useSession()
const userAuthenticated = status
const isSuperUser = session?.user.isSuperUser

    function handleLogout() {

        signOut();
    }

    return (
        <Sidebar className="" >

            <SidebarHeader>
                <Link href='/' >
                    <div className='flex ml-2 my-3 items-center mt-6 gap-0' >
                        <h1 className='text-white/90 text-3xl font-extrabold ' >Neam</h1>
                        <Image className='' width={40} height={40} src='/logo1.png' alt=''></Image>
                        {
                            isSuperUser && <span className="border bg-violet-600 p-2 rounded-2xl">SuperUser</span>
                        }
                    </div>
                </Link>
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
                            <Collapsible className="group/collapsible">
                                <SidebarMenuItem>
                                    <CollapsibleTrigger asChild>
                                        <div>
                                            <SidebarMenuButton className="rounded-4xl" asChild>
                                                <div className="cursor-pointer select-none" >
                                                    <ImageIcon />
                                                    <span>Thumbnail</span>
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
                                                    <a href='/dashboard/thumbnail-generate'>
                                                        <CircleFadingPlus />
                                                        <span>Generate</span>
                                                    </a>
                                                </SidebarMenuButton>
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
                                            </SidebarMenuSubItem>
                                        </SidebarMenuSub>
                                    </CollapsibleContent>
                                </SidebarMenuItem>
                            </Collapsible>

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
                                                {userAuthenticated && <SidebarMenuButton className="rounded-4xl" asChild>
                                                    <BillingButton />
                                                </SidebarMenuButton>}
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
                                                <SidebarMenuButton className="rounded-4xl" asChild>
                                                    <button className="hover:cursor-pointer" onClick={handleLogout}>
                                                        {/* <CircleFadingPlus /> */}
                                                        <span>Logout</span>
                                                    </button>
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
