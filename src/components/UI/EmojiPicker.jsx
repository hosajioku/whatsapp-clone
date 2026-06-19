import { useEffect, useRef } from 'react'

const EMOJIS = [
  '\u{1F44D}', '\u{2764}\u{FE0F}', '\u{1F602}', '\u{1F923}', '\u{1F62E}',
  '\u{1F64F}', '\u{1F525}', '\u{1F4AF}', '\u{1F44F}', '\u{1F44B}',
  '\u{1F60A}', '\u{1F609}', '\u{1F60E}', '\u{1F914}', '\u{1F618}',
  '\u{1F917}', '\u{1F389}', '\u{2B50}', '\u{1F319}', '\u{1F308}',
]

export default function EmojiPicker({ onEmojiSelect, isOpen, onClose }) {
  const wrapperRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        onClose()
      }
    }

    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose()
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      ref={wrapperRef}
      className="absolute z-50 bottom-12 left-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-3"
    >
      <div className="grid grid-cols-6 gap-1">
        {EMOJIS.map((emoji, i) => (
          <button
            key={i}
            onClick={() => onEmojiSelect(emoji)}
            className="w-9 h-9 flex items-center justify-center text-xl hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  )
}
