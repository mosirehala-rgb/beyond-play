import { createRoot } from 'react-dom/client'
import App from './App'
import { SiteCursor } from './SiteCursor'
import './ui/tokens.css'
import './styles.css'
import { IconSymbols } from './ui/Icon'

createRoot(document.getElementById('root')!).render(<><IconSymbols /><App /><SiteCursor /></>)
