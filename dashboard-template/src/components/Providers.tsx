// React Imports
import type { ReactNode } from 'react'

// Third-party Imports
import { MotionConfig } from 'framer-motion'

// Component Imports
import { ThemeProvider } from './ThemeProvider'
import { WindsealSessionProvider } from './WindsealSessionProvider'
import { SidebarProvider } from './ui/sidebar'
import { TooltipProvider } from './ui/tooltip'

type Props = {
  children: ReactNode
  sidebarDefaultOpen?: boolean
}

const Providers = ({ children, sidebarDefaultOpen }: Props) => {
  return (
    <MotionConfig reducedMotion='user'>
      <ThemeProvider attribute='class' defaultTheme='light' enableSystem={true}>
        <TooltipProvider>
          <WindsealSessionProvider>
            <SidebarProvider defaultOpen={sidebarDefaultOpen}>{children}</SidebarProvider>
          </WindsealSessionProvider>
        </TooltipProvider>
      </ThemeProvider>
    </MotionConfig>
  )
}

export default Providers
