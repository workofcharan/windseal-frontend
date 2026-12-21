'use client'

import { useState } from 'react'

import { Building2Icon, SaveIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BRANCHES } from '@/data/windseal-data'

export function SettingsView() {
  const [orgName, setOrgName] = useState('Windseal Hardware Industries')
  const [currency, setCurrency] = useState('INR')
  const [timezone, setTimezone] = useState('Asia/Kolkata')
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [lowStockAlerts, setLowStockAlerts] = useState(true)
  const [overdueAlerts, setOverdueAlerts] = useState(true)
  const [weeklyDigest, setWeeklyDigest] = useState(false)

  const handleSave = (section: string) => {
    toast.success(`${section} settings saved`)
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Settings</h1>
        <p className='text-muted-foreground text-sm'>
          Configure organization defaults, branch details, and notification preferences.
        </p>
      </div>

      <Tabs defaultValue='general' className='flex flex-col gap-6'>
        <TabsList className='w-fit'>
          <TabsTrigger value='general'>General</TabsTrigger>
          <TabsTrigger value='branches'>Branches</TabsTrigger>
          <TabsTrigger value='notifications'>Notifications</TabsTrigger>
          <TabsTrigger value='profile'>Account</TabsTrigger>
        </TabsList>

        <TabsContent value='general'>
          <Card>
            <CardHeader>
              <CardTitle>Organization Settings</CardTitle>
              <CardDescription>Default regional and display preferences across all branches.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup className='max-w-xl'>
                <Field>
                  <FieldLabel htmlFor='org-name'>Organization Name</FieldLabel>
                  <Input id='org-name' value={orgName} onChange={e => setOrgName(e.target.value)} />
                </Field>
                <div className='grid gap-4 sm:grid-cols-2'>
                  <Field>
                    <FieldLabel>Default Currency</FieldLabel>
                    <Select value={currency} onValueChange={v => v && setCurrency(v)}>
                      <SelectTrigger className='w-full'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value='INR'>INR (₹)</SelectItem>
                          <SelectItem value='USD'>USD ($)</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Timezone</FieldLabel>
                    <Select value={timezone} onValueChange={v => v && setTimezone(v)}>
                      <SelectTrigger className='w-full'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value='Asia/Kolkata'>Asia/Kolkata (IST)</SelectItem>
                          <SelectItem value='UTC'>UTC</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
              </FieldGroup>
            </CardContent>
            <CardFooter className='border-t pt-6'>
              <Button onClick={() => handleSave('Organization')}>
                <SaveIcon data-icon='inline-start' />
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value='branches'>
          <div className='grid gap-4 md:grid-cols-2'>
            {BRANCHES.map(b => (
              <Card key={b.slug}>
                <CardHeader className='flex flex-row items-center gap-3 space-y-0'>
                  <div className='bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-md'>
                    <Building2Icon className='size-4' />
                  </div>
                  <div className='flex flex-col'>
                    <CardTitle>{b.label}</CardTitle>
                    <CardDescription>{b.city}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className='flex flex-col gap-2 text-sm'>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Branch Manager</span>
                    <span className='font-medium'>{b.manager}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Phone</span>
                    <span className='font-medium tabular-nums'>{b.phone}</span>
                  </div>
                  <Separator className='my-1' />
                  <p className='text-muted-foreground text-xs'>{b.address}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value='notifications'>
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose which operational alerts are enabled for your workspace.</CardDescription>
            </CardHeader>
            <CardContent className='flex max-w-xl flex-col gap-4'>
              <div className='flex items-center justify-between gap-4'>
                <div className='flex flex-col'>
                  <span className='text-sm font-medium'>Email Alerts</span>
                  <span className='text-muted-foreground text-xs'>Receive invoice and payment updates by email.</span>
                </div>
                <Switch checked={emailAlerts} onCheckedChange={setEmailAlerts} />
              </div>
              <Separator />
              <div className='flex items-center justify-between gap-4'>
                <div className='flex flex-col'>
                  <span className='text-sm font-medium'>Low Stock Alerts</span>
                  <span className='text-muted-foreground text-xs'>Notify managers when SKUs fall below reorder level.</span>
                </div>
                <Switch checked={lowStockAlerts} onCheckedChange={setLowStockAlerts} />
              </div>
              <Separator />
              <div className='flex items-center justify-between gap-4'>
                <div className='flex flex-col'>
                  <span className='text-sm font-medium'>Overdue Receivables</span>
                  <span className='text-muted-foreground text-xs'>Highlight customer balances past 30 days.</span>
                </div>
                <Switch checked={overdueAlerts} onCheckedChange={setOverdueAlerts} />
              </div>
              <Separator />
              <div className='flex items-center justify-between gap-4'>
                <div className='flex flex-col'>
                  <span className='text-sm font-medium'>Weekly Summary Digest</span>
                  <span className='text-muted-foreground text-xs'>Send Monday morning branch revenue summary.</span>
                </div>
                <Switch checked={weeklyDigest} onCheckedChange={setWeeklyDigest} />
              </div>
            </CardContent>
            <CardFooter className='border-t pt-6'>
              <Button onClick={() => handleSave('Notification')}>
                <SaveIcon data-icon='inline-start' />
                Save Preferences
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value='profile'>
          <Card>
            <CardHeader>
              <CardTitle>Account &amp; Role</CardTitle>
              <CardDescription>Current operator profile details for this demo workspace.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup className='max-w-xl'>
                <Field>
                  <FieldLabel htmlFor='acc-name'>Full Name</FieldLabel>
                  <Input id='acc-name' defaultValue='Charan Reddy' />
                </Field>
                <div className='grid gap-4 sm:grid-cols-2'>
                  <Field>
                    <FieldLabel htmlFor='acc-email'>Email</FieldLabel>
                    <Input id='acc-email' type='email' defaultValue='charan@windseal.com' />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor='acc-role'>Role</FieldLabel>
                    <Input id='acc-role' defaultValue='Sales Executive' readOnly />
                    <FieldDescription>Managed by organization admin.</FieldDescription>
                  </Field>
                </div>
              </FieldGroup>
            </CardContent>
            <CardFooter className='border-t pt-6'>
              <Button onClick={() => handleSave('Account')}>
                <SaveIcon data-icon='inline-start' />
                Update Account
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
