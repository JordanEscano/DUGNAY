export const getPref = (key) => localStorage.getItem(key) === '1'

// These pages always stay light, even when dark mode is on
const lightPages = ['/', '/login', '/register', '/forgot-password']

export function applyPrefs() {
  const list = document.documentElement.classList
  list.toggle('dark', getPref('dugnay-dark') && !lightPages.includes(location.pathname))
  list.toggle('large-text', getPref('dugnay-large'))
  list.toggle('calm', getPref('dugnay-calm'))
}

export function setPref(key, on) {
  localStorage.setItem(key, on ? '1' : '')
  applyPrefs()
}

applyPrefs()

// "Reduce motion" setting
document.head.appendChild(document.createElement('style')).textContent = 'html.calm *, html.calm *::before { animation: none !important; transition: none !important; }'