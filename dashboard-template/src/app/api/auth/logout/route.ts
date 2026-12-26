import { NextResponse } from 'next/server'

import { clearSessionCookie, forwardToFrappe } from '@/lib/erp-proxy'

export async function POST() {
  await forwardToFrappe('windseal_core.api.v1.auth.logout', {
    method: 'POST',
    body: {}
  })

  return clearSessionCookie(NextResponse.json({ ok: true }))
}
