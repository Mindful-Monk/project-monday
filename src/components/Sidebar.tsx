import { SidebarProvider, SidebarTrigger } from './ui/sidebar'
import { AppSidebar } from './app-sidebar'


export default function Sidebar({ children }: { children: React.ReactNode }) {


  return (
    <SidebarProvider defaultOpen={true} >
      <AppSidebar />
      <SidebarTrigger className=" mt-5 hover:cursor-pointer" />
      {children}
    </SidebarProvider>
  )
}

