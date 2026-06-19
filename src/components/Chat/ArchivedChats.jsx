import { useMemo } from 'react'
import { FiChevronLeft, FiArchive } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useChat, useChatDispatch } from '../../context/ChatContext'
import { getRelativeTime } from '../../utils/timeUtils'
import Avatar from '../UI/Avatar'
import TickStatus from '../UI/TickStatus'

export default function ArchivedChats() {
  const { currentUser, allUsers } = useAuth()
  const { conversations } = useChat()
  const dispatch = useChatDispatch()

  const archivedConversations = useMemo(() => {
    return conversations.filter(c => c.archived && c.participants.includes(currentUser?.id))
  }, [conversations, currentUser])

  const getOtherUser = (conv) => {
    if (conv.isGroup) return null
    const otherId = conv.participants.find(p => p !== currentUser?.id)
    return allUsers.find(u => u.id === otherId) || null
  }

  const handleBack = () => {
    dispatch({ type: 'TOGGLE_ARCHIVED' })
    dispatch({ type: 'SET_SEARCH_QUERY', payload: '' })
  }

  return (
    <div className="h-full w-full flex flex-col bg-white dark:bg-whatsapp-dark-sidebar">
      <div className="flex items-center gap-3 px-4 py-2.5 bg-gray-100 dark:bg-whatsapp-dark-sidebar shrink-0">
        <button
          onClick={handleBack}
          className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-whatsapp-dark-hover transition-colors"
        >
          <FiChevronLeft size={22} className="text-gray-600 dark:text-gray-300" />
        </button>
        <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">Archived</h2>
        {archivedConversations.length > 0 && (
          <span className="text-xs text-gray-400 dark:text-gray-500">({archivedConversations.length})</span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {archivedConversations.map(conv => {
          const otherUser = getOtherUser(conv)
          const displayName = conv.isGroup ? conv.groupName : otherUser?.name || 'Unknown'
          const avatarSrc = conv.isGroup ? conv.groupAvatar : otherUser?.avatar
          const isOnline = conv.isGroup ? false : otherUser?.isOnline || false
          const lastMsg = conv.lastMessage
          const isLastFromMe = lastMsg?.senderId === currentUser?.id

          return (
            <button
              key={conv.id}
              onClick={() => dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: conv.id })}
              className="w-full flex items-center gap-3 px-3 py-2.5 transition-colors duration-150 text-left hover:bg-gray-100 dark:hover:bg-whatsapp-dark-hover"
            >
              <Avatar src={avatarSrc} name={displayName} size="md" isOnline={isOnline} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                    {displayName}
                  </span>
                  {lastMsg?.timestamp && (
                    <span className="text-[11px] text-gray-400 dark:text-gray-500 shrink-0 ml-2">
                      {getRelativeTime(lastMsg.timestamp)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  {isLastFromMe && lastMsg?.status && (
                    <TickStatus status={lastMsg.status} />
                  )}
                  <span className="text-[13px] text-gray-500 dark:text-gray-400 truncate">
                    {lastMsg?.text || 'No messages yet'}
                  </span>
                </div>
              </div>
            </button>
          )
        })}

        {archivedConversations.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <FiArchive size={48} className="text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-sm text-gray-400 dark:text-gray-500">No archived chats</p>
          </div>
        )}
      </div>
    </div>
  )
}
