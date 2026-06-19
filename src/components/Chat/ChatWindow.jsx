import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { FiChevronDown } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useChat, useChatDispatch } from '../../context/ChatContext'
import ChatHeader from './ChatHeader'
import EmptyChat from './EmptyChat'
import Message from './Message'
import MessageInput from './MessageInput'
import ForwardModal from './ForwardModal'

const defaultWallpaperLight = 'data:image/svg+xml;base64,' + btoa(
  '<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="#EFEFEF"/><circle cx="50" cy="50" r="1" fill="#E0E0E0"/><circle cx="20" cy="30" r="0.8" fill="#E0E0E0"/><circle cx="80" cy="70" r="0.8" fill="#E0E0E0"/><circle cx="70" cy="20" r="0.6" fill="#E0E0E0"/><circle cx="30" cy="80" r="0.6" fill="#E0E0E0"/></svg>'
)

export default function ChatWindow() {
  const { currentUser, allUsers } = useAuth()
  const { conversations, messages, activeConversationId, wallpaper } = useChat()
  const dispatch = useChatDispatch()
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)
  const [showScrollBtn, setShowScrollBtn] = useState(false)
  const [replyTo, setReplyTo] = useState(null)
  const [forwardMessage, setForwardMessage] = useState(null)

  const conversation = useMemo(() => {
    if (!activeConversationId) return null
    return conversations.find(c => c.id === activeConversationId) || null
  }, [conversations, activeConversationId])

  const conversationMessages = useMemo(() => {
    if (!activeConversationId) return []
    return messages[activeConversationId] || []
  }, [messages, activeConversationId])

  const getSenderName = useCallback((senderId) => {
    const user = allUsers.find(u => u.id === senderId)
    return user?.name || 'Unknown'
  }, [allUsers])

  const shouldShowSender = conversation?.isGroup || false

  const isOwn = useCallback((msg) => msg.senderId === currentUser?.id, [currentUser])

  const groupedMessages = useMemo(() => {
    const result = []
    let lastSenderId = null
    let lastTimestamp = null

    conversationMessages.forEach(msg => {
      if (msg.deleted) {
        result.push({ ...msg, showSender: false, isNewGroup: false })
        lastSenderId = null
        return
      }
      const sameSender = msg.senderId === lastSenderId
      let showSender = false
      let isNewGroup = false
      if (!sameSender) {
        showSender = shouldShowSender
        isNewGroup = true
        lastSenderId = msg.senderId
      }
      result.push({ ...msg, showSender, isNewGroup })
    })
    return result
  }, [conversationMessages, shouldShowSender])

  const scrollToBottom = useCallback((smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' })
    }
    setShowScrollBtn(false)
  }, [])

  useEffect(() => {
    if (activeConversationId && conversationMessages.length > 0) {
      const timer = setTimeout(() => scrollToBottom(false), 50)
      return () => clearTimeout(timer)
    }
  }, [activeConversationId, conversationMessages.length, scrollToBottom])

  useEffect(() => {
    if (activeConversationId) {
      dispatch({ type: 'MARK_READ', payload: { conversationId: activeConversationId } })
    }
  }, [activeConversationId, dispatch])

  const handleScroll = useCallback(() => {
    const el = messagesContainerRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    setShowScrollBtn(distanceFromBottom > 150)
  }, [])

  const handleReply = useCallback((message) => {
    setReplyTo({ id: message.id, senderId: message.senderId, text: message.text, type: message.type })
  }, [])

  const clearReply = useCallback(() => {
    setReplyTo(null)
  }, [])

  const handleReact = useCallback((message, emoji) => {
    if (!activeConversationId) return
    dispatch({
      type: 'REACT_TO_MESSAGE',
      payload: { conversationId: activeConversationId, messageId: message.id, emoji, userId: currentUser?.id },
    })
  }, [activeConversationId, dispatch, currentUser])

  const handleDelete = useCallback((message) => {
    if (!activeConversationId) return
    dispatch({
      type: 'DELETE_MESSAGE',
      payload: { conversationId: activeConversationId, messageId: message.id },
    })
  }, [activeConversationId, dispatch])

  const handleStar = useCallback((message) => {
    if (!activeConversationId) return
    dispatch({
      type: 'TOGGLE_STAR',
      payload: { conversationId: activeConversationId, messageId: message.id },
    })
  }, [activeConversationId, dispatch])

  const handleCopy = useCallback((message) => {
    if (message.text) {
      navigator.clipboard?.writeText(message.text)
    }
  }, [])

  const handleForward = useCallback((message) => {
    setForwardMessage(message)
  }, [])

  const bgStyle = useMemo(() => {
    if (wallpaper && wallpaper !== '/default-wallpaper.jpg') {
      return { backgroundImage: `url(${wallpaper})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    }
    return {
      backgroundColor: '',
      backgroundImage: `url(${defaultWallpaperLight})`,
      backgroundRepeat: 'repeat',
      backgroundSize: '100px 100px',
    }
  }, [wallpaper])

  if (!activeConversationId || !conversation) {
    return <EmptyChat />
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-whatsapp-bg dark:bg-whatsapp-dark-chat">
      <ChatHeader conversation={conversation} />

      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto relative"
        style={bgStyle}
      >
        <div className="py-2 min-h-full">
          {groupedMessages.length === 0 && (
            <div className="flex items-center justify-center h-full py-12">
              <p className="text-sm text-gray-400 dark:text-gray-500 italic select-none">
                No messages yet. Say hello!
              </p>
            </div>
          )}

          {groupedMessages.map((msg) => (
            <Message
              key={msg.id}
              message={msg}
              isOwn={isOwn(msg)}
              showSender={msg.showSender}
              onReply={handleReply}
              onReact={handleReact}
              onDelete={handleDelete}
              onStar={handleStar}
              onCopy={handleCopy}
              onForward={handleForward}
            />
          ))}

          <div ref={messagesEndRef} />
        </div>

        {showScrollBtn && (
          <button
            onClick={() => scrollToBottom(true)}
            className="absolute bottom-4 right-4 z-10 flex items-center justify-center w-10 h-10 bg-white dark:bg-gray-700 rounded-full shadow-lg border border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all animate-bounce"
          >
            <FiChevronDown size={20} />
          </button>
        )}
      </div>

      <MessageInput
        conversationId={activeConversationId}
        currentUserId={currentUser?.id}
        replyTo={replyTo}
        onClearReply={clearReply}
      />

      <ForwardModal
        isOpen={!!forwardMessage}
        onClose={() => setForwardMessage(null)}
        message={forwardMessage}
      />
    </div>
  )
}
