import { NextResponse } from 'next/server'
import { getAllNeedRequests } from '@/lib/queries'

export async function GET() {
  try {
    const needs = await getAllNeedRequests()
    return NextResponse.json({ needs })
  } catch (err) {
    console.error('GET /api/admin/needs error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
