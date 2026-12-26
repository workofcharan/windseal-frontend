import { NextResponse } from 'next/server'

import { forwardToFrappe } from '@/lib/erp-proxy'

export async function GET() {
  const result = await forwardToFrappe('windseal_core.api.v1.auth.me', {
    method: 'GET'
  })

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status === 403 || result.status === 401 ? 401 : result.status })
  }

  return NextResponse.json({ data: result.data })
}
