import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store/store'
import { setupCartPersistence } from './store/persistence'
import App from './App.tsx'
import './index.css'

setupCartPersistence(store);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <App />
  </Provider>,
)
