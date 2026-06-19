import { FiSearch, FiX, FiFilter } from 'react-icons/fi'
import { useChat, useChatDispatch } from '../../context/ChatContext'

export default function SearchBar() {
  const { searchQuery } = useChat()
  const dispatch = useChatDispatch()

  const handleChange = (e) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: e.target.value })
  }

  const handleClear = () => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: '' })
  }

  return (
    <div className="px-3 py-2 bg-white dark:bg-whatsapp-dark-sidebar">
      <div className="flex items-center gap-2 bg-gray-100 dark:bg-whatsapp-dark-input rounded-lg px-3 py-1.5 transition-colors duration-150 focus-within:bg-white dark:focus-within:bg-whatsapp-dark-input focus-within:ring-2 focus-within:ring-whatsapp-teal/30">
        <FiSearch className="text-gray-400 dark:text-gray-500 shrink-0" size={18} />
        <input
          type="text"
          value={searchQuery}
          onChange={handleChange}
          placeholder="Search or start new chat"
          className="flex-1 bg-transparent outline-none text-sm text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
        />
        {searchQuery && (
          <button onClick={handleClear} className="p-0.5 hover:bg-gray-200 dark:hover:bg-whatsapp-dark-hover rounded-full transition-colors">
            <FiX className="text-gray-400 dark:text-gray-500" size={16} />
          </button>
        )}
        <FiFilter className="text-gray-400 dark:text-gray-500 shrink-0" size={18} />
      </div>
    </div>
  )
}
