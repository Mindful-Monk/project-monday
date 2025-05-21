'use client'

import { BellDot, BookOpen, Brush, ChevronDown, CircleDollarSign, CircleFadingPlus, Compass, Folder, Home, ImageIcon, Layers, Layers2, Settings, Sparkles, TrendingUp, WandSparkles } from "lucide-react"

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

export function AppSidebar() {

    return (
        <Sidebar className="pl-4" >

            <SidebarHeader>
                <div className='flex ml-2 items-center mt-6 gap-0' >
                    <h1 className='text-white/90 text-3xl font-extrabold ' >Neam</h1>
                    <Image className='' width={40} height={40} src='/logo1.png' alt=''></Image>
                </div>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    {/* <SidebarGroupLabel>Application</SidebarGroupLabel> */}
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem >
                                <SidebarMenuButton className="rounded-4xl" asChild>
                                    <a href='#'>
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
                                                <a href='#'>
                                                    <ImageIcon />
                                                    <span>Thumbnail</span>
                                                    <ChevronDown
                                                        className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180 hover:cursor-pointer"
                                                    />
                                                </a>
                                            </SidebarMenuButton>
                                        </div>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent>
                                        <SidebarMenuSub>
                                            <SidebarMenuSubItem>
                                                <SidebarMenuButton className="rounded-4xl" asChild>
                                                    <a href='#'>
                                                        <CircleFadingPlus />
                                                        <span>Generate</span>
                                                    </a>
                                                </SidebarMenuButton>
                                                <SidebarMenuButton className="rounded-4xl" asChild>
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
                                                </SidebarMenuButton>
                                            </SidebarMenuSubItem>
                                        </SidebarMenuSub>
                                    </CollapsibleContent>
                                </SidebarMenuItem>
                            </Collapsible>

                            <SidebarMenuItem>
                                <SidebarMenuButton className="rounded-4xl" asChild>
                                    <a href='#'>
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
                                    <a href='#'>
                                        <Folder />
                                        <span>My Media</span>
                                    </a>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton className="rounded-4xl" asChild>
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
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton className="rounded-4xl" asChild>
                                    <a href='#'>
                                        <Settings />
                                        <span>Settings</span>
                                    </a>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>



            </SidebarContent>
        </Sidebar>
    )
}
