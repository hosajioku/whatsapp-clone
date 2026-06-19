import { useState, useEffect, useRef } from 'react'
import { FiCamera } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import Modal from '../UI/Modal'
import Avatar from '../UI/Avatar'

export default function ProfileSettings({ isOpen, onClose }) {
  const { currentUser, updateProfile } = useAuth()
  const [displayName, setDisplayName] = useState('')
  const [about, setAbout] = useState('')
  const [avatarSrc, setAvatarSrc] = useState(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (isOpen && currentUser) {
      setDisplayName(currentUser.name || '')
      setAbout(currentUser.status || currentUser.about || '')
      setAvatarSrc(currentUser.avatar || null)
    }
  }, [isOpen, currentUser])

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setAvatarSrc(ev.target?.result || null)
    }
    reader.readAsDataURL(file)
  }

  const handleSave = () => {
    if (!displayName.trim()) return
    updateProfile({
      name: displayName.trim(),
      status: about.trim(),
      avatar: avatarSrc || currentUser?.avatar,
    })
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Profile" size="sm">
      <div className="flex flex-col items-center gap-5 py-2">
        {/* Avatar */}
        <div className="relative">
          <div
            className="cursor-pointer group"
            onClick={() => fileInputRef.current?.click()}
          >
            <Avatar src={avatarSrc} name={displayName || currentUser?.name} size="xl" />
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <FiCamera size={24} className="text-white" />
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
          />
        </div>

        {/* Name */}
        <div className="w-full">
          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
            Display name
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your name"
            className="w-full px-3 py-2 text-sm bg-gray-100 dark:bg-whatsapp-dark-input rounded-lg text-gray-800 dark:text-gray-200 placeholder-gray-400 outline-none focus:ring-2 focus:ring-whatsapp-teal/50 transition-all"
            maxLength={50}
          />
        </div>

        {/* About */}
        <div className="w-full">
          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
            About
          </label>
          <input
            type="text"
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full px-3 py-2 text-sm bg-gray-100 dark:bg-whatsapp-dark-input rounded-lg text-gray-800 dark:text-gray-200 placeholder-gray-400 outline-none focus:ring-2 focus:ring-whatsapp-teal/50 transition-all"
            maxLength={100}
          />
        </div>

        {/* Phone (read-only) */}
        <div className="w-full">
          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
            Phone
          </label>
          <div className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-black/20 rounded-lg text-gray-600 dark:text-gray-400 select-none">
            {currentUser?.phone || '+1 (555) 0000'}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 w-full pt-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-whatsapp-dark-hover rounded-lg hover:bg-gray-200 dark:hover:bg-whatsapp-dark-border transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!displayName.trim()}
            className={`flex-1 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors ${
              displayName.trim()
                ? 'bg-whatsapp-teal text-white hover:bg-whatsapp-teal-dark'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
            }`}
          >
            Save
          </button>
        </div>
      </div>
    </Modal>
  )
}
