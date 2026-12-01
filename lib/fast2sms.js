export function formatWhatsAppNumber(rawNumber) {
  if (!rawNumber) return ''
  let digits = String(rawNumber).replace(/[^0-9]/g, '')
  if (digits.length === 10) digits = '91' + digits
  return digits
}

export function getAdminWhatsAppNumber() {
  return formatWhatsAppNumber(
    process.env.ADMIN_WHATSAPP ||
    process.env.ADMIN_PHONE_NUMBER ||
    process.env.NEXT_PUBLIC_ADMIN_WHATSAPP
  )
}

export async function sendFast2SmsWhatsApp({ alertType = 'Notification', name, phone, title, price, location, message }) {
  const apiKey = process.env.FAST2SMS_API_KEY
  const phoneNumberId = process.env.FAST2SMS_PHONE_NUMBER_ID
  const templateId = process.env.FAST2SMS_OWNER_TEMPLATE_ID || 'tpom_form_submittion'
  const to = formatWhatsAppNumber(process.env.ADMIN_PHONE_NUMBER || process.env.ADMIN_WHATSAPP)

  if (!apiKey || !phoneNumberId) {
    console.warn('Fast2SMS WhatsApp API key or Phone Number ID missing in .env')
    return { success: false, reason: 'Missing API key or Phone Number ID' }
  }

  if (!to) {
    console.warn('Admin WhatsApp/Phone number missing in .env (ADMIN_PHONE_NUMBER / ADMIN_WHATSAPP)')
    return { success: false, reason: 'Missing admin phone number' }
  }

  const url = `https://www.fast2sms.com/dev/whatsapp/v20.0/${phoneNumberId}/messages`

  let parameters = []
  if (templateId === 'payment_completed') {
    // Existing test template expects only 1 variable {{1}} for amount
    const summaryText = `${alertType}: ${title || 'New Item'} (${price || 'N/A'}) from ${name || 'User'} (${phone || 'No Phone'})`
    parameters = [{ type: 'text', text: summaryText }]
  } else {
    // Professional 5-variable template (tpom_admin_alert)
    parameters = [
      { type: 'text', text: String(alertType) },
      { type: 'text', text: String(name || 'N/A') },
      { type: 'text', text: String(phone || 'N/A') },
      { type: 'text', text: String(title || 'N/A') },
      { type: 'text', text: String(price || 'N/A') }
    ]
  }

  const payload = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: to,
    type: 'template',
    template: {
      name: templateId,
      language: {
        code: 'en'
      },
      components: [
        {
          type: 'body',
          parameters: parameters
        }
      ]
    }
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': apiKey,
        'accept': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok || data?.error || data?.return === false) {
      console.error('Fast2SMS Meta WhatsApp API Error Response:', res.status, JSON.stringify(data))
      return { success: false, status: res.status, data }
    }

    console.log('Fast2SMS Meta WhatsApp API Response:', data)
    return { success: true, data }
  } catch (err) {
    console.error('Fast2SMS WhatsApp API Error:', err)
    return { success: false, error: err.message }
  }
}
