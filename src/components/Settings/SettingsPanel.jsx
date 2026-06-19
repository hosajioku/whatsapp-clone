import { useState, useEffect, useCallback } from 'react'
import { FiX, FiUser, FiMoon, FiMessageSquare, FiBell, FiLogOut, FiRefreshCw, FiChevronRight } from 'react-icons/fi'
import { createPortal } from 'react-dom'
import { useAuth } from '../../context/AuthContext'
import { useChat, useChatDispatch } from '../../context/ChatContext'
import Avatar from '../UI/Avatar'
import ProfileSettings from './ProfileSettings'
import AppearanceSettings from './AppearanceSettings'
import ChatSettings from './ChatSettings'

export default function SettingsPanel({ isOpen, onClose }) {
  const { currentUser, allUsers, login, logout } = useAuth()
  const dispatch = useChatDispatch()
  const { darkMode } = useChat()
  const [subPanel, setSubPanel] = useState(null)
  const [showUserSwitch, setShowUserSwitch] = useState(false)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        if (subPanel) {
          setSubPanel(null)
        } else if (showUserSwitch) {
          setShowUserSwitch(false)
        } else {
          onClose()
        }
      }
    }
    if (isOpen) {
      document.addEventListener('keydown', handleKey)
    }
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose, subPanel, showUserSwitch])

  if (!isOpen) return null

  const menuItems = [
    {
      id: 'profile',
      label: 'Profile',
      icon: <FiUser size={20} />,
      onClick: () => setSubPanel('profile'),
    },
    {
      id: 'appearance',
      label: 'Appearance',
      icon: <FiMoon size={20} />,
      onClick: () => setSubPanel('appearance'),
    },
    {
      id: 'chat',
      label: 'Chat',
      icon: <FiMessageSquare size={20} />,
      onClick: () => setSubPanel('chat'),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: <FiBell size={20} />,
      disabled: true,
      badge: 'Coming soon',
    },
    {
      id: 'switch',
      label: 'Switch user',
      icon: <FiRefreshCw size={20} />,
      onClick: () => setShowUserSwitch(true),
    },
    {
      id: 'logout',
      label: 'Log out',
      icon: <FiLogOut size={20} />,
      danger: true,
      onClick: () => {
        logout()
        onClose()
      },
    },
  ]

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[150] bg-black/50 backdrop-blur-sm"
        onClick={() => {
          if (!subPanel && !showUserSwitch) onClose()
        }}
        style={{ animation: 'fadeIn 0.2s ease-out' }}
      />

      <div
        className="fixed top-0 left-0 z-[151] h-full w-full max-w-sm bg-white dark:bg-whatsapp-dark-sidebar shadow-2xl flex flex-col"
        style={{ animation: 'slideInLeft 0.25s ease-out' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-whatsapp-dark-border">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Settings
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-whatsapp-dark-hover transition-colors"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* User profile */}
        <button
          onClick={() => setSubPanel('profile')}
          className="flex items-center gap-4 px-4 py-4 hover:bg-gray-50 dark:hover:bg-whatsapp-dark-hover transition-colors border-b border-gray-100 dark:border-whatsapp-dark-border"
        >
          <Avatar src={currentUser?.avatar} name={currentUser?.name} size="xl" />
          <div className="flex-1 min-w-0 text-left">
            <p className="text-base font-semibold text-gray-900 dark:text-gray-100 truncate">
              {currentUser?.name || 'User'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
              {currentUser?.status || currentUser?.about || ''}
            </p>
          </div>
          <FiChevronRight size={18} className="text-gray-400 shrink-0" />
        </button>

        {/* Menu items */}
        <div className="flex-1 overflow-y-auto py-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                if (!item.disabled && item.onClick) item.onClick()
              }}
              disabled={item.disabled}
              className={`w-full flex items-center gap-4 px-4 py-3 transition-colors ${
                item.disabled
                  ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                  : item.danger
                    ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10'
                    : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-whatsapp-dark-hover'
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              <span className="flex-1 text-sm text-left">{item.label}</span>
              {item.badge && (
                <span className="text-[11px] text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-whatsapp-dark-hover px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
              {!item.disabled && !item.danger && (
                <FiChevronRight size={16} className="text-gray-400 shrink-0" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-panels */}
      <ProfileSettings
        isOpen={subPanel === 'profile'}
        onClose={() => setSubPanel(null)}
      />
      <AppearanceSettings
        isOpen={subPanel === 'appearance'}
        onClose={() => setSubPanel(null)}
      />
      {subPanel === 'chat' && (
        <ChatSettings
          isOpen={true}
          onClose={() => setSubPanel(null)}
        />
      )}

      {/* User switch dialog */}
      {showUserSwitch && (
        <div className="fixed inset-0 z-[152] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowUserSwitch(false)}
          />
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Switch user
              </h3>
            </div>
            <div className="py-2 max-h-80 overflow-y-auto">
              {allUsers.map(user => {
                const isCurrent = user.id === currentUser?.id
                return (
                  <button
                    key={user.id}
                    onClick={() => {
                      if (!isCurrent) {
                        login(user.id)
                        setShowUserSwitch(false)
                        onClose()
                      }
                    }}
                    disabled={isCurrent}
                    className={`w-full flex items-center gap-3 px-6 py-3 transition-colors ${
                      isCurrent
                        ? 'bg-gray-50 dark:bg-gray-700/50 cursor-default'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    <Avatar src={user.avatar} name={user.name} size="sm" />
                    <span className={`text-sm ${
                      isCurrent
                        ? 'font-semibold text-whatsapp-teal'
                        : 'text-gray-700 dark:text-gray-200'
                    }`}>
                      {user.name}
                      {isCurrent && ' (current)'}
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="px-6 py-3 border-t border-gray-100 dark:border-gray-700 flex justify-end">
              <button
                onClick={() => setShowUserSwitch(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideInLeft {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </>,
    document.body
  )
}
