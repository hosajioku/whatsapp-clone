import { useState, useRef } from 'react'
import { FiUpload } from 'react-icons/fi'
import { useChat, useChatDispatch } from '../../context/ChatContext'
import Modal from '../UI/Modal'

const presetWallpapers = [
  { name: 'Default', value: '/default-wallpaper.jpg' },
  { name: 'Dark', value: '/dark-wallpaper.jpg' },
  { name: 'Wood', value: '/wood-wallpaper.jpg' },
  { name: 'Abstract', value: '/abstract-wallpaper.jpg' },
]

export default function ChatSettings({ isOpen, onClose }) {
  const { wallpaper } = useChat()
  const dispatch = useChatDispatch()
  const fileInputRef = useRef(null)

  const handleWallpaperSelect = (value) => {
    dispatch({ type: 'SET_WALLPAPER', payload: value })
  }

  const handleCustomUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      if (ev.target?.result) {
        dispatch({ type: 'SET_WALLPAPER', payload: ev.target.result })
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Chat Settings" size="sm">
      <div className="flex flex-col gap-4 py-2">
        {/* Current wallpaper */}
        <div
          className="w-full h-28 rounded-xl overflow-hidden shadow-inner flex items-center justify-center"
          style={{
            background: wallpaper && wallpaper !== '/default-wallpaper.jpg'
              ? `url(${wallpaper}) center/cover`
              : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          <span className="text-xs text-white/80 font-medium bg-black/30 px-3 py-1 rounded-full">
            Current wallpaper
          </span>
        </div>

        {/* Custom upload */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-whatsapp-teal border border-whatsapp-teal/30 rounded-lg hover:bg-whatsapp-teal/5 transition-colors"
        >
          <FiUpload size={16} />
          Upload custom wallpaper
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleCustomUpload}
          className="hidden"
        />

        {/* Preset wallpapers */}
        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
            Presets
          </p>
          <div className="grid grid-cols-2 gap-2">
            {presetWallpapers.map(pw => {
              const isActive = wallpaper === pw.value
              return (
                <button
                  key={pw.value}
                  onClick={() => handleWallpaperSelect(pw.value)}
                  className={`px-3 py-2.5 text-sm rounded-lg border transition-colors ${
                    isActive
                      ? 'border-whatsapp-teal bg-whatsapp-teal/10 text-whatsapp-teal font-medium'
                      : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-whatsapp-dark-hover'
                  }`}
                >
                  {pw.name}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </Modal>
  )
}
