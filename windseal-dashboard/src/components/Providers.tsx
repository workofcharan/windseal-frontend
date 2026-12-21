// React Imports
import type { ReactNode } from 'react'

// Third-party Imports
import { MotionConfig } from 'framer-motion'

// Component Imports
import { ThemeProvider } from './ThemeProvider'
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
          <SidebarProvider defaultOpen={sidebarDefaultOpen}>{children}</SidebarProvider>
        </TooltipProvider>
      </ThemeProvider>
    </MotionConfig>
  )
}

export default Providers
