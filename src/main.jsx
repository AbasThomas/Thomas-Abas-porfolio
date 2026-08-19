import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import WatchupInit from './watchup.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WatchupInit>
       <App />
    </WatchupInit>
  
  </StrictMode>,
)
