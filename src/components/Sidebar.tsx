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
} from 'lucide-react';
import { CreditCard, Info, MessageCircle, LogOut } from "lucide-react";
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
import { usePathname, useRouter } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';

const Sidebar = ({ children }: { children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession()
  const user = session?.user

  const menuItems = [
    { name: 'Home', icon: Home, href: '/dashboard' },
    { name: 'Generate Thumbnail', label: "V3", icon: CircleFadingPlus, href: '/dashboard/thumbnail-generate' },
    { name: 'Edit Thumbnail', icon: Pencil, href: '/dashboard/thumbnail-edit' },
    { name: 'Enhance Thumbnail', icon: WandSparkles, href: '/dashboard/thumbnail-enhance' },
    { name: 'Keyword Generator', label: "Free", icon: SearchCode, href: '/dashboard/keyword-generator' },
    { name: 'Recreate', label: "New", icon: Repeat2, href: '/dashboard/recreate' },
  ];

  function handleLogout() {
    signOut();
  }

  const bottomItems = [
    { name: 'Explore', icon: Compass, href: '/explore' },
    { name: 'My Media', icon: Folder, href: '/library' },
    { name: 'Feedback', icon: MessageCircle, href: '/settings/feedback' },
  ];

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleItemClick = () => {
    // Close mobile menu when item is clicked
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  // Function to check if a menu item is active based on current route
  const isMenuItemActive = (href: string) => {
    return pathname === href;
  };

  const MenuItem = ({ item }: { item: any }) => {
    const isActive = isMenuItemActive(item.href);
    return (
      <Link href={item.href}>
        <button
          onClick={handleItemClick}
          className={`w-full flex items-center hover:cursor-pointer gap-2 my-1  px-4 py-3 text-left rounded-lg transition-all duration-200 group hover:bg-gray-100 dark:hover:bg-gray-800 ${isActive
            ? 'bg-gray-100 dark:bg-gray-800/50 text-blue-600 dark:text-blue-400'
            : 'text-gray-700 dark:text-gray-300'
            }`}
          aria-label={item.name}
        >
          <item.icon
            size={20}
            className={`transition-colors duration-200 ${isActive
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200'
              }`}
          />
          <div className='flex justify-between w-full'  >
            <span className="font-medium text-sm">{item.name}</span>
            {item.label && (
              <div className="relative inline-flex items-center px-2 bg-gradient-to-r from-blue-500/15 via-purple-500/15 to-indigo-500/15 dark:from-blue-400/20 dark:via-purple-400/20 dark:to-indigo-400/20 border border-blue-400/30 dark:border-blue-300/40 rounded-md backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-200">
                {/* Subtle inner highlight */}
                <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent dark:from-white/5 rounded-md"></div>
                <span className="relative text-xs font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 dark:from-blue-300 dark:via-purple-300 dark:to-indigo-300 bg-clip-text text-transparent tracking-wide">
                  {item.label}
                </span>
                {/* Subtle outer glow - only visible in dark mode */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 via-purple-400/10 to-indigo-400/10 rounded-md blur-sm opacity-0 dark:opacity-100 -z-10"></div>
              </div>
            )}
          </div>
        </button>
      </Link>
    );
  };

  return (
    <div className="flex h-screen dark:bg-black bg-white">
      {/* Mobile Menu Button */}
      <button
        onClick={toggleSidebar}
        className="md:hidden fixed top-3 left-2 z-50 p-2  dark:bg-gray-800 dark:text-white border rounded-lg shadow-lg"
        aria-label="Toggle menu"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full w-64 border-r dark:bg-black bg-white border-gray-200 dark:border-gray-800 z-40 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'
          } md:translate-x-0 md:relative md:z-auto flex-shrink-0`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="px-6 py-6 border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <Link href='/'>
                <div className='flex ml-2 my-3 items-center mt-6 gap-0'>
                  <h1 className='dark:text-white/90 text-3xl font-extrabold'>Neam</h1>
                  <Image className='' width={40} height={40} src='/logo.webp' alt=''></Image>
                </div>
              </Link>
            </div>
          </div>

          <nav className="flex-1 px-1 mx-3 overflow-y-auto">

            <div className="space-y-1 mb-5">
              {[
                { name: 'Home', icon: Home, href: '/dashboard' },
              ].map((item) => (
                <MenuItem
                  key={item.name}
                  item={item}
                />
              ))}
            </div>

            <p className="px-3 mb-2 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Thumbnail
            </p>
            <div className="space-y-1 mb-5">
              {[
                { name: 'Generate', label: "New V3", icon: CircleFadingPlus, href: '/dashboard/thumbnail-generate' },
                { name: 'Edit', icon: Pencil, href: '/dashboard/thumbnail-edit' },
                { name: 'Enhance', icon: WandSparkles, href: '/dashboard/thumbnail-enhance' },
              ].map((item) => (
                <MenuItem
                  key={item.name}
                  item={item}
                />
              ))}
            </div>

            {/* Main Navigation */}
            <p className="px-3 mb-2 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Other Tools
            </p>
            <div className="space-y-1 mb-5">
              {
                [
                  { name: 'Keywords', label: "Free", icon: SearchCode, href: '/dashboard/keyword-generator' },
                  { name: 'Recreate', icon: Repeat2, href: '/dashboard/recreate' },
                ].map((item) => (
                  <MenuItem
                    key={item.name}
                    item={item}
                  />
                ))}
            </div>

            {/* Main Navigation */}
            <p className="px-3 mb-2 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Library
            </p>
            <div className="space-y-1">
              {
                [
                  { name: 'Explore', icon: Compass, href: '/explore' },
                  { name: 'My Media', icon: Folder, href: '/library' },
                  { name: 'Feedback', icon: MessageCircle, href: '/settings/feedback' },
                ].map((item) => (
                  <MenuItem
                    key={item.name}
                    item={item}
                  />
                ))}
            </div>

            {/* Bottom Navigation */}
            {/* <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
              <div className="space-y-1">
                {bottomItems.map((item) => (
                  <MenuItem
                    key={item.name}
                    item={item}
                  />
                ))}
              </div>
            </div> */}


            {/* <div className="bg-gray-50 mt-12 my-auto dark:bg-gray-800/50 rounded-lg p-4 text-center">
              <h4 className="font-medium text-gray-800 dark:text-gray-200 mb-2">
                Create your first Artboard
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Use the power of AI to discover assets for your next project
              </p>
              <button className="w-full bg-gray-800 dark:bg-gray-700 text-white py-2 px-4 rounded-lg hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors duration-200 flex items-center justify-center gap-2">
                <Plus size={16} />
                Create Artboard
              </button>
            </div> */}


          </nav>



          <DropdownMenu>
            <DropdownMenuTrigger className="outline-none border-0 group">
              {/* Enhanced Trigger */}
              <div className="relative p-3 border-t border-gray-200 dark:border-gray-800  shadow-sm hover:shadow-md transition-all duration-300 hover:bg-gray-50 dark:hover:bg-gray-800 group-active:scale-[0.98]">
                <div className="flex items-center justify-between gap-3">
                  {/* Avatar with glow effect */}
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-sm opacity-0 group-hover:opacity-30 transition-opacity duration-300" />
                    <div className="relative w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 p-0.5">
                      <Image
                        className="w-full h-full rounded-full object-cover border-2 border-white dark:border-gray-900"
                        src={user?.image || "/logo.png"}
                        width={40}
                        height={40}
                        alt="Profile"
                      />
                    </div>
                    {/* Online indicator */}
                    {/* <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-900 animate-pulse" /> */}
                  </div>

                  {/* User info */}
                  <div className="flex-1 w-full text-left">
                    <p className="text-sm overflow-hidden pr-14  text-gray-900 dark:text-gray-100 truncate">
                      {user?.name}
                    </p>
                    {/* <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {user?.email}
                    </p> */}
                  </div>

                  {/* Chevron with rotation animation */}
                  <ChevronUpIcon
                    size={16}
                    className="text-gray-400 absolute right-0 group-hover:text-gray-600 dark:group-hover:text-gray-300 transform group-data-[state=open]:rotate-180 transition-all duration-300"
                  />
                </div>
              </div>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-72 p-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200 dark:border-gray-700 shadow-2xl rounded-2xl overflow-hidden animate-in fade-in-0 zoom-in-95">
              {/* Header Section */}
              <div className="relative">
                {/* Background gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 dark:from-blue-500/5 dark:via-purple-500/5 dark:to-pink-500/5" />

                <DropdownMenuLabel className="relative p-4 pb-3">
                  <div className="flex items-start gap-3">
                    {/* Enhanced avatar */}
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 p-0.5">
                        <Image
                          className="w-full h-full rounded-full object-cover border-2 border-white dark:border-gray-900"
                          src={user?.image || "/logo.png"}
                          width={48}
                          height={48}
                          alt="Profile"
                        />
                      </div>
                      {/* <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-900 flex items-center justify-center"> */}
                      {/* <div className="w-2 h-2 bg-white rounded-full" /> */}
                      {/* </div> */}
                    </div>

                    {/* User details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">
                        {user?.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                        {user?.email}
                      </p>
                      {/* Credits badge */}
                      <div className="inline-flex items-center gap-1 mt-1 px-2 py-1 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 rounded-full">
                        <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                        {/* <Sparkles className="text-amber-700 w-3 h-3" /> */}
                        <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                          {user?.credits || 0} credits
                        </span>
                      </div>
                    </div>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator className="bg-gradient-to-r from-transparent via-gray-200 dark:via-gray-700 to-transparent" />
              </div>

              {/* Menu Items */}
              <div className="p-2 space-y-1">

                {/* Navigation Items */}

                <Link href="/settings">
                  <DropdownMenuItem className="group flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 dark:hover:from-blue-900/20 dark:hover:to-purple-900/20 transition-all duration-200">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                      <Settings className="w-4 h-4 " />
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Manage Account</span>
                      {/* <p className="text-xs text-gray-500 dark:text-gray-400">Buy Credits</p> */}
                    </div>
                  </DropdownMenuItem>
                </Link>


                <Link href="/pricing">
                  <DropdownMenuItem className="group flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 dark:hover:from-blue-900/20 dark:hover:to-purple-900/20 transition-all duration-200">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                      <CreditCard className="w-4 h-4 " />
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Buy Credits</span>
                      {/* <p className="text-xs text-gray-500 dark:text-gray-400">Buy Credits</p> */}
                    </div>
                  </DropdownMenuItem>
                </Link>

                <Link href="/about">
                  <DropdownMenuItem className="group flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 dark:hover:from-emerald-900/20 dark:hover:to-teal-900/20 transition-all duration-200">
                    <div className="w-8 h-8 rounded-lg  flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                      <Info className="w-4 h-4 " />
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">About</span>
                  </DropdownMenuItem>
                </Link>

                <Link href="/contact">
                  <DropdownMenuItem className="group flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gradient-to-r hover:from-violet-50 hover:to-purple-50 dark:hover:from-violet-900/20 dark:hover:to-purple-900/20 transition-all duration-200">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                      <MessageCircle className="w-4 h-4 " />
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Contact</span>
                  </DropdownMenuItem>
                </Link>

                <DropdownMenuSeparator className="my-2 bg-gradient-to-r from-transparent via-gray-200 dark:via-gray-700 to-transparent" />



                {/* Logout - Warning style */}
                <DropdownMenuItem onClick={handleLogout} className="group flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 dark:hover:from-red-900/20 dark:hover:to-pink-900/20 transition-all duration-200">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                    <LogOut className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Logout</span>
                </DropdownMenuItem>

              </div>

            </DropdownMenuContent>
          </DropdownMenu>


        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
};

export default Sidebar;