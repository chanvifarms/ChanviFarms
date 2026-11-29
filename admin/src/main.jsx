import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import {BrowserRouter} from "react-router-dom"
import { setupAdminAxios } from './auth'

setupAdminAxios()

// Arrived via /admin/?redirect=/tiffins (store page bounced a refreshed admin
// sub-page here): restore the real URL before the router reads it.
const redirect = new URLSearchParams(window.location.search).get('redirect')
if (redirect && redirect.startsWith('/') && !redirect.startsWith('//')) {
  window.history.replaceState(null, '', import.meta.env.BASE_URL.replace(/\/$/, '') + redirect)
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
    <App />
  </BrowserRouter>
)
