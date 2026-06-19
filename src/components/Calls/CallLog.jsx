import { useMemo } from 'react'
import { FiPhoneIncoming, FiPhoneOutgoing, FiPhoneMissed } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useChat } from '../../context/ChatContext'
import Avatar from '../UI/Avatar'
import { isToday, isYesterday, formatTime, formatDuration, getRelativeTime } from '../../utils/timeUtils'

const callIcons = {
  incoming: { icon: FiPhoneIncoming, color: 'text-whatsapp-green' },
  outgoing: { icon: FiPhoneOutgoing, color: 'text-[#00A884]' },
  missed: { icon: FiPhoneMissed, color: 'text-red-500' },
}

function getDateGroup(date) {
  const d = new Date(date)
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return 'Previous'
}

export default function CallLog() {
  const { currentUser, allUsers } = useAuth()
  const { callLogs } = useChat()

  const userCallLogs = useMemo(() => {
    return callLogs.filter(call => call.userId === currentUser?.id)
  }, [callLogs, currentUser])

  const groupedCalls = useMemo(() => {
    const sorted = [...userCallLogs].sort(
      (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    )
    const groups = {}
    sorted.forEach(call => {
      const group = getDateGroup(call.timestamp)
      if (!groups[group]) groups[group] = []
      groups[group].push(call)
    })
    return groups
  }, [userCallLogs])

  const getContactName = (contactId) => {
    const user = allUsers.find(u => u.id === contactId)
    return user?.name || 'Unknown'
  }

  const getContactAvatar = (contactId) => {
    const user = allUsers.find(u => u.id === contactId)
    return user?.avatar || null
  }

  const getContactOnline = (contactId) => {
    const user = allUsers.find(u => u.id === contactId)
    return user?.isOnline || false
  }

  const groupOrder = ['Today', 'Yesterday', 'Previous']

  if (userCallLogs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-whatsapp-dark-hover flex items-center justify-center mb-4">
          <FiPhoneOutgoing size={28} className="text-gray-400 dark:text-gray-500" />
        </div>
        <p className="text-sm text-gray-400 dark:text-gray-500">
          No call logs
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          Your call history will appear here
        </p>
      </div>
    )
  }

  return (
    <div className="divide-y divide-gray-100 dark:divide-whatsapp-dark-border">
      {groupOrder.map(group => {
        const calls = groupedCalls[group]
        if (!calls || calls.length === 0) return null

        return (
          <div key={group}>
            <div className="px-4 py-2 bg-gray-50 dark:bg-black/20">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {group}
              </p>
            </div>
            {calls.map(call => {
              const Icon = callIcons[call.type]?.icon || FiPhoneMissed
              const iconColor = callIcons[call.type]?.color || 'text-gray-500'
              const isMissed = call.type === 'missed'
              const name = getContactName(call.contactId)
              const avatar = getContactAvatar(call.contactId)
              const isOnline = getContactOnline(call.contactId)

              return (
                <button
                  key={call.id}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-whatsapp-dark-hover transition-colors text-left"
                >
                  <div className="shrink-0">
                    <Avatar src={avatar} name={name} size="md" isOnline={isOnline} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm truncate ${
                        isMissed
                          ? 'font-semibold text-red-500'
                          : 'font-medium text-gray-900 dark:text-gray-100'
                      }`}>
                        {name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Icon size={14} className={`${iconColor} shrink-0`} />
                      <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {call.callType === 'video' ? 'Video call' : 'Audio call'}
                        {call.duration > 0 && ` \u00B7 ${formatDuration(call.duration)}`}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <span className="text-[11px] text-gray-400 dark:text-gray-500 whitespace-nowrap">
                      {getRelativeTime(call.timestamp)}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
