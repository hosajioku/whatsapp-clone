import { useMemo } from 'react'
import { FiUserPlus, FiLogOut, FiShield } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useChat } from '../../context/ChatContext'
import Modal from '../UI/Modal'
import Avatar from '../UI/Avatar'
import { formatDate } from '../../utils/timeUtils'

export default function GroupInfo({ isOpen, onClose, conversation }) {
  const { currentUser, allUsers } = useAuth()

  const adminId = conversation?.participants?.[0]

  const members = useMemo(() => {
    if (!conversation) return []
    return conversation.participants.map(id => {
      const user = allUsers.find(u => u.id === id)
      return {
        id,
        name: user?.name || 'Unknown',
        avatar: user?.avatar || null,
        isOnline: user?.isOnline || false,
        isAdmin: id === adminId,
        isCurrentUser: id === currentUser?.id,
      }
    })
  }, [conversation, allUsers, adminId, currentUser])

  if (!conversation) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Group info" size="sm">
      <div className="flex flex-col items-center gap-4 py-2">
        {/* Group avatar */}
        <Avatar
          src={conversation.groupAvatar}
          name={conversation.groupName || 'Group'}
          size="xl"
        />

        {/* Group name */}
        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 text-center">
          {conversation.groupName || 'Unnamed Group'}
        </p>

        {/* Group description */}
        {conversation.groupDescription && (
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center -mt-2">
            {conversation.groupDescription}
          </p>
        )}

        {/* Created info */}
        <div className="w-full text-center">
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Created on {formatDate(conversation.createdAt || new Date().toISOString())}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
            {members.length} participant{members.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Divider */}
        <div className="w-full border-t border-gray-100 dark:border-whatsapp-dark-border" />

        {/* Members header */}
        <div className="w-full flex items-center justify-between">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Members
          </p>
          <button className="flex items-center gap-1 text-sm text-whatsapp-teal hover:underline">
            <FiUserPlus size={14} />
            Add
          </button>
        </div>

        {/* Member list */}
        <div className="w-full flex flex-col -mx-2 px-2 max-h-60 overflow-y-auto">
          {members.map(member => (
            <div
              key={member.id}
              className="flex items-center gap-3 px-2 py-2.5 rounded-lg"
            >
              <Avatar
                src={member.avatar}
                name={member.name}
                size="sm"
                isOnline={member.isOnline}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`text-sm truncate ${
                    member.isCurrentUser
                      ? 'font-semibold text-whatsapp-teal'
                      : 'text-gray-800 dark:text-gray-200'
                  }`}>
                    {member.name}
                  </span>
                  {member.isCurrentUser && (
                    <span className="text-[10px] text-whatsapp-teal font-medium">
                      (You)
                    </span>
                  )}
                </div>
              </div>
              {member.isAdmin && (
                <span className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500 shrink-0">
                  <FiShield size={12} />
                  Admin
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="w-full border-t border-gray-100 dark:border-whatsapp-dark-border" />

        {/* Exit group */}
        <button
          onClick={onClose}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
        >
          <FiLogOut size={16} />
          Exit group
        </button>
      </div>
    </Modal>
  )
}
