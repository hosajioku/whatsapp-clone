import { FiMessageCircle, FiClock, FiPhone } from 'react-icons/fi'
import { useChat, useChatDispatch } from '../../context/ChatContext'

const tabs = [
  { key: 'chats', icon: FiMessageCircle, label: 'Chats' },
  { key: 'updates', icon: FiClock, label: 'Updates' },
  { key: 'calls', icon: FiPhone, label: 'Calls' },
]

export default function SidebarTabs() {
  const { activeTab, unreadTotal } = useChat()
  const dispatch = useChatDispatch()

  return (
    <div className="flex border-b border-gray-200 dark:border-whatsapp-dark-border bg-white dark:bg-whatsapp-dark-sidebar">
      {tabs.map(({ key, icon: Icon, label }) => {
        const isActive = activeTab === key
        return (
          <button
            key={key}
            onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', payload: key })}
            className={`flex-1 relative flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors duration-150 ${
              isActive
                ? 'text-whatsapp-teal'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <Icon size={18} />
            <span className="hidden sm:inline">{label}</span>
            {key === 'chats' && unreadTotal > 0 && (
              <span className="absolute -top-0.5 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-whatsapp-green text-white text-[10px] font-bold flex items-center justify-center leading-none">
                {unreadTotal > 99 ? '99+' : unreadTotal}
              </span>
            )}
            {isActive && (
              <span className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-whatsapp-teal rounded-t-full" />
            )}
          </button>
        )
      })}
    </div>
  )
}
