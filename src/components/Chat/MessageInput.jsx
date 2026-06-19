import { useState, useRef, useEffect, useCallback } from 'react'
import { FiSmile, FiPaperclip, FiSend, FiMic, FiSquare, FiX, FiImage, FiCamera, FiFile } from 'react-icons/fi'
import { useChatDispatch } from '../../context/ChatContext'
import EmojiPicker from '../UI/EmojiPicker'

export default function MessageInput({ conversationId, currentUserId, replyTo, onClearReply }) {
  const dispatch = useChatDispatch()
  const [text, setText] = useState('')
  const [showEmoji, setShowEmoji] = useState(false)
  const [showAttachment, setShowAttachment] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const textareaRef = useRef(null)
  const fileInputRef = useRef(null)
  const imageInputRef = useRef(null)
  const recordingIntervalRef = useRef(null)

  useEffect(() => {
    if (replyTo && textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [replyTo])

  useEffect(() => {
    return () => {
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current)
    }
  }, [])

  const autoResize = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 100) + 'px'
  }, [])

  useEffect(() => {
    autoResize()
  }, [text, autoResize])

  const handleSend = useCallback(() => {
    const trimmed = text.trim()
    if (!trimmed) return
    dispatch({
      type: 'SEND_MESSAGE',
      payload: {
        conversationId,
        message: {
          id: `msg_${Date.now()}`,
          conversationId,
          senderId: currentUserId,
          text: trimmed,
          type: 'text',
          fileUrl: null,
          fileName: null,
          fileSize: null,
          timestamp: new Date().toISOString(),
          status: 'sent',
          replyTo: replyTo ? { id: replyTo.id, senderId: replyTo.senderId, text: replyTo.text, type: replyTo.type } : null,
          reactions: [],
          starred: false,
          deleted: false,
        },
        currentUserId,
      },
    })
    setText('')
    onClearReply?.()
    autoResize()
  }, [text, conversationId, currentUserId, dispatch, replyTo, onClearReply, autoResize])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }, [handleSend])

  const handleEmojiSelect = useCallback((emoji) => {
    setText(prev => prev + emoji)
    setShowEmoji(false)
  }, [])

  const handleImageSelect = useCallback((e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    dispatch({
      type: 'SEND_MESSAGE',
      payload: {
        conversationId,
        message: {
          id: `img_${Date.now()}`,
          conversationId,
          senderId: currentUserId,
          text: file.name,
          type: 'image',
          fileUrl: url,
          fileName: file.name,
          fileSize: file.size,
          timestamp: new Date().toISOString(),
          status: 'sent',
          replyTo: null,
          reactions: [],
          starred: false,
          deleted: false,
        },
        currentUserId,
      },
    })
    setShowAttachment(false)
  }, [conversationId, currentUserId, dispatch])

  const handleFileSelect = useCallback((e) => {
    const file = e.target.files?.[0]
    if (!file) return
    dispatch({
      type: 'SEND_MESSAGE',
      payload: {
        conversationId,
        message: {
          id: `file_${Date.now()}`,
          conversationId,
          senderId: currentUserId,
          text: file.name,
          type: 'file',
          fileUrl: URL.createObjectURL(file),
          fileName: file.name,
          fileSize: file.size,
          timestamp: new Date().toISOString(),
          status: 'sent',
          replyTo: null,
          reactions: [],
          starred: false,
          deleted: false,
        },
        currentUserId,
      },
    })
    setShowAttachment(false)
  }, [conversationId, currentUserId, dispatch])

  const startRecording = useCallback(() => {
    setIsRecording(true)
    setRecordingTime(0)
    recordingIntervalRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1)
    }, 1000)
  }, [])

  const stopRecording = useCallback(() => {
    if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current)
    const duration = recordingTime
    dispatch({
      type: 'SEND_MESSAGE',
      payload: {
        conversationId,
        message: {
          id: `voice_${Date.now()}`,
          conversationId,
          senderId: currentUserId,
          text: `Voice message (${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')})`,
          type: 'voice',
          fileUrl: null,
          fileName: null,
          fileSize: null,
          timestamp: new Date().toISOString(),
          status: 'sent',
          replyTo: null,
          reactions: [],
          starred: false,
          deleted: false,
        },
        currentUserId,
      },
    })
    setIsRecording(false)
    setRecordingTime(0)
  }, [conversationId, currentUserId, dispatch, recordingTime])

  const cancelRecording = useCallback(() => {
    if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current)
    setIsRecording(false)
    setRecordingTime(0)
  }, [])

  return (
    <div className="bg-gray-100 dark:bg-whatsapp-dark-input border-t border-gray-300 dark:border-whatsapp-dark-border">
      {replyTo && (
        <div className="flex items-center gap-2 px-4 py-1.5 bg-gray-200 dark:bg-whatsapp-dark-other border-b border-gray-300 dark:border-whatsapp-dark-border">
          <div className="w-[3px] h-8 bg-whatsapp-teal rounded-full shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-whatsapp-teal">Replying</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {replyTo.text || (replyTo.type === 'image' ? '📷 Image' : '📎 File')}
            </p>
          </div>
          <button
            onClick={onClearReply}
            className="p-1 rounded-full hover:bg-gray-300 dark:hover:bg-whatsapp-dark-hover transition-colors text-gray-400"
          >
            <FiX size={16} />
          </button>
        </div>
      )}

      {isRecording ? (
        <div className="flex items-center gap-3 px-4 py-2">
          <button
            onClick={cancelRecording}
            className="p-2 rounded-full hover:bg-gray-300 dark:hover:bg-whatsapp-dark-hover transition-colors text-red-500"
          >
            <FiX size={20} />
          </button>
          <div className="flex items-center gap-2 flex-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-sm font-medium text-red-500">
              Recording
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400 font-mono">
              {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
            </span>
          </div>
          <button
            onClick={stopRecording}
            className="p-2 rounded-full bg-red-500 hover:bg-red-600 transition-colors text-white"
          >
            <FiSquare size={20} />
          </button>
          <button
            onClick={stopRecording}
            className="p-2 rounded-full bg-whatsapp-teal hover:bg-whatsapp-teal-dark transition-colors text-white"
          >
            <FiSend size={18} />
          </button>
        </div>
      ) : (
        <div className="flex items-end gap-2 px-3 py-2">
          <div className="relative">
            <button
              onClick={() => {
                setShowEmoji(prev => !prev)
                setShowAttachment(false)
              }}
              className="p-2 rounded-full hover:bg-gray-300 dark:hover:bg-whatsapp-dark-hover transition-colors text-gray-500 dark:text-gray-400"
            >
              <FiSmile size={22} />
            </button>
            <EmojiPicker
              isOpen={showEmoji}
              onClose={() => setShowEmoji(false)}
              onEmojiSelect={handleEmojiSelect}
            />
          </div>

          <div className="relative">
            <button
              onClick={() => {
                setShowAttachment(prev => !prev)
                setShowEmoji(false)
              }}
              className="p-2 rounded-full hover:bg-gray-300 dark:hover:bg-whatsapp-dark-hover transition-colors text-gray-500 dark:text-gray-400"
            >
              <FiPaperclip size={22} />
            </button>
            {showAttachment && (
              <div className="absolute z-50 bottom-12 left-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-2 min-w-[180px]">
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageSelect}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleFileSelect}
                />
                <button
                  onClick={() => {
                    imageInputRef.current?.click()
                    setShowAttachment(false)
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <FiImage size={18} className="text-whatsapp-teal" />
                  Gallery
                </button>
                <button
                  disabled
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-400 dark:text-gray-600 cursor-not-allowed rounded-lg"
                >
                  <FiCamera size={18} />
                  Camera
                </button>
                <button
                  onClick={() => {
                    fileInputRef.current?.click()
                    setShowAttachment(false)
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <FiFile size={18} className="text-whatsapp-teal" />
                  Documents
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message"
              rows={1}
              className="w-full resize-none bg-white dark:bg-whatsapp-dark-other text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded-lg px-3 py-2 text-sm outline-none border border-gray-300 dark:border-transparent focus:border-whatsapp-teal dark:focus:border-whatsapp-teal transition-colors max-h-[100px]"
              style={{ minHeight: 38 }}
            />
          </div>

          {text.trim() ? (
            <button
              onClick={handleSend}
              className="p-2 rounded-full bg-whatsapp-teal hover:bg-whatsapp-teal-dark transition-colors text-white shrink-0"
            >
              <FiSend size={18} />
            </button>
          ) : (
            <button
              onClick={startRecording}
              className="p-2 rounded-full hover:bg-gray-300 dark:hover:bg-whatsapp-dark-hover transition-colors text-gray-500 dark:text-gray-400 shrink-0"
            >
              <FiMic size={22} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
