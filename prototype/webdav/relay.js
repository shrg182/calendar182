const form = document.querySelector('#connection')
const button = document.querySelector('#test')
const result = document.querySelector('#result')
const password = document.querySelector('#password')
form.addEventListener('submit', async event => {
  event.preventDefault()
  if (button.disabled) return
  button.disabled = true
  result.textContent = 'Checking read-only access…'
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000)
  let body = JSON.stringify({username: document.querySelector('#username').value, appPassword: password.value})
  password.value = ''
  try {
    const response = await fetch('/check', {method: 'POST', headers: {'Content-Type': 'application/json'},
      body, signal: controller.signal, cache: 'no-store', redirect: 'error'})
    body = ''
    const data = await response.json()
    result.textContent = data.ok === true
      ? 'Read-only connection verified. Uploads and Calendar synchronization have not been tested.'
      : ({authorization_failed: 'Nutstore rejected the credentials. Check your account and app password.',
          access_denied: 'Nutstore denied access.', wait_before_retry: 'Wait a few seconds before retrying.',
          check_busy: 'Another check is in progress.', provider_rate_limit: 'Nutstore rate limit reached. Try later.',
        }[data.code] || 'Connection could not be verified. Check your network and try again.')
  } catch {
    result.textContent = 'Connection could not be verified. Check the local service and network, then try again.'
  } finally {
    body = ''
    clearTimeout(timer)
    button.disabled = false
  }
})
