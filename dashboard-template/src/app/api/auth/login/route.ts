import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server'

import { attachSessionCookie, forwardToFrappe } from '@/lib/erp-proxy'

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { usr?: string; pwd?: string }

  const result = await forwardToFrappe('windseal_core.api.v1.auth.login', {
    method: 'POST',
    body: { usr: body.usr ?? '', pwd: body.pwd ?? '' },
    skipSessionCookie: true
  })

  if (!result.ok) {
    const status = result.status === 401 || result.status >= 500 ? result.status : 400

    return NextResponse.json({ error: result.error }, { status })
  }

  const res = NextResponse.json({ data: result.data })

  return attachSessionCookie(res, result.sid)
}
