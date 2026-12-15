import { createRoot } from 'react-dom/client'
import App from './App'
import { SiteCursor } from './SiteCursor'
import './styles.css'

createRoot(document.getElementById('root')!).render(<><App /><SiteCursor /></>)
