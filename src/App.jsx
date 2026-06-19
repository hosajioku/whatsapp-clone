import { AuthProvider } from './context/AuthContext'
import { ChatProvider } from './context/ChatContext'
import MainLayout from './pages/MainLayout'

function App() {
  return (
    <AuthProvider>
      <ChatProvider>
        <MainLayout />
      </ChatProvider>
    </AuthProvider>
  )
}

export default App
