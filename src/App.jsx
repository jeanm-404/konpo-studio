import { useEffect, useState } from 'react'
import Brain from './Brain.jsx'
import Studio from './Studio.jsx'
import Voice from './Voice.jsx'

function useHashRoute() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash.replace(/^#\/?/, '')
}

export default function App() {
  const route = useHashRoute()
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  if (route === 'studio') return <Studio theme={theme} setTheme={setTheme} />
  if (route === 'voice') return <Voice theme={theme} setTheme={setTheme} />
  const openId = route.startsWith('brain/') ? route.slice('brain/'.length) : null
  return <Brain theme={theme} setTheme={setTheme} initialOpen={openId} />
}
