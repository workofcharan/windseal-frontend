'use client'

import Link from 'next/link'

import { LayoutDashboardIcon, LogOutIcon, SettingsIcon } from 'lucide-react'

import { useWindsealSession } from '@/components/WindsealSessionProvider'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const ProfileDropdown = () => {
  const { session, signOut } = useWindsealSession()
  const fullName = session?.full_name || 'Windseal User'
  const email = session?.email || 'user@windseal.local'

  const initials = fullName
    .split(/\s+/)
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const primaryRole = session?.roles?.find(r => r.startsWith('Windseal')) || session?.roles?.[0] || 'User'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant='ghost' size='icon' className='relative rounded-full hover:bg-transparent' />}
      >
        <Avatar>
          <AvatarFallback>{initials || 'WS'}</AvatarFallback>
        </Avatar>
        <span className='ring-card bg-success-solid absolute right-0 bottom-0 block size-2 rounded-full ring-2' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-64'>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='flex items-center gap-3 px-2 py-2.5 font-normal'>
            <Avatar className='size-10'>
              <AvatarFallback>{initials || 'WS'}</AvatarFallback>
            </Avatar>
            <div className='flex min-w-0 flex-1 flex-col items-start gap-0.5'>
              <span className='text-foreground truncate text-sm font-semibold'>{fullName}</span>
              <span className='text-muted-foreground truncate text-xs'>{email}</span>
              <Badge variant='secondary' className='mt-0.5 text-[10px]'>
                {primaryRole}
              </Badge>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href='/dashboard' />}>
            <LayoutDashboardIcon />
            <span>Dashboard</span>
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href='/settings' />}>
            <SettingsIcon />
            <span>Settings</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => void signOut()}>
          <LogOutIcon />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ProfileDropdown
