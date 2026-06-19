import { useState, useCallback, useMemo } from 'react'
import { FiBellOff, FiBookmark, FiArchive, FiTrash2 } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useChatDispatch } from '../../context/ChatContext'
import { getRelativeTime } from '../../utils/timeUtils'
import Avatar from '../UI/Avatar'
import Badge from '../UI/Badge'
import TickStatus from '../UI/TickStatus'
import ContextMenu from '../UI/ContextMenu'

export default function ConversationItem({ conversation, isActive }) {
  const { currentUser, allUsers } = useAuth()
  const dispatch = useChatDispatch()
  const [contextMenu, setContextMenu] = useState(null)

  const otherParticipant = useMemo(() => {
    if (conversation.isGroup) return null
    const otherId = conversation.participants.find((p) => p !== currentUser?.id)
    return allUsers.find((u) => u.id === otherId) || null
  }, [conversation, currentUser, allUsers])

  const displayName = conversation.isGroup
    ? conversation.groupName
    : otherParticipant?.name || 'Unknown'

  const displayAvatar = conversation.isGroup
    ? conversation.groupAvatar
    : otherParticipant?.avatar || null

  const isOnline = conversation.isGroup ? false : otherParticipant?.isOnline || false

  const isPinned = conversation.pinned
  const isMuted = conversation.muted
  const isArchived = conversation.archived
  const unreadCount = conversation.unreadCount || 0
  const lastMessage = conversation.lastMessage
  const isLastFromMe = lastMessage && lastMessage.senderId === currentUser?.id

  const previewText = useMemo(() => {
    if (!lastMessage) return 'No messages yet'
    if (lastMessage.text) return lastMessage.text
    return ''
  }, [lastMessage])

  const timeStr = useMemo(() => {
    if (!lastMessage?.timestamp) return ''
    return getRelativeTime(lastMessage.timestamp)
  }, [lastMessage])

  const handleClick = useCallback(() => {
    dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: conversation.id })
  }, [dispatch, conversation.id])

  const handleContextMenu = useCallback((e) => {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY })
  }, [])

  const closeContextMenu = useCallback(() => {
    setContextMenu(null)
  }, [])

  const contextItems = useMemo(() => [
    {
      label: isPinned ? 'Unpin chat' : 'Pin chat',
      icon: <FiBookmark size={16} />,
      onClick: () => dispatch({ type: 'PIN_CONVERSATION', payload: { conversationId: conversation.id } }),
    },
    {
      label: isMuted ? 'Unmute notifications' : 'Mute notifications',
      icon: <FiBellOff size={16} />,
      onClick: () => {
        if (isMuted) {
          dispatch({ type: 'UNMUTE_CONVERSATION', payload: { conversationId: conversation.id } })
        } else {
          dispatch({ type: 'MUTE_CONVERSATION', payload: { conversationId: conversation.id, mutedUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() } })
        }
      },
    },
    {
      label: isArchived ? 'Unarchive chat' : 'Archive chat',
      icon: <FiArchive size={16} />,
      onClick: () => dispatch({ type: 'ARCHIVE_CONVERSATION', payload: { conversationId: conversation.id } }),
    },
    {
      label: 'Delete chat',
      icon: <FiTrash2 size={16} />,
      danger: true,
      onClick: () => dispatch({ type: 'DELETE_CONVERSATION', payload: { conversationId: conversation.id } }),
    },
  ], [isPinned, isMuted, isArchived, dispatch, conversation.id])

  return (
    <>
      <button
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        className={`w-full flex items-center gap-3 px-3 py-2.5 transition-colors duration-150 text-left border-l-[3px] ${
          isActive
            ? 'bg-gray-200 dark:bg-whatsapp-dark-hover border-l-whatsapp-teal'
            : 'bg-transparent dark:bg-transparent border-l-transparent hover:bg-gray-100 dark:hover:bg-whatsapp-dark-hover'
        }`}
      >
        <div className="relative shrink-0">
          <Avatar
            src={displayAvatar}
            name={displayName}
            size="md"
            isOnline={isOnline}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className={`truncate text-sm ${unreadCount > 0 ? 'font-semibold text-gray-900 dark:text-gray-100' : 'font-medium text-gray-800 dark:text-gray-200'}`}>
              {displayName}
            </span>
            <div className="flex items-center gap-1 shrink-0 ml-2">
              {isMuted && <FiBellOff size={12} className="text-gray-400 dark:text-gray-500" />}
              <span className="text-[11px] text-gray-400 dark:text-gray-500 whitespace-nowrap">
                {timeStr}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between mt-0.5">
            <div className="flex items-center gap-1 min-w-0 flex-1">
              {isLastFromMe && (
                <span className="shrink-0">
                  <TickStatus status={lastMessage.status} />
                </span>
              )}
              <span className="text-[13px] text-gray-500 dark:text-gray-400 truncate">
                {isLastFromMe && previewText}
                {!isLastFromMe && previewText}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0 ml-2">
              {isPinned && <FiBookmark size={12} className="text-gray-400 dark:text-gray-500" />}
              {unreadCount > 0 && (
                <span className="relative">
                  <Badge count={unreadCount} />
                </span>
              )}
            </div>
          </div>
        </div>
      </button>

      {contextMenu && (
        <ContextMenu
          isOpen={!!contextMenu}
          onClose={closeContextMenu}
          position={contextMenu}
          items={contextItems}
        />
      )}
    </>
  )
}
