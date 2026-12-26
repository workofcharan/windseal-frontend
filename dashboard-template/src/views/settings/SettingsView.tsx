'use client'

import { useEffect, useState } from 'react'

import { BellRingIcon, Building2Icon, SaveIcon, ShieldCheckIcon } from 'lucide-react'
import { toast } from 'sonner'

import { useWindsealSession } from '@/components/WindsealSessionProvider'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { type WindsealSettings, windsealApi } from '@/lib/windseal-api'

export function SettingsView() {
  const { session, refreshSession } = useWindsealSession()
  const [settings, setSettings] = useState<WindsealSettings | null>(null)
  const [orgName, setOrgName] = useState('Windseal Hardware Industries')
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR')
  const [timezone, setTimezone] = useState<'Asia/Kolkata' | 'UTC'>('Asia/Kolkata')
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [lowStockAlerts, setLowStockAlerts] = useState(true)
  const [overdueAlerts, setOverdueAlerts] = useState(true)
  const [weeklyDigest, setWeeklyDigest] = useState(false)
  const [lowStockThreshold, setLowStockThreshold] = useState('10')
  const [recipients, setRecipients] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    void (async () => {
      try {
        const s = await windsealApi.getSettings()

        setSettings(s)
        setOrgName(s.organization.name)
        setCurrency(s.organization.currency)
        setTimezone(s.organization.timezone)
        setEmailAlerts(s.notifications.email_alerts_enabled)
        setLowStockAlerts(s.notifications.low_stock_alerts_enabled)
        setOverdueAlerts(s.notifications.overdue_alerts_enabled)
        setWeeklyDigest(s.notifications.weekly_digest_enabled)
        setLowStockThreshold(String(s.notifications.low_stock_threshold ?? 10))
        setRecipients(s.notifications.alert_recipient_emails ?? '')
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to load settings')
      }
    })()
  }, [])

  const saveSettings = async (payload: Record<string, unknown>, label: string) => {
    setSaving(true)

    try {
      const updated = await windsealApi.updateSettings(payload)

      setSettings(updated)
      await refreshSession()
      toast.success(`${label} saved`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const toggleOwnership = async (entityType: string, nextOwner: 'Tally' | 'ERPNext') => {
    await saveSettings({ ownership_updates: { [entityType]: nextOwner } }, `${entityType} ownership`)
  }

  const runAutomation = async (kind: 'low_stock' | 'overdue' | 'weekly_digest') => {
    try {
      const res = await windsealApi.triggerAutomation(kind)

      toast.success(res.dispatched ? `Dispatched ${kind} automation to n8n` : `No matching records or ${kind} disabled`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : `Failed to trigger ${kind}`)
    }
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Settings</h1>
        <p className='text-muted-foreground text-sm'>
          Configure organization defaults, branch details, n8n alert policies, and Tally write-ownership.
        </p>
      </div>

      <Tabs defaultValue='general' className='flex flex-col gap-6'>
        <TabsList className='w-fit'>
          <TabsTrigger value='general'>General</TabsTrigger>
          <TabsTrigger value='branches'>Branches</TabsTrigger>
          <TabsTrigger value='notifications'>Notifications</TabsTrigger>
          <TabsTrigger value='ownership'>Sync & Ownership</TabsTrigger>
        </TabsList>

        <TabsContent value='general'>
          <Card>
            <CardHeader>
              <CardTitle>Organization Settings</CardTitle>
              <CardDescription>Stored in Windseal Sync Settings inside ERPNext.</CardDescription>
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
                    <Select value={currency} onValueChange={v => v && setCurrency(v as 'INR' | 'USD')}>
                      <SelectTrigger className='w-full'><SelectValue /></SelectTrigger>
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
                    <Select value={timezone} onValueChange={v => v && setTimezone(v as 'Asia/Kolkata' | 'UTC')}>
                      <SelectTrigger className='w-full'><SelectValue /></SelectTrigger>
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
              <Button
                disabled={!session?.is_admin || saving}
                onClick={() =>
                  void saveSettings(
                    { org_display_name: orgName, default_currency: currency, timezone },
                    'Organization settings'
                  )
                }
              >
                <SaveIcon data-icon='inline-start' />
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value='branches'>
          <div className='grid gap-4 md:grid-cols-2'>
            {(settings?.branches ?? []).map(b => (
              <Card key={b.name}>
                <CardHeader className='flex flex-row items-center gap-3 space-y-0'>
                  <div className='bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-md'>
                    <Building2Icon className='size-4' />
                  </div>
                  <div className='flex flex-col'>
                    <CardTitle>{b.warehouse_name}</CardTitle>
                    <CardDescription>{b.city} · {b.role}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className='flex flex-col gap-2 text-sm'>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Manager</span>
                    <span className='font-medium'>{b.manager || '—'}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Phone</span>
                    <span className='font-medium'>{b.phone || '—'}</span>
                  </div>
                  <div className='flex justify-between gap-4'>
                    <span className='text-muted-foreground shrink-0'>Address</span>
                    <span className='text-right'>{b.address || '—'}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value='notifications'>
          <Card>
            <CardHeader>
              <CardTitle>Automation & Alert Policy</CardTitle>
              <CardDescription>Internal alerts dispatched through n8n (overdue reminders go to internal staff only).</CardDescription>
            </CardHeader>
            <CardContent className='max-w-xl space-y-4'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium'>Email Alerts (SMTP)</p>
                  <p className='text-muted-foreground text-xs'>Include internal email recipients on n8n alerts.</p>
                </div>
                <Switch checked={emailAlerts} onCheckedChange={setEmailAlerts} />
              </div>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium'>Daily Low-Stock Alerts</p>
                  <p className='text-muted-foreground text-xs'>Cron 08:00 IST when branch bin qty falls below threshold.</p>
                </div>
                <Switch checked={lowStockAlerts} onCheckedChange={setLowStockAlerts} />
              </div>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium'>Internal Overdue Invoice Reminders</p>
                  <p className='text-muted-foreground text-xs'>Cron 08:30 IST to internal Accounts & Sales staff only.</p>
                </div>
                <Switch checked={overdueAlerts} onCheckedChange={setOverdueAlerts} />
              </div>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium'>Weekly Executive Digest</p>
                  <p className='text-muted-foreground text-xs'>Monday 09:00 IST branch revenue & receivables summary.</p>
                </div>
                <Switch checked={weeklyDigest} onCheckedChange={setWeeklyDigest} />
              </div>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor='low-stock-threshold'>Low-Stock Threshold</FieldLabel>
                  <Input
                    id='low-stock-threshold'
                    type='number'
                    min={1}
                    value={lowStockThreshold}
                    onChange={e => setLowStockThreshold(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor='alert-recipients'>Internal Alert Recipient Emails</FieldLabel>
                  <Input
                    id='alert-recipients'
                    value={recipients}
                    onChange={e => setRecipients(e.target.value)}
                    placeholder='accounts@windseal.local, sales@windseal.local'
                  />
                  <FieldDescription>Comma-separated internal staff emails for n8n alerts.</FieldDescription>
                </Field>
              </FieldGroup>
            </CardContent>
            <CardFooter className='flex flex-wrap gap-2 border-t pt-6'>
              <Button
                disabled={!session?.is_admin || saving}
                onClick={() =>
                  void saveSettings(
                    {
                      email_alerts_enabled: emailAlerts ? 1 : 0,
                      low_stock_alerts_enabled: lowStockAlerts ? 1 : 0,
                      overdue_alerts_enabled: overdueAlerts ? 1 : 0,
                      weekly_digest_enabled: weeklyDigest ? 1 : 0,
                      low_stock_threshold: Number(lowStockThreshold) || 10,
                      alert_recipient_emails: recipients
                    },
                    'Notification policy'
                  )
                }
              >
                <SaveIcon data-icon='inline-start' />
                Save Policy
              </Button>
              <Button variant='outline' disabled={!session?.is_admin} onClick={() => void runAutomation('low_stock')}>
                <BellRingIcon data-icon='inline-start' />
                Test Low-Stock Alert
              </Button>
              <Button variant='outline' disabled={!session?.is_admin} onClick={() => void runAutomation('overdue')}>
                <BellRingIcon data-icon='inline-start' />
                Test Overdue Alert
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value='ownership'>
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <ShieldCheckIcon className='size-5' />
                <span>Entity Ownership ({settings?.sync.sync_phase || 'Mirror'} Phase)</span>
              </CardTitle>
              <CardDescription>
                Entities owned by Tally reject ERPNext writes to prevent split-brain. Admins can flip ownership to ERPNext for local CRUD testing or cutover.
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-3'>
              {Object.entries(settings?.ownership_rules ?? {}).map(([entityType, owner]) => (
                <div key={entityType} className='flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3'>
                  <div className='flex items-center gap-3'>
                    <span className='font-medium'>{entityType}</span>
                    <StatusBadge value={owner} />
                  </div>
                  <div className='flex items-center gap-2'>
                    <Button
                      size='sm'
                      variant={owner === 'Tally' ? 'default' : 'outline'}
                      disabled={!session?.is_admin || saving || owner === 'Tally'}
                      onClick={() => void toggleOwnership(entityType, 'Tally')}
                    >
                      Tally Owned
                    </Button>
                    <Button
                      size='sm'
                      variant={owner === 'ERPNext' ? 'default' : 'outline'}
                      disabled={!session?.is_admin || saving || owner === 'ERPNext'}
                      onClick={() => void toggleOwnership(entityType, 'ERPNext')}
                    >
                      ERPNext Writable
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
