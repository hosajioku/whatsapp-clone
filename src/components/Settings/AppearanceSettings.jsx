import { useMemo } from 'react'
import { FiSun, FiMoon } from 'react-icons/fi'
import { useChat, useChatDispatch } from '../../context/ChatContext'
import Modal from '../UI/Modal'

const fontSizes = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
]

export default function AppearanceSettings({ isOpen, onClose }) {
  const { darkMode, wallpaper } = useChat()
  const dispatch = useChatDispatch()

  const toggleDarkMode = () => {
    dispatch({ type: 'SET_DARK_MODE', payload: !darkMode })
  }

  const wallpaperStyle = useMemo(() => {
    if (wallpaper && wallpaper !== '/default-wallpaper.jpg') {
      return { backgroundImage: `url(${wallpaper})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    }
    return {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    }
  }, [wallpaper])

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Appearance" size="sm">
      <div className="flex flex-col gap-6 py-2">
        {/* Dark mode toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {darkMode ? (
              <FiMoon size={20} className="text-whatsapp-teal" />
            ) : (
              <FiSun size={20} className="text-gray-500" />
            )}
            <div>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                Dark mode
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                {darkMode ? 'On' : 'Off'}
              </p>
            </div>
          </div>
          <button
            onClick={toggleDarkMode}
            className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
              darkMode ? 'bg-whatsapp-teal' : 'bg-gray-300 dark:bg-gray-600'
            }`}
          >
            <div
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                darkMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 dark:border-whatsapp-dark-border" />

        {/* Font size */}
        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Font size
          </p>
          <div className="flex gap-2">
            {fontSizes.map(fs => (
              <button
                key={fs.value}
                className="flex-1 px-3 py-2 text-sm rounded-lg border transition-colors cursor-default
                  border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500
                  bg-gray-50 dark:bg-whatsapp-dark-hover"
              >
                {fs.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-2">
            Changing font size is not yet available
          </p>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 dark:border-whatsapp-dark-border" />

        {/* Accent color */}
        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Accent color
          </p>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#25D366] border-2 border-white dark:border-gray-700 shadow-sm" />
            <span className="text-sm text-gray-600 dark:text-gray-400">WhatsApp Green</span>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 dark:border-whatsapp-dark-border" />

        {/* Wallpaper preview */}
        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Wallpaper
          </p>
          <div
            className="w-full h-24 rounded-xl overflow-hidden shadow-inner"
            style={wallpaperStyle}
          >
            <div className="w-full h-full bg-black/10 flex items-center justify-center">
              <span className="text-xs text-white/70 font-medium bg-black/30 px-3 py-1 rounded-full">
                Current wallpaper
              </span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}
