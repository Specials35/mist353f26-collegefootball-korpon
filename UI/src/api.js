const API_BASE_URL = import.meta.env.DEV
  ? 'http://localhost:8000'
  : window.location.origin

export async function apiRequest(path, params = {}, method = 'GET') {
  const url = new URL(`${API_BASE_URL}/${path}`)

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value))
    }
  })

  const response = await fetch(url, { method })
  const text = await response.text()
  let data = null

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { detail: text }
    }
  }

  if (!response.ok) {
    const message = Array.isArray(data?.detail)
      ? data.detail.map((item) => item.msg).join(', ')
      : data?.detail || data?.status_message || `Request failed (${response.status})`
    throw new Error(message)
  }

  if (data?.status_message?.startsWith('Error')) {
    throw new Error(data.status_message)
  }

  return data
}
