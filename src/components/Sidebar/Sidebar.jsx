import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import {
  FiMoreVertical, FiCamera,
  FiChevronLeft, FiArchive, FiStar, FiUsers,
  FiEdit, FiCheck
} from 'react-icons/fi'
import UpdatesPage from '../Updates/UpdatesPage'
import CallLog from '../Calls/CallLog'
import { useAuth } from '../../context/AuthContext'
import { useChat, useChatDispatch } from '../../context/ChatContext'
import { getRelativeTime } from '../../utils/timeUtils'
import ConversationItem from './ConversationItem'
import SearchBar from './SearchBar'
import SidebarTabs from './SidebarTabs'
import Avatar from '../UI/Avatar'

export default function Sidebar({ onSettingsOpen }) {
  const { currentUser, allUsers } = useAuth()
  const {
    conversations, activeConversationId, searchQuery,
    activeTab, showArchived, archivedConversations,
    pinnedConversations
  } = useChat()
  const dispatch = useChatDispatch()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const menuBtnRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return
    const handleClick = (e) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target) &&
        menuBtnRef.current && !menuBtnRef.current.contains(e.target)
      ) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [menuOpen])

  const userConversations = useMemo(() => {
    return conversations.filter((c) => c.participants.includes(currentUser?.id))
  }, [conversations, currentUser])

  const archivedList = useMemo(() => {
    return userConversations.filter((c) => c.archived)
  }, [userConversations])

  const activeList = useMemo(() => {
    if (showArchived) {
      return [...archivedList]
    }
    return userConversations.filter((c) => !c.archived)
  }, [userConversations, archivedList, showArchived])

  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return activeList

    const q = searchQuery.toLowerCase().trim()
    return activeList.filter((c) => {
      const otherId = c.participants.find((p) => p !== currentUser?.id)
      const otherUser = otherId ? allUsers.find((u) => u.id === otherId) : null
      const nameMatch = c.isGroup
        ? c.groupName?.toLowerCase().includes(q)
        : otherUser?.name?.toLowerCase().includes(q) || false
      const lastMsgMatch = c.lastMessage?.text?.toLowerCase().includes(q)
      return nameMatch || lastMsgMatch
    })
  }, [activeList, searchQuery, currentUser, allUsers])

  const sortedList = useMemo(() => {
    return [...filteredList].sort((a, b) => {
      const aPinned = a.pinned ? 1 : 0
      const bPinned = b.pinned ? 1 : 0
      if (aPinned !== bPinned) return bPinned - aPinned
      const aTime = a.lastMessage?.timestamp || a.createdAt || ''
      const bTime = b.lastMessage?.timestamp || b.createdAt || ''
      return new Date(bTime).getTime() - new Date(aTime).getTime()
    })
  }, [filteredList])

  const unreadTotal = useMemo(() => {
    return userConversations
      .filter((c) => !c.archived)
      .reduce((sum, c) => sum + (c.unreadCount || 0), 0)
  }, [userConversations])

  const getOtherParticipant = useCallback((conv) => {
    if (conv.isGroup) return null
    const otherId = conv.participants.find((p) => p !== currentUser?.id)
    return otherId // caller can look up in allUsers
  }, [currentUser])

  const formatConversationTime = useCallback((conv) => {
    if (!conv.lastMessage?.timestamp) return ''
    return getRelativeTime(conv.lastMessage.timestamp)
  }, [])

  const handleToggleArchived = useCallback(() => {
    dispatch({ type: 'TOGGLE_ARCHIVED' })
    dispatch({ type: 'SET_SEARCH_QUERY', payload: '' })
  }, [dispatch])

  const menuItems = useMemo(() => [
    { label: 'New group', icon: <FiEdit size={16} />, onClick: () => {} },
    { label: 'New broadcast', icon: <FiUsers size={16} />, disabled: true },
    { label: 'Linked devices', icon: <FiCheck size={16} />, disabled: true },
    { label: 'Starred messages', icon: <FiStar size={16} />, onClick: () => {} },
    { label: 'Settings', icon: <FiCamera size={16} />, onClick: () => onSettingsOpen?.() },
  ], [onSettingsOpen])

  return (
    <div className="h-full w-full md:w-96 flex flex-col bg-white dark:bg-whatsapp-dark-sidebar border-r border-gray-200 dark:border-whatsapp-dark-border">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-gray-100 dark:bg-whatsapp-dark-sidebar shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {showArchived ? (
            <>
              <button
                onClick={handleToggleArchived}
                className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-whatsapp-dark-hover transition-colors"
              >
                <FiChevronLeft size={22} className="text-gray-600 dark:text-gray-300" />
              </button>
              <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100 truncate">
                Archived
              </h2>
              {archivedList.length > 0 && (
                <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0">
                  ({archivedList.length})
                </span>
              )}
            </>
          ) : (
            <>
              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                className="shrink-0 focus:outline-none"
              >
                <Avatar
                  src={currentUser?.avatar}
                  name={currentUser?.name}
                  size="sm"
                />
              </button>
              <span className="text-base font-semibold text-gray-800 dark:text-gray-100 truncate">
                WhatsApp
              </span>
            </>
          )}
        </div>

        {!showArchived && (
          <div className="flex items-center gap-1 shrink-0">
            <button className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-whatsapp-dark-hover transition-colors text-gray-500 dark:text-gray-400">
              <FiCamera size={20} />
            </button>
            <button
              ref={menuBtnRef}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-whatsapp-dark-hover transition-colors text-gray-500 dark:text-gray-400 relative"
            >
              <FiMoreVertical size={20} />
            </button>
          </div>
        )}
      </div>

      {/* Settings Dropdown */}
      {menuOpen && (
        <div
          ref={menuRef}
          className="absolute top-[60px] right-2 z-50 min-w-[220px] rounded-lg bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 py-1 overflow-hidden"
        >
          {menuItems.map((item, i) => (
            <button
              key={i}
              onClick={() => {
                if (!item.disabled) {
                  item.onClick?.()
                  setMenuOpen(false)
                }
              }}
              disabled={item.disabled}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                item.disabled
                  ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Search */}
      {!showArchived && <SearchBar />}

      {/* Tabs */}
      {!showArchived && <SidebarTabs />}

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'chats' || showArchived ? (
          <>
            {sortedList.length > 0 ? (
              <>
                {sortedList.map((conv) => (
                  <ConversationItem
                    key={conv.id}
                    conversation={conv}
                    isActive={activeConversationId === conv.id}
                    currentUserId={currentUser?.id}
                  />
                ))}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <FiArchive size={40} className="text-gray-300 dark:text-gray-600 mb-3" />
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  {searchQuery
                    ? 'No chats found'
                    : showArchived
                    ? 'No archived chats'
                    : 'No chats yet'}
                </p>
                {searchQuery && (
                  <button
                    onClick={() => dispatch({ type: 'SET_SEARCH_QUERY', payload: '' })}
                    className="mt-2 text-sm text-whatsapp-teal hover:underline"
                  >
                    Clear search
                  </button>
                )}
              </div>
            )}

            {/* Archived link */}
            {!showArchived && archivedList.length > 0 && (
              <button
                onClick={handleToggleArchived}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 dark:hover:bg-whatsapp-dark-hover transition-colors border-t border-gray-100 dark:border-whatsapp-dark-border"
              >
                <FiArchive size={20} className="text-gray-500 dark:text-gray-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                  Archived
                </span>
                <span className="text-xs text-gray-400 dark:text-gray-500 ml-auto">
                  {archivedList.length}
                </span>
              </button>
            )}
          </>
        ) : activeTab === 'updates' ? (
          <UpdatesPage />
        ) : activeTab === 'calls' ? (
          <CallLog />
        ) : null}
      </div>
    </div>
  )
}
