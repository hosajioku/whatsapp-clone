import { useState, useMemo, useCallback } from 'react'
import { FiSearch, FiCheck } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useChat, useChatDispatch } from '../../context/ChatContext'
import Modal from '../UI/Modal'
import Avatar from '../UI/Avatar'

export default function ForwardModal({ isOpen, onClose, message }) {
  const { currentUser, allUsers } = useAuth()
  const { conversations } = useChat()
  const dispatch = useChatDispatch()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState([])

  const contacts = useMemo(() => {
    return allUsers.filter(u => u.id !== currentUser?.id)
  }, [allUsers, currentUser])

  const filteredContacts = useMemo(() => {
    if (!search.trim()) return contacts
    const q = search.toLowerCase().trim()
    return contacts.filter(c => c.name.toLowerCase().includes(q))
  }, [contacts, search])

  const toggleContact = useCallback((userId) => {
    setSelected(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }, [])

  const handleForward = useCallback(() => {
    if (selected.length === 0 || !message) return

    selected.forEach(userId => {
      const existingConv = conversations.find(c =>
        !c.isGroup &&
        c.participants.includes(currentUser?.id) &&
        c.participants.includes(userId)
      )

      const conversationId = existingConv?.id || `conv_${Date.now()}_${userId}`

      dispatch({
        type: 'SEND_MESSAGE',
        payload: {
          conversationId,
          message: {
            id: `fwd_${Date.now()}_${userId}`,
            conversationId,
            senderId: currentUser?.id,
            text: message.text || '',
            type: message.type || 'text',
            fileUrl: message.fileUrl || null,
            fileName: message.fileName || null,
            fileSize: message.fileSize || null,
            timestamp: new Date().toISOString(),
            status: 'sent',
            replyTo: null,
            reactions: [],
            starred: false,
            deleted: false,
          },
          currentUserId: currentUser?.id,
        },
      })
    })

    setSelected([])
    setSearch('')
    onClose()
  }, [selected, message, conversations, currentUser, dispatch, onClose])

  const handleClose = useCallback(() => {
    setSelected([])
    setSearch('')
    onClose()
  }, [onClose])

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Forward message" size="sm">
      <div className="flex flex-col gap-3">
        <div className="relative">
          <FiSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts"
            className="w-full pl-9 pr-3 py-2 text-sm bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:ring-2 focus:ring-whatsapp-teal/50 transition-all"
            autoFocus
          />
        </div>

        <div className="flex flex-col max-h-60 overflow-y-auto -mx-2 px-2">
          {filteredContacts.map(contact => {
            const isSelected = selected.includes(contact.id)
            return (
              <button
                key={contact.id}
                onClick={() => toggleContact(contact.id)}
                className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <span className="shrink-0">
                  <Avatar src={contact.avatar} name={contact.name} size="sm" isOnline={contact.isOnline} />
                </span>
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

          {filteredContacts.length === 0 && (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">
              No contacts found
            </p>
          )}
        </div>

        <button
          onClick={handleForward}
          disabled={selected.length === 0}
          className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors ${
            selected.length > 0
              ? 'bg-whatsapp-teal text-white hover:bg-whatsapp-teal-dark'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
          }`}
        >
          Forward {selected.length > 0 ? `(${selected.length})` : ''}
        </button>
      </div>
    </Modal>
  )
}
