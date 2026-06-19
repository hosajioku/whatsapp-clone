import { useState, useMemo, useCallback } from 'react'
import { FiChevronDown, FiFile, FiMic, FiStar, FiCopy, FiTrash2, FiShare2, FiMessageSquare, FiSmile } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { formatTime } from '../../utils/timeUtils'
import TickStatus from '../UI/TickStatus'
import ContextMenu from '../UI/ContextMenu'

const EMOJI_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏']

export default function Message({ message, isOwn, showSender, onReply, onReact, onDelete, onStar, onCopy, onForward }) {
  const { allUsers } = useAuth()
  const [contextMenu, setContextMenu] = useState(null)
  const [showReactPicker, setShowReactPicker] = useState(false)

  const senderName = useMemo(() => {
    if (!showSender) return null
    const user = allUsers.find(u => u.id === message.senderId)
    return user?.name || 'Unknown'
  }, [message.senderId, showSender, allUsers])

  const formattedTime = useMemo(() => formatTime(message.timestamp), [message.timestamp])

  const reactions = message.reactions || []
  const reactionSummary = useMemo(() => {
    const grouped = {}
    reactions.forEach(r => {
      if (!grouped[r.emoji]) grouped[r.emoji] = 0
      grouped[r.emoji]++
    })
    return Object.entries(grouped).map(([emoji, count]) => ({ emoji, count }))
  }, [reactions])

  const handleContextMenu = useCallback((e) => {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY })
  }, [])

  const closeContextMenu = useCallback(() => {
    setContextMenu(null)
    setShowReactPicker(false)
  }, [])

  const contextItems = useMemo(() => [
    { label: 'Reply', icon: <FiMessageSquare size={16} />, onClick: () => onReply?.(message) },
    {
      label: 'React',
      icon: <FiSmile size={16} />,
      onClick: () => setShowReactPicker(true),
    },
    { label: message.starred ? 'Unstar' : 'Star', icon: <FiStar size={16} />, onClick: () => onStar?.(message) },
    { label: 'Copy', icon: <FiCopy size={16} />, onClick: () => onCopy?.(message) },
    { label: 'Forward', icon: <FiShare2 size={16} />, onClick: () => onForward?.(message) },
    { label: 'Delete', icon: <FiTrash2 size={16} />, danger: true, onClick: () => onDelete?.(message) },
  ], [message, onReply, onStar, onCopy, onForward, onDelete])

  if (message.deleted) {
    return (
      <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} px-4 py-0.5`}>
        <div className={`max-w-[65%] px-2 py-1.5 ${isOwn ? 'text-right' : 'text-left'}`}>
          <p className="text-xs italic text-gray-400 dark:text-gray-500 select-none">
            This message was deleted
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative group ${isOwn ? 'flex justify-end' : 'flex justify-start'} px-4 py-0.5`}>
      <div className={`relative max-w-[65%] min-w-[80px] ${isOwn ? 'items-end' : 'items-start'}`}>
        {showSender && senderName && (
          <p className="text-xs font-semibold text-whatsapp-teal mb-0.5 ml-1">
            {senderName}
          </p>
        )}

        {message.replyTo && (
          <div className="flex items-stretch mb-0.5">
            <div className="w-[3px] bg-whatsapp-teal rounded-full shrink-0" />
            <div className="bg-black/5 dark:bg-white/5 rounded-r-md px-2 py-1 ml-1 truncate max-w-full">
              <p className="text-[11px] font-medium text-whatsapp-teal truncate">
                {message.replyTo.senderId === message.senderId ? 'Replying to yourself' : 'Replying'}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                {message.replyTo.text || (message.replyTo.type === 'image' ? '📷 Image' : '📎 File')}
              </p>
            </div>
          </div>
        )}

        <div
          onContextMenu={handleContextMenu}
          className={`relative px-2 py-1.5 shadow-sm ${
            isOwn
              ? 'bg-whatsapp-outgoing dark:bg-whatsapp-dark-mine rounded-l-xl rounded-br-xl rounded-tr-sm'
              : 'bg-whatsapp-incoming dark:bg-whatsapp-dark-other rounded-r-xl rounded-bl-xl rounded-tl-sm'
          }`}
        >
          {message.type === 'image' && message.fileUrl && (
            <img
              src={message.fileUrl}
              alt={message.fileName || 'Image'}
              className="max-w-full rounded-lg mb-1 cursor-pointer"
              loading="lazy"
            />
          )}

          {message.type === 'file' && (
            <div className="flex items-center gap-2 bg-black/5 dark:bg-white/5 rounded-lg px-3 py-2 mb-1 min-w-[180px]">
              <FiFile size={24} className="text-whatsapp-teal shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate">
                  {message.fileName || 'File'}
                </p>
                {message.fileSize && (
                  <p className="text-[10px] text-gray-400 dark:text-gray-500">
                    {(message.fileSize / 1024).toFixed(1)} KB
                  </p>
                )}
              </div>
            </div>
          )}

          {message.type === 'voice' && (
            <div className="flex items-center gap-2 min-w-[150px] py-1">
              <FiMic size={18} className="text-whatsapp-teal shrink-0" />
              <div className="flex-1 h-8 flex items-center gap-0.5">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-[3px] rounded-full bg-whatsapp-teal/60"
                    style={{
                      height: `${4 + Math.sin(i * 0.8 + message.timestamp?.charCodeAt?.(0) || i) * 8 + 4}px`,
                    }}
                  />
                ))}
              </div>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 shrink-0">0:12</span>
            </div>
          )}

          {message.text && message.type === 'text' && (
            <p className="text-sm text-gray-800 dark:text-gray-200 break-words whitespace-pre-wrap">
              {message.text}
            </p>
          )}

          {message.starred && isOwn && (
            <FiStar size={12} className="absolute top-1 right-1 text-yellow-400 fill-yellow-400" />
          )}

          <span className={`flex items-center gap-1 mt-0.5 ${isOwn ? 'justify-end' : 'justify-start'}`}>
            <span className="text-[10px] text-gray-400 dark:text-gray-500 leading-none">
              {formattedTime}
            </span>
            {isOwn && message.status && (
              <span className="leading-none">
                <TickStatus status={message.status} />
              </span>
            )}
          </span>
        </div>

        {reactionSummary.length > 0 && (
          <div className={`flex flex-wrap gap-0.5 mt-0.5 ${isOwn ? 'justify-end' : 'justify-start'}`}>
            {reactionSummary.map(({ emoji, count }) => (
              <span
                key={emoji}
                className="inline-flex items-center gap-0.5 text-xs bg-white dark:bg-whatsapp-dark-other rounded-full px-1.5 py-0.5 shadow-sm border border-gray-100 dark:border-gray-700"
              >
                {emoji}
                {count > 1 && <span className="text-[10px] text-gray-500">{count}</span>}
              </span>
            ))}
          </div>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation()
            setContextMenu({ x: e.clientX - 80, y: e.clientY - 10 })
          }}
          className="absolute -bottom-3 right-0 hidden group-hover:flex items-center justify-center w-6 h-6 bg-white dark:bg-gray-700 rounded-full shadow-md border border-gray-200 dark:border-gray-600 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-all"
        >
          <FiChevronDown size={14} />
        </button>
      </div>

      {showReactPicker && (
        <div
          className="fixed z-50 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 p-2 flex gap-1"
          style={{ left: (contextMenu?.x || 0), top: (contextMenu?.y || 0) - 50 }}
        >
          {EMOJI_REACTIONS.map(emoji => (
            <button
              key={emoji}
              onClick={() => {
                onReact?.(message, emoji)
                setShowReactPicker(false)
                setContextMenu(null)
              }}
              className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      <ContextMenu
        isOpen={!!contextMenu && !showReactPicker}
        onClose={closeContextMenu}
        position={contextMenu || { x: 0, y: 0 }}
        items={contextItems}
      />
    </div>
  )
}
