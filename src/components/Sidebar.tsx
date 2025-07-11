import { SidebarProvider, SidebarTrigger } from './ui/sidebar'
import { AppSidebar } from './app-sidebar'


export default function Sidebar({ children }: { children: React.ReactNode }) {


  return (
    <SidebarProvider defaultOpen={true} >
      <AppSidebar />
      <SidebarTrigger className="m-3 md:mt-5 absolute md:static md:opacity-50 opacity-80 z-50 hover:cursor-pointer" />
      {children}
    </SidebarProvider>
  )
}

