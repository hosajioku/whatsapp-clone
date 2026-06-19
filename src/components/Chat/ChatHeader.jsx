import { useState, useMemo, useCallback } from 'react'
import { FiChevronLeft, FiSearch, FiMoreVertical, FiInfo, FiCheckSquare, FiBellOff, FiClock, FiTrash2, FiX } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useChatDispatch } from '../../context/ChatContext'
import Avatar from '../UI/Avatar'
import StatusIndicator from '../UI/StatusIndicator'
import ContextMenu from '../UI/ContextMenu'

export default function ChatHeader({ conversation }) {
  const { currentUser, allUsers } = useAuth()
  const dispatch = useChatDispatch()
  const [menuOpen, setMenuOpen] = useState(null)

  const otherUser = useMemo(() => {
    if (conversation.isGroup) return null
    const otherId = conversation.participants.find(p => p !== currentUser?.id)
    return allUsers.find(u => u.id === otherId) || null
  }, [conversation, currentUser, allUsers])

  const displayName = conversation.isGroup ? conversation.groupName : otherUser?.name || 'Unknown'
  const avatarSrc = conversation.isGroup ? conversation.groupAvatar : otherUser?.avatar
  const isOnline = conversation.isGroup ? false : otherUser?.isOnline || false
  const lastSeen = otherUser?.lastSeen
  const isTyping = conversation.typing?.length > 0

  const contextItems = useMemo(() => [
    { label: 'Contact info', icon: <FiInfo size={16} />, onClick: () => {} },
    { label: 'Select messages', icon: <FiCheckSquare size={16} />, disabled: true },
    {
      label: conversation.muted ? 'Unmute notifications' : 'Mute notifications',
      icon: <FiBellOff size={16} />,
      onClick: () => {
        if (conversation.muted) {
          dispatch({ type: 'UNMUTE_CONVERSATION', payload: { conversationId: conversation.id } })
        } else {
          dispatch({ type: 'MUTE_CONVERSATION', payload: { conversationId: conversation.id, mutedUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() } })
        }
      },
    },
    { label: 'Disappearing messages', icon: <FiClock size={16} />, disabled: true },
    {
      label: 'Clear messages',
      icon: <FiTrash2 size={16} />,
      onClick: () => dispatch({ type: 'CLEAR_MESSAGES', payload: { conversationId: conversation.id } }),
    },
    {
      label: 'Delete chat',
      icon: <FiTrash2 size={16} />,
      danger: true,
      onClick: () => dispatch({ type: 'DELETE_CONVERSATION', payload: { conversationId: conversation.id } }),
    },
    {
      label: 'Close chat',
      icon: <FiX size={16} />,
      onClick: () => dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: null }),
    },
  ], [conversation, dispatch])

  const handleContextMenu = useCallback((e) => {
    e.preventDefault()
    setMenuOpen({ x: e.clientX, y: e.clientY })
  }, [])

  return (
    <>
      <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-2 bg-gray-200 dark:bg-whatsapp-dark-input border-b border-gray-300 dark:border-whatsapp-dark-border" onContextMenu={handleContextMenu}>
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            className="md:hidden p-1 rounded-full hover:bg-gray-300 dark:hover:bg-whatsapp-dark-hover transition-colors"
            onClick={() => dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: null })}
          >
            <FiChevronLeft size={22} className="text-gray-600 dark:text-gray-300" />
          </button>
          <div className="shrink-0">
            <Avatar src={avatarSrc} name={displayName} size="sm" isOnline={isOnline} />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">
              {displayName}
            </h2>
            <div className="text-xs">
              {isTyping ? (
                <StatusIndicator status="typing" />
              ) : (
                <StatusIndicator status={isOnline ? 'online' : 'offline'} lastSeen={lastSeen} />
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button className="p-2 rounded-full hover:bg-gray-300 dark:hover:bg-whatsapp-dark-hover transition-colors text-gray-500 dark:text-gray-400">
            <FiSearch size={20} />
          </button>
          <button
            className="p-2 rounded-full hover:bg-gray-300 dark:hover:bg-whatsapp-dark-hover transition-colors text-gray-500 dark:text-gray-400"
            onClick={(e) => setMenuOpen({ x: e.clientX, y: e.clientY })}
          >
            <FiMoreVertical size={20} />
          </button>
        </div>
      </div>
      <ContextMenu isOpen={!!menuOpen} onClose={() => setMenuOpen(null)} position={menuOpen || { x: 0, y: 0 }} items={contextItems} />
    </>
  )
}
