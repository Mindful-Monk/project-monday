"use client"
import React, { useState } from 'react';
import {
  Home,
  Menu,
  X,
  CircleFadingPlus,
  WandSparkles,
  Compass,
  Folder,
  ChevronUpIcon,
  SearchCode,
  Repeat2,
  Pencil,
  Settings,
  CreditCard,
  Info,
  MessageCircle,
  LogOut,
  Sparkles,
  Sparkle,
  Type,
  History,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import SubscriptionBadge from '@/app/customElements/SubscriptionBadge';

const Sidebar = ({ children }: { children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession()
  const user = session?.user

  function handleLogout() {
    signOut();
  }

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleItemClick = () => {
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  const isMenuItemActive = (href: string) => pathname === href;

  const MenuItem = ({ item }: { item: any }) => {
    const isActive = isMenuItemActive(item.href);
    return (
      <Link href={item.href}>
        <button
          onClick={handleItemClick}
          className={`
            group relative w-full flex items-center gap-3 my-1 px-4 py-3 text-left rounded-xl transition-all duration-300 ease-out overflow-hidden
            ${isActive
              ? 'bg-white/[0.03] text-white'
              : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.03]'
            }
          `}
        >
          <item.icon
            size={20}
            className={`
              relative z-10 transition-all duration-300
              ${isActive
                ? 'text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]'
                : 'text-slate-500 group-hover:text-purple-300 group-hover:scale-110'
              }
            `}
          />

          <div className='relative z-10 flex justify-between w-full items-center'>
            <span className={`text-sm font-medium tracking-wide ${isActive ? 'font-semibold' : ''}`}>
              {item.name}
            </span>

            {item.label && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-purple-300 border border-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.1)]">
                {item.label}
              </span>
            )}
          </div>

          {/* Hover Glow Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </button>
      </Link>
    );
  };

  return (
    <div className="flex h-screen w-full  text-slate-200">

      {/* Mobile Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="md:hidden fixed top-3 left-3 z-50 p-2.5 bg-[#0a0a12]/80 backdrop-blur-xl border border-white/10 text-white rounded-xl shadow-lg hover:bg-white/5 transition-colors"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-40 animate-in fade-in duration-300"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
          fixed left-0 top-0 h-full w-64 
           border-r border-white/[0.08]
          z-50 transform transition-transform duration-300 cubic-bezier(0.4, 0, 0.2, 1)
          flex flex-col
          ${isOpen ? 'translate-x-0 shadow-[20px_0_50px_rgba(0,0,0,0.5)]' : '-translate-x-full'} 
          md:translate-x-0 md:relative md:z-auto flex-shrink-0
        `}
      >
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[-10%] left-[-20%] w-[300px] h-[300px] bg-purple-900/10 blur-[100px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-20%] w-[300px] h-[300px] bg-blue-900/10 blur-[100px] rounded-full" />
        </div>

        {/* Logo Section */}
        <div className="relative flex items-center z-10 px-8 py-8">
          <Link href="/" className="flex items-center group transition-transform duration-200 hover:scale-105" aria-label="NeamX">
            <span className="font-bold text-3xl tracking-tight text-white">
              Neam
            </span>
            <Image
              src="/logo.webp"
              alt="X"
              width={38}
              height={38}
              className="object-contain group-hover:rotate-12 transition-transform duration-300"
            />
          </Link>
          <SubscriptionBadge />
        </div>

        {/* Navigation */}
        <nav className="relative z-10 flex-1 px-4 overflow-y-auto scrollbar-none space-y-8">

          <div className="space-y-1">
            <MenuItem item={{ name: 'Home', icon: Home, href: '/dashboard' }} />
          </div>

          <div>
            <p className="px-4 mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Thumbnail
            </p>
            <div className="space-y-1">
              {[
                { name: 'Generate', icon: CircleFadingPlus, href: '/dashboard/thumbnail-generate' },
                { name: 'Edit', icon: Pencil, href: '/dashboard/thumbnail-edit' },
                { name: 'Enhance', icon: WandSparkles, href: '/dashboard/thumbnail-enhance' },
              ].map((item) => (
                <MenuItem key={item.name} item={item} />
              ))}
            </div>
          </div>

          <div>
            <p className="px-4 mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Tools
            </p>
            <div className="space-y-1">
              {[
                { name: 'Keywords', icon: SearchCode, href: '/dashboard/keyword-generator' },
                { name: 'Video Title', label: "New", icon: Type, href: '/dashboard/youtube-title-generator' },
                // { name: 'Recreate', icon: Repeat2, href: '/dashboard/recreate' },
              ].map((item) => (
                <MenuItem key={item.name} item={item} />
              ))}
            </div>
          </div>

          <div>
            <p className="px-4 mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Library
            </p>
            <div className="space-y-1">
              {[
                { name: 'Explore', icon: Compass, href: '/explore' },
                { name: 'My Media', icon: Folder, href: '/library' },
                { name: 'Changelog', icon: History, href: '/changelog', label: 'New' },
                { name: 'Feedback', icon: MessageCircle, href: '/settings/feedback' },
              ].map((item) => (
                <MenuItem key={item.name} item={item} />
              ))}
            </div>
          </div>

        </nav>

        {/* User Footer */}
        <div className="relative z-10 p-4 border-t border-white/[0.08] bg-[#0a0a12]/50 backdrop-blur-md">
          <DropdownMenu>
            <DropdownMenuTrigger className="w-full outline-none group">
              <div className="flex items-center gap-3 p-3 rounded-xl transition-all duration-300 hover:bg-white/5 border border-transparent hover:border-white/5 active:scale-[0.98]">

                {/* Avatar */}
                <div className="relative shrink-0">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full blur opacity-30 group-hover:opacity-60 transition duration-300"></div>
                  <div className="relative w-10 h-10 rounded-full overflow-hidden bg-slate-800 border-2 border-[#0a0a12]">
                    <Image
                      className="w-full h-full object-cover"
                      src={user?.image || "/logo.png"}
                      width={40}
                      height={40}
                      alt="Profile"
                    />
                  </div>
                </div>

                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-semibold text-white truncate group-hover:text-purple-300 transition-colors">
                    {user?.name}
                  </p>
                  {/* <div className="flex items-center gap-1.5 mt-0.5">
                    <Sparkle className="w-3 h-3 text-amber-400" />
                    <p className="text-xs text-slate-400 truncate">
                      {user?.credits || 0} Credits
                    </p>
                  </div> */}
                </div>

                <ChevronUpIcon size={16} className="text-slate-500 group-hover:text-white transition-colors" />
              </div>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              side="top"
              className="w-64 p-2 bg-[#0F0F16]/95 backdrop-blur-xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)] rounded-2xl mb-2"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-blue-500/5 pointer-events-none rounded-2xl" />

              <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                My Account
              </DropdownMenuLabel>

              <Link href="/settings">
                <DropdownMenuItem className="cursor-pointer flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 focus:bg-white/10 transition-colors">
                  <Settings className="w-4 h-4" />
                  <span className="text-sm font-medium">Settings</span>
                </DropdownMenuItem>
              </Link>

              <Link href="/pricing">
                <DropdownMenuItem className="cursor-pointer flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 focus:bg-white/10 transition-colors">
                  <CreditCard className="w-4 h-4" />
                  <div className="flex-1 flex justify-between items-center">
                    <span className="text-sm font-medium">Buy Credits</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                  </div>
                </DropdownMenuItem>
              </Link>

              <DropdownMenuSeparator className="bg-white/10 my-1" />

              <Link href="/about">
                <DropdownMenuItem className="cursor-pointer flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 focus:bg-white/10 transition-colors">
                  <Info className="w-4 h-4" />
                  <span className="text-sm font-medium">About</span>
                </DropdownMenuItem>
              </Link>

              <Link href="/contact">
                <DropdownMenuItem className="cursor-pointer flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 focus:bg-white/10 transition-colors">
                  <MessageCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Support</span>
                </DropdownMenuItem>
              </Link>

              <DropdownMenuSeparator className="bg-white/10 my-1" />

              <DropdownMenuItem
                onClick={handleLogout}
                className="cursor-pointer flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 focus:bg-red-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm font-medium">Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto bg-[#05050a] relative scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {/* Subtle noise texture or gradient for content area background */}
        <div className="absolute inset-0 pointer-events-none bg-[url('/noise.png')] opacity-[0.02]" />
        {children}
      </main>
    </div>
  );
};

export default Sidebar;