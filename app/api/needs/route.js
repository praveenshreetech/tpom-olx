import { NextResponse } from 'next/server'
import { createNeedRequest } from '@/lib/queries'
import { sendFast2SmsWhatsApp, getAdminWhatsAppNumber } from '@/lib/fast2sms'

export async function POST(request) {
  try {
    const body = await request.json()
    const banner_id = body.banner_id || null
    const banner_title = (body.banner_title || '').trim()
    const name = (body.name || '').trim()
    const phone = (body.phone || '').trim()
    const message = (body.message || '').trim()

    if (!name || !phone || !message) {
      return NextResponse.json(
        { error: 'Name, mobile number, and message are required.' },
        { status: 400 }
      )
    }

    const id = await createNeedRequest({
      banner_id,
      banner_title: banner_title || null,
      name,
      phone,
      message,
    })

    try {
      await sendFast2SmsWhatsApp({
        alertType: 'Tpom Need Request',
        name,
        phone,
        title: banner_title || 'Tpom Need Product',
        price: 'Need Inquiry',
        location: 'Tpom Needs Banner',
        message,
      })
    } catch (waErr) {
      console.error('Fast2SMS WhatsApp API trigger error:', waErr)
    }

    const adminWhatsApp = getAdminWhatsAppNumber()
    const waText = `
📌 *New Tpom Need Request*

*Need:* ${banner_title || 'General Need'}
*Name:* ${name}
*Mobile:* ${phone}
*Message:* ${message}

_Request ID: #${id}_
    `.trim()

    const waLink = adminWhatsApp
      ? `https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(waText)}`
      : null

    return NextResponse.json({ success: true, id, waLink }, { status: 201 })
  } catch (err) {
    console.error('Need request submission error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
