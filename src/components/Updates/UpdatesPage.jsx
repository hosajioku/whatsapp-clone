import { useState, useMemo } from 'react'
import { FiPlus, FiCamera, FiGlobe, FiChevronRight, FiCheck, FiSearch } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useChat, useChatDispatch } from '../../context/ChatContext'
import Avatar from '../UI/Avatar'
import { getRelativeTime } from '../../utils/timeUtils'
import StatusViewer from '../Status/StatusViewer'

export default function UpdatesPage() {
  const { currentUser, allUsers } = useAuth()
  const { statuses, channels } = useChat()
  const dispatch = useChatDispatch()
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

  const followedChannels = useMemo(() => {
    return channels.filter(c => c.followed)
  }, [channels])

  const exploreChannels = useMemo(() => {
    return channels.filter(c => !c.followed)
  }, [channels])

  const formatSubCount = (count) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
    return count.toString()
  }

  const handleToggleFollow = (channelId) => {
    dispatch({ type: 'FOLLOW_CHANNEL', payload: { channelId } })
  }

  if (statuses.length === 0 && channels.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-whatsapp-dark-hover flex items-center justify-center mb-4">
          <FiCamera size={28} className="text-gray-400 dark:text-gray-500" />
        </div>
        <p className="text-sm text-gray-400 dark:text-gray-500">
          No updates yet
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          Tap to add a status update or follow a channel
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="divide-y divide-gray-100 dark:divide-whatsapp-dark-border">
        {/* Status Section */}
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Status
            </p>
          </div>

          {/* My Status */}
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

          {/* Recent updates */}
          {recentUpdates.length > 0 && (
            <div className="mt-2">
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2 ml-2">
                Recent updates
              </p>
              {recentUpdates.map(userId => {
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
                      <div className="rounded-full p-0.5 bg-whatsapp-teal">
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
          )}

          {/* Viewed updates */}
          {viewedUpdates.length > 0 && (
            <div className="mt-2">
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2 ml-2">
                Viewed updates
              </p>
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
          )}
        </div>

        {/* Channels Section */}
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Channels
            </p>
            <button className="text-xs text-whatsapp-teal hover:underline font-medium">
              Find channels
            </button>
          </div>

          {/* Followed Channels */}
          {followedChannels.map(channel => {
            const latestUpdate = channel.updates[0]
            return (
              <button
                key={channel.id}
                className="flex items-start gap-3 w-full p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-whatsapp-dark-hover transition-colors text-left"
              >
                <div className="shrink-0 mt-0.5">
                  <div className="w-10 h-10 rounded-full bg-whatsapp-teal/10 dark:bg-whatsapp-teal/20 flex items-center justify-center">
                    <FiGlobe size={18} className="text-whatsapp-teal" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                      {channel.name}
                    </span>
                    {channel.verified && (
                      <FiCheck size={14} className="text-whatsapp-teal shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatSubCount(channel.subscribers)} followers
                  </p>
                  {latestUpdate && (
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                      {latestUpdate.text.length > 120
                        ? latestUpdate.text.slice(0, 120) + '...'
                        : latestUpdate.text}
                    </p>
                  )}
                  {latestUpdate && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                      {getRelativeTime(latestUpdate.timestamp)}
                    </p>
                  )}
                </div>
                <div className="shrink-0 mt-1">
                  <FiChevronRight size={16} className="text-gray-400" />
                </div>
              </button>
            )
          })}

          {/* Explore Channels */}
          {exploreChannels.length > 0 && (
            <>
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2 ml-2 mt-3">
                Explore more
              </p>
              {exploreChannels.map(channel => {
                const latestUpdate = channel.updates[0]
                return (
                  <div
                    key={channel.id}
                    className="flex items-start gap-3 w-full p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-whatsapp-dark-hover transition-colors group"
                  >
                    <div className="shrink-0 mt-0.5">
                      <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-whatsapp-dark-hover flex items-center justify-center">
                        <FiGlobe size={18} className="text-gray-400 dark:text-gray-500" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                          {channel.name}
                        </span>
                        {channel.verified && (
                          <FiCheck size={14} className="text-whatsapp-teal shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatSubCount(channel.subscribers)} followers
                      </p>
                      {latestUpdate && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-1">
                          {latestUpdate.text.length > 100
                            ? latestUpdate.text.slice(0, 100) + '...'
                            : latestUpdate.text}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleToggleFollow(channel.id)}
                      className="shrink-0 mt-1 px-3 py-1 text-xs font-semibold text-whatsapp-teal border border-whatsapp-teal rounded-full hover:bg-whatsapp-teal hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                    >
                      Follow
                    </button>
                  </div>
                )
              })}
            </>
          )}

          {followedChannels.length === 0 && exploreChannels.length === 0 && (
            <div className="flex flex-col items-center py-8 text-center">
              <FiSearch size={32} className="text-gray-300 dark:text-gray-600 mb-2" />
              <p className="text-sm text-gray-400 dark:text-gray-500">
                No channels yet
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Find channels to follow for updates
              </p>
            </div>
          )}
        </div>
      </div>

      {viewingUser && (
        <StatusViewer userId={viewingUser} onClose={() => setViewingUser(null)} />
      )}
    </>
  )
}
