// Third-party Imports
import type * as Icon from 'lucide-react'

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

const createBranchItem = (branchNumber: number): MenuItem => {
  const slug = `branch-${branchNumber}`

  return {
    icon: 'Building2Icon',
    label: `Branch ${branchNumber}`,
    childItems: [
      { label: 'Sales', href: `/branches/${slug}/sales` },
      { label: 'Inventory', href: `/branches/${slug}/inventory` },
      { label: 'Employees', href: `/branches/${slug}/employees` },
      { label: 'Customers', href: `/branches/${slug}/customers` }
    ]
  }
}

export const navItems: NavItem[] = [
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
    items: [createBranchItem(1), createBranchItem(2), createBranchItem(3), createBranchItem(4)]
  },
  {
    groupLabel: 'CRM',
    items: [
      {
        icon: 'UsersIcon',
        label: 'Customers',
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
