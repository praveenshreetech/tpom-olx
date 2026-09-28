export async function sendFast2SmsWhatsApp({ alertType = 'Notification', name, phone, title, price, location, message }) {
  const apiKey = process.env.FAST2SMS_API_KEY
  const phoneNumberId = process.env.FAST2SMS_PHONE_NUMBER_ID
  const templateId = process.env.FAST2SMS_OWNER_TEMPLATE_ID || 'tpom_admin_alert'
  const ownerNumber = process.env.ADMIN_PHONE_NUMBER || '919487269305'

  if (!apiKey || !phoneNumberId) {
    console.warn('Fast2SMS WhatsApp API key or Phone Number ID missing in .env')
    return { success: false, reason: 'Missing API key or Phone Number ID' }
  }

  let to = ownerNumber.replace(/[^0-9]/g, '')
  if (to.length === 10) to = '91' + to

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

    const data = await res.json()
    console.log('Fast2SMS Meta WhatsApp API Response:', data)
    return data
  } catch (err) {
    console.error('Fast2SMS WhatsApp API Error:', err)
    return { success: false, error: err.message }
  }
}
