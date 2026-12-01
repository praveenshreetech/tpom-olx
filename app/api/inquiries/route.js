import { NextResponse } from 'next/server'
import { createInquiry } from '@/lib/queries'
import { sendFast2SmsWhatsApp, getAdminWhatsAppNumber } from '@/lib/fast2sms'

export async function POST(request) {
  try {
    const body = await request.json()
    console.log("Incoming Inquiry Data:", body)
    const { product_id, product_name, product_price, buyer_name, buyer_phone, buyer_email, message, contact_method } = body

    if (!product_id || !product_name || !product_price || !buyer_name || !message) {
      return NextResponse.json({ error: 'product_id, product_name, product_price, buyer_name and message are required' }, { status: 400 })
    }

    // Save to database
    const id = await createInquiry({
      product_id, product_name, product_price, buyer_name, buyer_phone, buyer_email, message,
      contact_method: contact_method || 'form'
    })

    // ── Send Automated Fast2SMS Meta WhatsApp Alert ────────────────────────
    try {
      await sendFast2SmsWhatsApp({
        alertType: 'Buyer Enquiry',
        name: buyer_name,
        phone: buyer_phone || 'N/A',
        title: product_name,
        price: product_price ? `₹${product_price}` : 'N/A',
        location: 'Inquiry',
        message: message
      })
    } catch (waErr) {
      console.error('Fast2SMS WhatsApp API trigger error:', waErr)
    }

    // Build WhatsApp message with all buyer details
    const adminWhatsApp = getAdminWhatsAppNumber()
    const waText = `
🛒 *New Buyer Inquiry*

    *Product name:* ${product_name}
    *Product Price:* ${product_price}
    *Buyer Name:* ${buyer_name}
    *Phone:* ${buyer_phone || 'Not provided'}
    *Email:* ${buyer_email || 'Not provided'}
    *Message:* ${message} 

    _Inquiry ID: #${id}_
        `.trim()

    const waLink = adminWhatsApp
      ? `https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(waText)}`
      : null

    return NextResponse.json({ success: true, id, waLink }, { status: 201 })
  } catch (err) {
    console.error('Inquiry error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }

}