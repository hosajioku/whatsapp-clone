import { useState, useMemo, useCallback, useRef } from 'react'
import { FiCamera, FiCheck, FiChevronLeft, FiUsers } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useChat, useChatDispatch } from '../../context/ChatContext'
import Modal from '../UI/Modal'
import Avatar from '../UI/Avatar'

export default function CreateGroupModal({ isOpen, onClose }) {
  const { currentUser, allUsers } = useAuth()
  const { contacts } = useChat()
  const dispatch = useChatDispatch()
  const fileInputRef = useRef(null)

  const [step, setStep] = useState(1)
  const [groupName, setGroupName] = useState('')
  const [groupDescription, setGroupDescription] = useState('')
  const [selectedParticipants, setSelectedParticipants] = useState([])
  const [groupIcon, setGroupIcon] = useState(null)

  const myContacts = useMemo(() => {
    const contactIds = contacts[currentUser?.id] || []
    return contactIds
      .map(id => allUsers.find(u => u.id === id))
      .filter(Boolean)
  }, [contacts, currentUser, allUsers])

  const toggleParticipant = useCallback((userId) => {
    setSelectedParticipants(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }, [])

  const handleCreate = useCallback(() => {
    if (!groupName.trim() || selectedParticipants.length === 0) return

    const participantIds = [currentUser?.id, ...selectedParticipants]
    const conv = {
      id: `group_${Date.now()}`,
      participants: participantIds,
      isGroup: true,
      groupName: groupName.trim(),
      groupAvatar: groupIcon || `https://ui-avatars.com/api/?name=${encodeURIComponent(groupName.trim())}&background=random&color=fff&size=128`,
      groupDescription: groupDescription.trim(),
      lastMessage: null,
      unreadCount: 0,
      pinned: false,
      muted: false,
      mutedUntil: null,
      archived: false,
      typing: [],
      createdAt: new Date().toISOString(),
    }

    dispatch({ type: 'CREATE_GROUP', payload: { conversation: conv } })

    setStep(1)
    setGroupName('')
    setGroupDescription('')
    setSelectedParticipants([])
    setGroupIcon(null)
    onClose()
  }, [groupName, groupDescription, selectedParticipants, groupIcon, currentUser, dispatch, onClose])

  const handleClose = useCallback(() => {
    setStep(1)
    setGroupName('')
    setGroupDescription('')
    setSelectedParticipants([])
    setGroupIcon(null)
    onClose()
  }, [onClose])

  const handleIconUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setGroupIcon(ev.target?.result || null)
    }
    reader.readAsDataURL(file)
  }

  const title = step === 1 ? 'New group' : 'Add participants'

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} size="sm">
      <div className="flex flex-col gap-4 py-2">
        {step === 1 && (
          <>
            {/* Group icon */}
            <div className="flex flex-col items-center gap-3">
              <div className="relative">
                <div
                  className="cursor-pointer group"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {groupIcon ? (
                    <img
                      src={groupIcon}
                      alt="Group"
                      className="w-20 h-20 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-whatsapp-dark-hover flex items-center justify-center">
                      <FiUsers size={32} className="text-gray-400 dark:text-gray-500" />
                    </div>
                  )}
                  <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <FiCamera size={22} className="text-white" />
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleIconUpload}
                  className="hidden"
                />
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                Group icon
              </p>
            </div>

            {/* Group name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Group name
              </label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Enter group name"
                className="w-full px-3 py-2 text-sm bg-gray-100 dark:bg-whatsapp-dark-input rounded-lg text-gray-800 dark:text-gray-200 placeholder-gray-400 outline-none focus:ring-2 focus:ring-whatsapp-teal/50 transition-all"
                maxLength={50}
                autoFocus
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Description (optional)
              </label>
              <textarea
                value={groupDescription}
                onChange={(e) => setGroupDescription(e.target.value)}
                placeholder="Describe the group purpose"
                rows={2}
                className="w-full px-3 py-2 text-sm bg-gray-100 dark:bg-whatsapp-dark-input rounded-lg text-gray-800 dark:text-gray-200 placeholder-gray-400 outline-none focus:ring-2 focus:ring-whatsapp-teal/50 transition-all resize-none"
                maxLength={200}
              />
            </div>

            {/* Next */}
            <button
              onClick={() => setStep(2)}
              disabled={!groupName.trim()}
              className={`w-full py-2.5 text-sm font-semibold rounded-lg transition-colors ${
                groupName.trim()
                  ? 'bg-whatsapp-teal text-white hover:bg-whatsapp-teal-dark'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
              }`}
            >
              Next
            </button>
          </>
        )}

        {step === 2 && (
          <>
            {/* Participants count */}
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {selectedParticipants.length} participant{selectedParticipants.length !== 1 ? 's' : ''} selected
            </p>

            {/* Participant list */}
            <div className="flex flex-col max-h-60 overflow-y-auto -mx-2 px-2">
              {myContacts.map(contact => {
                const isSelected = selectedParticipants.includes(contact.id)
                return (
                  <button
                    key={contact.id}
                    onClick={() => toggleParticipant(contact.id)}
                    className="flex items-center gap-3 px-2 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-whatsapp-dark-hover transition-colors"
                  >
                    <Avatar
                      src={contact.avatar}
                      name={contact.name}
                      size="sm"
                      isOnline={contact.isOnline}
                    />
                    <span className="flex-1 text-sm text-gray-800 dark:text-gray-200 text-left truncate">
                      {contact.name}
                    </span>
                    <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-whatsapp-teal border-whatsapp-teal'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}>
                      {isSelected && <FiCheck size={12} className="text-white" />}
                    </span>
                  </button>
                )
              })}

              {myContacts.length === 0 && (
                <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">
                  No contacts available
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-whatsapp-dark-hover rounded-lg hover:bg-gray-200 dark:hover:bg-whatsapp-dark-border transition-colors flex items-center justify-center gap-1"
              >
                <FiChevronLeft size={16} />
                Back
              </button>
              <button
                onClick={handleCreate}
                disabled={selectedParticipants.length === 0}
                className={`flex-1 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors ${
                  selectedParticipants.length > 0
                    ? 'bg-whatsapp-teal text-white hover:bg-whatsapp-teal-dark'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                }`}
              >
                Create
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}
