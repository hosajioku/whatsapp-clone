import { useState, useCallback, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useChat } from '../context/ChatContext'
import Sidebar from '../components/Sidebar/Sidebar'
import ChatWindow from '../components/Chat/ChatWindow'
import SettingsPanel from '../components/Settings/SettingsPanel'
import LoginScreen from '../components/Auth/LoginScreen'

export default function MainLayout() {
  const { isAuthenticated } = useAuth()
  const { activeConversationId, darkMode } = useChat()
  const [showSettings, setShowSettings] = useState(false)

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  if (!isAuthenticated) {
    return <LoginScreen />
  }

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-white dark:bg-whatsapp-dark-bg">
      {/* Sidebar */}
      <div className={`${activeConversationId ? 'hidden md:flex' : 'flex'} h-full`}>
        <Sidebar onSettingsOpen={() => setShowSettings(true)} />
      </div>

      {/* Chat Window */}
      <div className={`${activeConversationId ? 'flex' : 'hidden md:flex'} flex-1 h-full`}>
        <ChatWindow />
      </div>

      {/* Settings Panel */}
      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </div>
  )
}
