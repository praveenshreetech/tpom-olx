import { NextResponse } from 'next/server'
import { updateNeedRequestStatus, deleteNeedRequest } from '@/lib/queries'

export async function PATCH(request, { params }) {
  try {
    const { status, admin_notes } = await request.json()
    if (!['new', 'contacted', 'closed'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }
    const { id } = await params
    await updateNeedRequestStatus(id, status, admin_notes)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('PATCH /api/admin/needs/[id] error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params
    await deleteNeedRequest(id)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/admin/needs/[id] error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
