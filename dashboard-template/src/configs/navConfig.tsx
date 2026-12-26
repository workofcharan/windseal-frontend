// Third-party Imports
import type * as Icon from 'lucide-react'

import type { WindsealBranch } from '@/lib/windseal-api'

type IconName = keyof typeof Icon

export type MenuLeafSubItem = {
  label: string
  href: string
  activePath?: string
  badge?: string
  badgeClassName?: string
  target?: '_blank' | '_self' | '_parent' | '_top'
}

export type MenuGroupSubItem = {
  label: string
  childItems: MenuLeafSubItem[]
}

export type MenuSubItem = MenuLeafSubItem | MenuGroupSubItem

export type MenuItem = {
  icon: IconName
  label: string
} & (
  | {
      href: string
      badge?: string
      badgeClassName?: string
      childItems?: never
      target?: '_blank' | '_self' | '_parent' | '_top'
    }
  | {
      href?: never
      badge?: string
      badgeClassName?: string
      childItems: MenuSubItem[]
    }
)

export type NavItem = {
  groupLabel?: string
  items: MenuItem[]
}

const createBranchItem = (branch: WindsealBranch): MenuItem => ({
  icon: 'Building2Icon',
  label: branch.warehouse_name.replace(/\s+Branch$/, ''),
  childItems: [
    { label: 'Sales', href: `/branches/${branch.slug}/sales` },
    { label: 'Inventory', href: `/branches/${branch.slug}/inventory` },
    { label: 'Employees', href: `/branches/${branch.slug}/employees` },
    { label: 'Customers', href: `/branches/${branch.slug}/customers` }
  ]
})

export function buildNavItems(branches: WindsealBranch[]): NavItem[] {
  return [
    {
      items: [
        {
          icon: 'LayoutDashboardIcon',
          label: 'Dashboard',
          href: '/dashboard'
        }
      ]
    },
    {
      groupLabel: 'Branches',
      items: branches.map(createBranchItem)
    },
    {
      groupLabel: 'CRM',
      items: [
        {
          icon: 'UsersIcon',
          label: 'Customers & Leads',
          href: '/crm/customers'
        }
      ]
    },
    {
      items: [
        {
          icon: 'CreditCardIcon',
          label: 'Payments',
          href: '/payments'
        },
        {
          icon: 'BarChart3Icon',
          label: 'Reports',
          href: '/reports'
        },
        {
          icon: 'SettingsIcon',
          label: 'Settings',
          href: '/settings'
        }
      ]
    }
  ]
}

export const navItems: NavItem[] = buildNavItems([])
