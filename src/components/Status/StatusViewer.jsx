import { useState, useEffect, useCallback, useRef } from 'react'
import { FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useChat, useChatDispatch } from '../../context/ChatContext'
import Avatar from '../UI/Avatar'
import { formatTime } from '../../utils/timeUtils'

export default function StatusViewer({ userId, onClose }) {
  const { allUsers } = useAuth()
  const { statuses } = useChat()
  const dispatch = useChatDispatch()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [showNav, setShowNav] = useState(false)
  const intervalRef = useRef(null)
  const progressRef = useRef(0)

  const user = allUsers.find(u => u.id === userId) || null

  const userStatuses = statuses
    .filter(s => s.userId === userId)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))

  const currentStatus = userStatuses[currentIndex]
  const totalStatuses = userStatuses.length

  const advanceProgress = useCallback(() => {
    const interval = 50
    const totalTime = 5000
    const step = (interval / totalTime) * 100

    intervalRef.current = setInterval(() => {
      progressRef.current += step
      setProgress(prev => {
        const next = prev + step
        if (next >= 100) {
          clearInterval(intervalRef.current)
          return 100
        }
        return next
      })
    }, interval)
  }, [])

  const goToNext = useCallback(() => {
    clearInterval(intervalRef.current)
    progressRef.current = 0
    setProgress(0)
    if (currentIndex < totalStatuses - 1) {
      setCurrentIndex(prev => prev + 1)
    } else {
      onClose()
    }
  }, [currentIndex, totalStatuses, onClose])

  const goToPrev = useCallback(() => {
    clearInterval(intervalRef.current)
    progressRef.current = 0
    setProgress(0)
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1)
    }
  }, [currentIndex])

  useEffect(() => {
    if (!currentStatus) return

    dispatch({ type: 'VIEW_STATUS', payload: { statusId: currentStatus.id } })

    advanceProgress()

    return () => {
      clearInterval(intervalRef.current)
    }
  }, [currentIndex, currentStatus, dispatch, advanceProgress])

  useEffect(() => {
    if (progress >= 100) {
      goToNext()
    }
  }, [progress, goToNext])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft') {
        goToPrev()
      } else if (e.key === 'ArrowRight') {
        goToNext()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose, goToPrev, goToNext])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  const handleClick = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    if (x < rect.width / 2) {
      goToPrev()
    } else {
      goToNext()
    }
  }, [goToPrev, goToNext])

  const handleTouchEnd = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    if (x < rect.width / 2) {
      goToPrev()
    } else {
      goToNext()
    }
  }, [goToPrev, goToNext])

  const isImage = currentStatus?.imageUrl

  if (!currentStatus || !user) return null

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/80"
        onClick={onClose}
      />

      <div
        className="relative w-full max-w-lg mx-4 flex flex-col"
        style={{ maxHeight: '90vh' }}
      >
        {/* Progress bars */}
        <div className="flex gap-1 px-4 pt-4 pb-2">
          {userStatuses.map((_, idx) => (
            <div
              key={idx}
              className="flex-1 h-0.5 rounded-full bg-white/30 overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-white transition-all duration-[50ms] linear"
                style={{
                  width: idx < currentIndex ? '100%' : idx === currentIndex ? `${progress}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>

        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar src={user.avatar} name={user.name} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {user.name}
              </p>
              <p className="text-xs text-white/70">
                {formatTime(currentStatus.timestamp)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-white/80 hover:text-white"
          >
            <FiX size={22} />
          </button>
        </div>

        {/* Content */}
        <div
          className="flex-1 flex items-center justify-center px-4 pb-4 cursor-pointer select-none"
          onClick={handleClick}
          onTouchEnd={handleTouchEnd}
          onMouseEnter={() => setShowNav(true)}
          onMouseLeave={() => setShowNav(false)}
        >
          {isImage ? (
            <img
              src={currentStatus.imageUrl}
              alt="Status"
              className="max-w-full max-h-[70vh] rounded-lg object-contain"
            />
          ) : (
            <div
              className="w-full rounded-xl flex items-center justify-center p-8 min-h-[300px]"
              style={{ backgroundColor: currentStatus.backgroundColor || '#00A884' }}
            >
              <p className="text-white text-xl font-medium text-center leading-relaxed">
                {currentStatus.content}
              </p>
            </div>
          )}
        </div>

        {/* Bottom hint */}
        <div className="flex items-center justify-center pb-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/30">
            {currentIndex > 0 && (
              <FiChevronLeft size={14} className="text-white/60" />
            )}
            <span className="text-[11px] text-white/60">
              {currentIndex > 0 || currentIndex < totalStatuses - 1
                ? 'Tap to change'
                : 'Tap to close'}
            </span>
            {currentIndex < totalStatuses - 1 && (
              <FiChevronRight size={14} className="text-white/60" />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
