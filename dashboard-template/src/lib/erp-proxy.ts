import { cookies } from 'next/headers'
import type { NextResponse } from 'next/server'

const ERP_BASE_URL = (process.env.WINDSEAL_ERP_URL || 'http://127.0.0.1:8080').replace(/\/+$/, '')

export const SID_COOKIE = 'windseal_sid'

function extractSidFromSetCookie(setCookieHeader: string | null): string | null {
  if (!setCookieHeader) return null
  const match = setCookieHeader.match(/(?:^|,\s*)sid=([^;,\s]+)/)

  return match ? match[1] : null
}

function parseFrappeError(rawText: string, status: number): string {
  try {
    const parsed = JSON.parse(rawText) as {
      _server_messages?: string
      exception?: string
      exc_type?: string
      message?: string
    }

    if (parsed._server_messages) {
      const list = JSON.parse(parsed._server_messages) as string[]

      if (Array.isArray(list) && list.length > 0) {
        const first = JSON.parse(list[0]) as { message?: string }

        if (first?.message) return first.message.replace(/<[^>]+>/g, '')
      }
    }

    if (typeof parsed.message === 'string' && parsed.message) return parsed.message
    if (parsed.exception) return parsed.exception.split(':').slice(1).join(':').trim() || parsed.exception
    if (parsed.exc_type) return parsed.exc_type
  } catch {
    // ignore JSON parse errors
  }

  return rawText.slice(0, 240) || `ERPNext error (${status})`
}

export async function forwardToFrappe(
  methodPath: string,
  options: {
    method: 'GET' | 'POST'
    query?: URLSearchParams
    body?: unknown
    idempotencyKey?: string | null
    skipSessionCookie?: boolean
  }
): Promise<{ ok: boolean; status: number; data?: unknown; error?: string; sid?: string | null }> {
  const url = new URL(`/api/method/${methodPath}`, ERP_BASE_URL)

  if (options.query) {
    options.query.forEach((v, k) => url.searchParams.set(k, v))
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  }

  if (!options.skipSessionCookie) {
    const cookieStore = await cookies()
    const sid = cookieStore.get(SID_COOKIE)?.value

    if (sid) {
      headers.Cookie = `sid=${sid}`
    }
  }

  if (options.method === 'POST' && options.idempotencyKey) {
    headers['Idempotency-Key'] = options.idempotencyKey
  }

  let res: Response

  try {
    res = await fetch(url.toString(), {
      method: options.method,
      headers,
      body: options.method === 'POST' ? JSON.stringify(options.body ?? {}) : undefined,
      cache: 'no-store'
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to reach Windseal ERP backend'

    return { ok: false, status: 503, error: msg }
  }

  const text = await res.text()
  const sid = extractSidFromSetCookie(res.headers.get('set-cookie'))

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      error: parseFrappeError(text, res.status)
    }
  }

  try {
    const json = JSON.parse(text) as { message?: unknown }

    return { ok: true, status: res.status, data: json.message ?? json, sid }
  } catch {
    return { ok: true, status: res.status, data: text, sid }
  }
}

export function attachSessionCookie(res: NextResponse, sid: string | null | undefined): NextResponse {
  if (sid && sid !== 'Guest') {
    res.cookies.set(SID_COOKIE, sid, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7
    })
  }

  return res
}

export function clearSessionCookie(res: NextResponse): NextResponse {
  res.cookies.delete(SID_COOKIE)

  return res
}
