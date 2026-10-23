"use client"
import React, { useState } from 'react';
import {
  Home,
  Menu,
  X,
  ImagePlus,
  Wand2,
  Compass,
  FolderOpen,
  ChevronUpIcon,
  Search,
  Pencil,
  Settings,
  CreditCard,
  Info,
  MessageSquare,
  Lightbulb,
  LogOut,
  Type,
  Clock,
  ArrowRight,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  Wrench,
  Palette,
  Download,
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

// ── MenuItem — defined at module level so React identity is stable across re-renders ──
const MenuItem = ({ item, collapsed, isActive, onItemClick }: {
  item: { name: string; icon: any; href: string; label?: string };
  collapsed: boolean;
  isActive: boolean;
  onItemClick: () => void;
}) => {
  return (
    <Link href={item.href} title={collapsed ? item.name : undefined}>
      <button
        onClick={onItemClick}
        className={`
          group relative w-full flex items-center gap-3 my-2 rounded-xl transition-all duration-250 ease-out overflow-hidden
          ${collapsed ? 'justify-center px-0 py-2.5' : 'px-4 py-2.5'}
          ${isActive
            ? 'bg-white/[0.03] text-white border border-white/[0.03]'
            : 'text-[#A1A1AA] hover:text-white hover:bg-white/[0.03] border border-transparent hover:border-white/[0.03]'
          }
        `}
      >
        <item.icon
          size={14}
          strokeWidth={1.75}
          className={`
            relative z-10 transition-colors duration-200
            ${isActive
              ? 'text-white'
              : 'text-white/40 group-hover:text-white/70'
            }
          `}
        />

        {/* Labels — hidden when collapsed */}
        {!collapsed && (
          <div className='relative z-10 flex justify-between w-full items-center'>
            <span className={`text-[0.8rem] tracking-wide transition-colors ${isActive ? 'font-bold text-white' : 'font-medium'}`}>
              {item.name}
            </span>
            {item.label && (
              <span className="ml-1 relative flex items-center justify-center shrink-0">
                <span className="absolute inline-flex h-full w-full rounded-md bg-[#FF8FBE]/10 animate-pulse" />
                <span className="relative z-10 px-1.5 py-0.5 rounded-md border border-[#FF8FBE]/30 bg-[#FF8FBE]/10 text-[8px] font-black uppercase text-[#FF8FBE] tracking-widest shadow-[0_0_8px_rgba(255,143,190,0.15)] leading-none select-none">
                  New
                </span>
              </span>
            )}
          </div>
        )}
      </button>
    </Link>
  );
};

// ── Section label — hidden when collapsed ──
const SectionLabel = ({ label, collapsed }: { label: string; collapsed: boolean }) => (
  collapsed ? null : (
    <p className="px-4 mb-2 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#A1A1AA]/50">
      {label}
    </p>
  )
);

const Sidebar = ({ children }: { children: React.ReactNode }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(true);
  const pathname = usePathname();
  const { data: session } = useSession()
  const user = session?.user

  function handleLogout() {
    signOut();
  }

  const handleItemClick = () => {
    if (window.innerWidth < 768) setMobileOpen(false);
  };

  const isMenuItemActive = (href: string) => pathname === href;

  return (
    <div className="flex h-screen w-full text-slate-200">

      {/* Mobile Toggle Button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="md:hidden fixed top-3 left-3 z-50 flex items-center justify-center w-8 h-8 bg-[#0D0D11]/90 backdrop-blur-xl border border-white/[0.08] text-white/90 hover:text-white rounded-xl shadow-md hover:bg-white/[0.05] hover:border-white/[0.15] transition-all duration-200 focus:outline-none"
        aria-label={mobileOpen ? "Close menu" : "Open menu"}
      >
        {mobileOpen ? <X size={16} /> : <Menu size={16} />}
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-40 animate-in fade-in duration-300"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
          isolate will-change-transform
          fixed left-0 top-0 h-full bg-transparent border-r border-white/[0.04] shadow-2xl
          z-50 transition-all duration-300 ease-in-out
          flex flex-col
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:relative md:z-10 flex-shrink-0
          ${collapsed ? 'w-16' : 'w-54'}
        `}
      >

        {/* Logo Section */}
        <div className={`relative flex items-center z-10 py-6 ${collapsed ? 'justify-center px-2' : 'px-5'}`}>
          {!collapsed ? (
            <div className="flex items-center gap-2.5">
              <Link href="/" className="flex items-center group transition-transform duration-200 hover:scale-105" aria-label="NeamX">
                <span className="font-bold text-2xl tracking-tight text-white">Neam</span>
                <Image
                  src="/logo.webp"
                  alt="X"
                  width={32}
                  height={32}
                  className="object-contain group-hover:rotate-12 transition-transform duration-300"
                />
              </Link>
              <div className="flex items-center translate-y-[1px]">
                <SubscriptionBadge />
              </div>
            </div>
          ) : (
            <Link href="/" aria-label="NeamX">
              <Image
                src="/logo.webp"
                alt="NeamX"
                width={28}
                height={28}
                className="object-contain hover:rotate-12 transition-transform duration-300"
              />
            </Link>
          )}
        </div>

        {/* Navigation */}
        <nav className="relative z-10 flex-1 px-2 overflow-y-auto scrollbar-none space-y-5">

          <div>
            <div className="space-y-0.5">
              {[
                { name: 'Create', icon: ImagePlus, href: '/thumbnail' },
                // { name: 'Image', icon: ImagePlus, href: '/image' },
                // { name: 'Styles', icon: Palette, href: '/styles' },
                { name: 'My Thumbnails', icon: FolderOpen, href: '/library' },
                { name: 'Community', icon: Compass, href: '/explore' },
              ].map((item) => (
                <MenuItem key={item.name} item={item} collapsed={collapsed} isActive={isMenuItemActive(item.href)} onItemClick={handleItemClick} />
              ))}
              <div>

                {/* Tools — collapsible group */}
                {!collapsed ? (
                  <>
                    <button
                      onClick={() => setToolsOpen(!toolsOpen)}
                      className="group relative w-full flex items-center gap-3 rounded-xl transition-all duration-200 ease-out text-[#A1A1AA] hover:text-white hover:bg-white/[0.03] border border-transparent hover:border-white/[0.03] px-4 py-2.5"
                    >
                      <Wrench size={14} strokeWidth={1.75} className="shrink-0 text-white/40 group-hover:text-white/70 transition-colors duration-200" />
                      <div className="flex justify-between w-full items-center">
                        <span className="text-[0.8rem] font-medium tracking-wide">Free Tools</span>
                        <ChevronDown size={14} className={`text-[#A1A1AA]/50 transition-transform duration-200 ${toolsOpen ? 'rotate-180' : ''}`} />
                      </div>
                    </button>
                    {toolsOpen && (
                      <div className="ml-4 pl-0 space-y-0.5">
                        {[
                          { name: 'Keywords', icon: Search, href: '/keywords' },
                          { name: 'Video Title', icon: Type, href: '/title' },
                          { name: 'Thumbnail DL', icon: Download, label: '', href: '/thumbnail-downloader' },
                        ].map((item) => (
                          <MenuItem key={item.name} item={item} collapsed={collapsed} isActive={isMenuItemActive(item.href)} onItemClick={handleItemClick} />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  /* Collapsed: popover to the right */
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        title="Tools"
                        className="group relative w-full flex items-center justify-center gap-3 rounded-xl transition-all duration-200 ease-out text-[#A1A1AA] hover:text-white hover:bg-white/[0.03] py-2.5"
                      >
                        <Wrench size={14} strokeWidth={1.75} className="shrink-0 text-white/50 transition-colors duration-200" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      side="right"
                      align="start"
                      sideOffset={8}
                      className="min-w-[160px] p-1.5 bg-[#121214]/90 backdrop-blur-xl border border-white/[0.08] shadow-2xl rounded-2xl"
                    >
                      <DropdownMenuLabel className="px-2.5 py-1.5 text-[10px] font-semibold text-[#A1A1AA]/50 uppercase tracking-wider">Tools</DropdownMenuLabel>
                      {[
                        { name: 'Keywords', icon: Search, href: '/keywords' },
                        { name: 'Video Title', icon: Type, href: '/title' },
                        { name: 'Thumbnail DL', icon: Download, label: "", href: '/thumbnail-downloader' },
                      ].map((item) => (
                        <Link key={item.name} href={item.href}>
                          <DropdownMenuItem className="cursor-pointer flex items-center justify-between px-2.5 py-2 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-white/[0.06] focus:bg-white/[0.06] transition-colors text-[13px]">
                            <div className="flex items-center gap-2.5">
                              <item.icon size={14} strokeWidth={1.75} className="text-white/40" />
                              <span className="font-medium">{item.name}</span>
                            </div>
                            {item.label && (
                              <span className="relative flex items-center justify-center shrink-0">
                                <span className="absolute inline-flex h-full w-full rounded-md bg-[#FF8FBE]/10 animate-pulse" />
                                <span className="relative z-10 px-1 py-0.5 rounded-md border border-[#FF8FBE]/30 bg-[#FF8FBE]/10 text-[7px] font-black uppercase text-[#FF8FBE] tracking-wider leading-none select-none scale-90">
                                  {item.label}
                                </span>
                              </span>
                            )}
                          </DropdownMenuItem>
                        </Link>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>
          </div>

          <div>
          </div>







          <div className="pt-2 border-t border-white/[0.06] space-y-0.5">
            <MenuItem item={{ name: 'Feature requests', icon: Lightbulb, href: '/feature-requests' }} collapsed={collapsed} isActive={isMenuItemActive('/feature-requests')} onItemClick={handleItemClick} />
            <MenuItem item={{ name: 'Feedback', icon: MessageSquare, href: '/settings/feedback' }} collapsed={collapsed} isActive={isMenuItemActive('/settings/feedback')} onItemClick={handleItemClick} />
            <MenuItem item={{ name: 'Changelog', icon: Clock, href: '/changelog' }} collapsed={collapsed} isActive={isMenuItemActive('/changelog')} onItemClick={handleItemClick} />
          </div>

        </nav>

        {/* Upgrade Plan Box - shown to all users except Pro, and hidden when collapsed */}
        {!collapsed && (user?.subscriptionPlan || 'Free') !== 'Pro' && (user?.subscriptionPlan || 'Free') !== 'Plus' && (
          <Link href="/pricing" className="block mx-3 mb-4 group/card">
            <div className="relative p-4 rounded-2xl bg-gradient-to-b from-white/[0.03] to-white/[0.01] border border-white/[0.06] group-hover/card:border-[#FF2D87]/30 transition-all duration-300 overflow-hidden">
              {/* Subtle glowing background orbs */}
              <div className="absolute -right-8 -top-8 w-20 h-20 bg-[#FF2D87]/10 rounded-full blur-2xl group-hover/card:bg-[#FF2D87]/15 transition-all duration-300 pointer-events-none" />
              <div className="absolute -left-8 -bottom-8 w-20 h-20 bg-[#8B5CF6]/10 rounded-full blur-2xl group-hover/card:bg-[#8B5CF6]/15 transition-all duration-300 pointer-events-none" />

              <div className="relative z-10">
                <div className="flex items-center gap-1.5 mb-1.5">
                  {/* <Sparkles className="w-3.5 h-3.5 text-[#FF2D87]" /> */}
                  <span className="text-[11px] font-bold tracking-wider text-white/90 uppercase">Upgrade Plan</span>
                </div>
                <p className="text-[10px] text-white/45 leading-normal mb-3 font-medium">
                  Get higher generations, reference images and more
                </p>
                <button className="w-full flex items-center justify-center gap-1 py-1.5 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 text-[10px] font-bold transition-all duration-200 shadow-[0_4px_12px_rgba(255,255,255,0.05)] cursor-pointer">
                  Upgrade Now
                  <ArrowRight className="w-3 h-3 group-hover/card:translate-x-0.5 transition-transform duration-200" />
                </button>
              </div>
            </div>
          </Link>
        )}

        {/* Collapse Toggle — desktop only */}
        <div className="hidden md:flex relative z-10 px-2 pb-2">
          <button
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`
              w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#A1A1AA] hover:text-white hover:bg-white/[0.04]
              border border-transparent hover:border-white/[0.06] transition-all duration-200 text-xs font-medium
              ${collapsed ? 'justify-center' : ''}
            `}
          >
            {collapsed
              ? <PanelLeftOpen size={16} strokeWidth={1.75} />
              : <>
                <PanelLeftClose size={16} strokeWidth={1.75} />
                <span>Collapse</span>
              </>
            }
          </button>
        </div>

        {/* User Footer */}
        <div className="relative z-10 px-2 pb-3 pt-2 border-t border-white/[0.06]">
          <DropdownMenu>
            <DropdownMenuTrigger className="w-full outline-none group">
              <div className={`flex items-center gap-3 px-2 py-2 rounded-xl border border-transparent hover:border-white/[0.03] transition-all duration-200 hover:bg-white/[0.03] ${collapsed ? 'justify-center' : ''}`}>

                {/* Avatar */}
                <div className="relative shrink-0">
                  <div className="w-7 h-7 rounded-full overflow-hidden bg-[#1a1a1a] ring-1 ring-white/10 group-hover:ring-white/20 transition-all">
                    <Image
                      className="w-full h-full object-cover"
                      src={user?.image || "/logo.png"}
                      width={28}
                      height={28}
                      alt="Profile"
                    />
                  </div>
                </div>

                {/* Name (hidden when collapsed) */}
                {!collapsed && (
                  <>
                    <div className="flex-1 text-left min-w-0">
                      <p className="text-[0.8rem] font-medium text-[#A1A1AA] truncate group-hover:text-white transition-colors">
                        {user?.name}
                      </p>
                      {user?.subscriptionPlan === 'Basic' && (
                        <Link
                          href="/pricing"
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 mt-0.5 text-[11px] text-[#FF2D87] hover:text-[#FF4D9E] transition-colors font-medium"
                        >
                          Upgrade to Pro
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                    <ChevronUpIcon size={14} className="text-[#A1A1AA]/40 group-hover:text-white/60 transition-colors" />
                  </>
                )}
              </div>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              side="top"
              className="w-56 p-1.5 bg-[#121214]/95 backdrop-blur-xl border border-white/[0.08] shadow-2xl rounded-2xl mb-1"
            >
              <DropdownMenuLabel className="px-2.5 py-1.5 text-[10px] font-semibold text-[#A1A1AA]/50 uppercase tracking-wider">
                Account
              </DropdownMenuLabel>

              <Link href="/settings">
                <DropdownMenuItem className="cursor-pointer flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-white/[0.06] focus:bg-white/[0.06] transition-colors">
                  <Settings size={14} strokeWidth={1.75} className="text-white/40" />
                  <span className="text-[13px] font-medium">Settings</span>
                </DropdownMenuItem>
              </Link>

              <Link href="/pricing">
                <DropdownMenuItem className="cursor-pointer flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-white/[0.06] focus:bg-white/[0.06] transition-colors">
                  <CreditCard size={14} strokeWidth={1.75} className="text-white/40" />
                  <span className="text-[13px] font-medium">Buy Credits</span>
                </DropdownMenuItem>
              </Link>

              <DropdownMenuSeparator className="bg-white/[0.06] my-1" />

              <Link href="/about">
                <DropdownMenuItem className="cursor-pointer flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-white/[0.06] focus:bg-white/[0.06] transition-colors">
                  <Info size={14} strokeWidth={1.75} className="text-white/40" />
                  <span className="text-[13px] font-medium">About</span>
                </DropdownMenuItem>
              </Link>

              <Link href="/contact">
                <DropdownMenuItem className="cursor-pointer flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-white/[0.06] focus:bg-white/[0.06] transition-colors">
                  <MessageSquare size={14} strokeWidth={1.75} className="text-white/40" />
                  <span className="text-[13px] font-medium">Support</span>
                </DropdownMenuItem>
              </Link>

              <DropdownMenuSeparator className="bg-white/[0.06] my-1" />

              <DropdownMenuItem
                onClick={handleLogout}
                className="cursor-pointer flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-red-400/80 hover:text-red-300 hover:bg-red-500/[0.06] focus:bg-red-500/[0.06] transition-colors"
              >
                <LogOut size={14} strokeWidth={1.75} />
                <span className="text-[13px] font-medium">Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto relative scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {children}
      </main>
    </div>
  );
};

export default Sidebar;