import { NextResponse } from 'next/server'
import { createSubmission } from '@/lib/queries'
import { uploadImages } from '@/lib/uploadImages'   // ← use Cloudinary uploader
import { sendFast2SmsWhatsApp, getAdminWhatsAppNumber } from '@/lib/fast2sms'

export async function POST(request) {
  try {
    const formData = await request.formData()

    const fields = {
      seller_name: formData.get('seller_name') || '',
      seller_phone: formData.get('seller_phone') || '',
      seller_whatsapp: formData.get('seller_whatsapp') || null,
      seller_email: formData.get('seller_email') || null,
      product_title: formData.get('product_title') || '',
      description: formData.get('description') || null,
      price: formData.get('price') || null,
      location: formData.get('location') || null,
      category_id: formData.get('category_id') || null,
      contact_method: formData.get('contact_method') || 'form',
      model: formData.get('model') || null,
      ownership: formData.get('ownership') || null,
      year: formData.get('year') || null,
      kilometers: formData.get('kilometers') || null,
      property_type: formData.get('property_type') || null,
      expected_price: formData.get('expected_price') || null,
    }

    console.log("FORM DATA RECEIVED:", fields)

    if (
      !fields.seller_name ||
      !fields.seller_phone ||
      !fields.product_title ||
      !fields.category_id ||
      !fields.price ||
      !fields.location
    ) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 })
    }

    // ── IMAGE UPLOAD via Cloudinary (works on Vercel) ──────────────────────
    const imageFiles = formData.getAll('images').filter(f => f && f.size > 0)
    let uploadedUrls = []

    if (imageFiles.length > 0) {
      // uploadImages returns array of secure Cloudinary URLs
      uploadedUrls = await uploadImages(
        imageFiles.slice(0, 5),
        'submissions'          // Cloudinary folder name
      )
    }
    // ───────────────────────────────────────────────────────────────────────

    const id = await createSubmission({
      ...fields,
      image_urls: uploadedUrls.length > 0 ? uploadedUrls.join(',') : null,
    })

    // ── Send Automated Fast2SMS Meta WhatsApp Alert ────────────────────────
    try {
      await sendFast2SmsWhatsApp({
        alertType: 'Seller Submission',
        name: fields.seller_name,
        phone: fields.seller_phone,
        title: fields.product_title,
        price: fields.price ? `₹${fields.price}` : 'N/A',
        location: fields.location || 'N/A',
        message: fields.description || 'New Seller Submission'
      })
    } catch (waErr) {
      console.error('Fast2SMS WhatsApp API trigger error:', waErr)
    }

    // ── Build direct WhatsApp link ─────────────────────────────────────────
    const adminWhatsApp = getAdminWhatsAppNumber()
    const waText = `
🛒 *New Seller Submission*

*Product Title:* ${fields.product_title}
*Seller Name:* ${fields.seller_name}
*Phone:* ${fields.seller_phone}
*WhatsApp:* ${fields.seller_whatsapp || fields.seller_phone}
*Price:* ₹${fields.price || 'N/A'}
*Location:* ${fields.location || 'N/A'}
*Description:* ${fields.description || 'N/A'}

_Submission ID: #${id}_
    `.trim()

    const waLink = adminWhatsApp
      ? `https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(waText)}`
      : null

    return NextResponse.json({ success: true, id, waLink }, { status: 201 })

  } catch (err) {
    console.error('Submission error:', err)
    return NextResponse.json({ error: 'Server error', detail: err.message }, { status: 500 })
  }
}