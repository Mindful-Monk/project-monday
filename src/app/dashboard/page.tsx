'use client'
import { Button } from '@/components/ui/button'
import { signOut } from 'next-auth/react'
import React from 'react'

const page = () => {

    function handleLogout() {
        signOut();
      }

  return (
    <div>This dashboard

        <Button onClick={handleLogout} >Log out</Button>
    </div>
  )
}

export default page 