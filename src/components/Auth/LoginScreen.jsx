import { useState } from 'react'
import { FaWhatsapp } from 'react-icons/fa'
import { useAuth } from '../../context/AuthContext'
import Avatar from '../UI/Avatar'

export default function LoginScreen() {
  const { allUsers, login } = useAuth()
  const [hoveredId, setHoveredId] = useState(null)

  return (
    <div className="h-full w-full flex flex-col bg-white dark:bg-whatsapp-dark-bg">
      <div className="bg-whatsapp-teal h-48 sm:h-56 md:h-64 flex flex-col items-center justify-end pb-6 sm:pb-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white" />
          <div className="absolute -bottom-10 -left-10 w-60 h-60 rounded-full bg-white" />
        </div>
        <div className="flex flex-col items-center gap-3 relative z-10">
          <div className="bg-white/20 p-4 sm:p-5 rounded-full backdrop-blur-sm">
            <FaWhatsapp className="text-white" size={44} />
          </div>
          <h1 className="text-white text-2xl sm:text-3xl font-bold tracking-tight">
            WhatsApp Clone
          </h1>
          <p className="text-white/80 text-sm sm:text-base -mt-1">
            Choose a user to continue
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-whatsapp-dark-bg">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {allUsers.map((user) => (
              <button
                key={user.id}
                onClick={() => login(user.id)}
                onMouseEnter={() => setHoveredId(user.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`flex flex-col items-center gap-3 p-5 sm:p-6 rounded-xl bg-white dark:bg-whatsapp-dark-sidebar border border-gray-200 dark:border-whatsapp-dark-border transition-all duration-200 cursor-pointer text-left ${
                  hoveredId === user.id
                    ? 'scale-[1.02] shadow-lg shadow-black/10 dark:shadow-black/30'
                    : 'shadow-sm hover:shadow-md'
                }`}
              >
                <Avatar
                  src={user.avatar}
                  name={user.name}
                  size="xl"
                  isOnline={user.isOnline}
                  status={user.status}
                />
                <div className="text-center min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-gray-100 text-base truncate">
                    {user.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 truncate leading-relaxed">
                    {user.status || 'Hey there! I am using WhatsApp'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
