import { useState, useMemo } from 'react'
import { FiPlus, FiCamera, FiUser } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useChat } from '../../context/ChatContext'
import Avatar from '../UI/Avatar'
import { formatTime, getRelativeTime } from '../../utils/timeUtils'
import StatusViewer from './StatusViewer'

export default function StatusList() {
  const { currentUser, allUsers } = useAuth()
  const { statuses } = useChat()
  const [viewingUser, setViewingUser] = useState(null)

  const getUser = (userId) => allUsers.find(u => u.id === userId) || null

  const userStatuses = useMemo(() => {
    const map = {}
    statuses.forEach(s => {
      if (!map[s.userId]) map[s.userId] = []
      map[s.userId].push(s)
    })
    Object.keys(map).forEach(key => {
      map[key].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    })
    return map
  }, [statuses])

  const myStatuses = userStatuses[currentUser?.id] || []
  const latestMyStatus = myStatuses.length > 0 ? myStatuses[0] : null

  const otherUserIds = Object.keys(userStatuses).filter(id => id !== currentUser?.id)

  const recentUpdates = useMemo(() => {
    return otherUserIds
      .filter(id => userStatuses[id].some(s => !s.viewed))
      .sort((a, b) => {
        const aTime = new Date(userStatuses[a][0].timestamp).getTime()
        const bTime = new Date(userStatuses[b][0].timestamp).getTime()
        return bTime - aTime
      })
  }, [otherUserIds, userStatuses])

  const viewedUpdates = useMemo(() => {
    return otherUserIds
      .filter(id => userStatuses[id].every(s => s.viewed))
      .sort((a, b) => {
        const aTime = new Date(userStatuses[a][0].timestamp).getTime()
        const bTime = new Date(userStatuses[b][0].timestamp).getTime()
        return bTime - aTime
      })
  }, [otherUserIds, userStatuses])

  if (statuses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-whatsapp-dark-hover flex items-center justify-center mb-4">
          <FiCamera size={28} className="text-gray-400 dark:text-gray-500" />
        </div>
        <p className="text-sm text-gray-400 dark:text-gray-500">
          No status updates yet
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          Tap to add a status update
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="divide-y divide-gray-100 dark:divide-whatsapp-dark-border">
        {/* My Status */}
        <div className="px-4 py-3">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
            Status
          </p>
          <button
            onClick={() => setViewingUser(currentUser?.id)}
            className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-whatsapp-dark-hover transition-colors"
          >
            <div className="relative shrink-0">
              <Avatar src={currentUser?.avatar} name={currentUser?.name} size="lg" />
              <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-whatsapp-teal rounded-full flex items-center justify-center border-2 border-white dark:border-whatsapp-dark-sidebar">
                <FiPlus size={12} className="text-white" />
              </div>
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                My status
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {latestMyStatus ? getRelativeTime(latestMyStatus.timestamp) : 'Tap to add status update'}
              </p>
            </div>
          </button>
        </div>

        {/* Recent updates */}
        {recentUpdates.length > 0 && (
          <div className="px-4 py-3">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              Recent updates
            </p>
            <div className="flex flex-col">
              {recentUpdates.map(userId => {
                const user = getUser(userId)
                const userStatusList = userStatuses[userId]
                const latest = userStatusList[0]
                const allViewed = userStatusList.every(s => s.viewed)
                return (
                  <button
                    key={userId}
                    onClick={() => setViewingUser(userId)}
                    className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-whatsapp-dark-hover transition-colors"
                  >
                    <div className="relative shrink-0">
                      <div className={`rounded-full p-0.5 ${allViewed ? 'bg-gray-300 dark:bg-gray-600' : 'bg-whatsapp-teal'}`}>
                        <div className="rounded-full bg-white dark:bg-whatsapp-dark-sidebar p-0.5">
                          <Avatar src={user?.avatar} name={user?.name} size="md" />
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {user?.name || 'Unknown'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {getRelativeTime(latest.timestamp)}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Viewed updates */}
        {viewedUpdates.length > 0 && (
          <div className="px-4 py-3">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              Viewed updates
            </p>
            <div className="flex flex-col">
              {viewedUpdates.map(userId => {
                const user = getUser(userId)
                const userStatusList = userStatuses[userId]
                const latest = userStatusList[0]
                return (
                  <button
                    key={userId}
                    onClick={() => setViewingUser(userId)}
                    className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-whatsapp-dark-hover transition-colors"
                  >
                    <div className="relative shrink-0">
                      <div className="rounded-full p-0.5 bg-gray-300 dark:bg-gray-600">
                        <div className="rounded-full bg-white dark:bg-whatsapp-dark-sidebar p-0.5">
                          <Avatar src={user?.avatar} name={user?.name} size="md" />
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-sm text-gray-700 dark:text-gray-300 truncate">
                        {user?.name || 'Unknown'}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 truncate">
                        {getRelativeTime(latest.timestamp)}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {viewingUser && (
        <StatusViewer userId={viewingUser} onClose={() => setViewingUser(null)} />
      )}
    </>
  )
}
