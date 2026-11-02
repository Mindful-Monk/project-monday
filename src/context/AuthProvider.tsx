'use client'

import { SessionProvider } from "next-auth/react"
import { JobProvider } from "./JobProvider"
import { ProjectNavigationProvider } from './ProjectNavigationContext'

export default function AuthProvider({
  children
}: {children: React.ReactNode}) {
  return (
    <SessionProvider>
      <JobProvider><ProjectNavigationProvider>{children}</ProjectNavigationProvider></JobProvider>
    </SessionProvider>
  )
}
