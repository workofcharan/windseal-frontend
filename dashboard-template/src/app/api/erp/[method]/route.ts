import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server'

import { forwardToFrappe } from '@/lib/erp-proxy'

const SAFE_METHOD_RE = /^[a-z0-9_.]+$/

export async function GET(req: NextRequest, context: { params: Promise<{ method: string }> }) {
  const { method } = await context.params

  if (!SAFE_METHOD_RE.test(method)) {
    return NextResponse.json({ error: 'Invalid method path' }, { status: 400 })
  }

  const result = await forwardToFrappe(`windseal_core.api.v1.${method}`, {
    method: 'GET',
    query: req.nextUrl.searchParams
  })

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }

  return NextResponse.json({ data: result.data })
}

export async function POST(req: NextRequest, context: { params: Promise<{ method: string }> }) {
  const { method } = await context.params

  if (!SAFE_METHOD_RE.test(method)) {
    return NextResponse.json({ error: 'Invalid method path' }, { status: 400 })
  }

  const body = await req.json().catch(() => ({}))
  const idempotencyKey = req.headers.get('Idempotency-Key') || crypto.randomUUID()

  const result = await forwardToFrappe(`windseal_core.api.v1.${method}`, {
    method: 'POST',
    body,
    idempotencyKey
  })

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }

  return NextResponse.json({ data: result.data })
}
