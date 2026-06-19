import { FaWhatsapp } from 'react-icons/fa'

export default function EmptyChat() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-whatsapp-bg dark:bg-whatsapp-dark-chat p-8 select-none">
      <div className="text-center max-w-sm">
        <div className="mb-6 inline-flex items-center justify-center">
          <FaWhatsapp size={80} className="text-whatsapp-teal opacity-40 dark:opacity-30" />
        </div>
        <h1 className="text-2xl font-light text-gray-500 dark:text-gray-400 mb-2">
          WhatsApp Clone
        </h1>
        <p className="text-sm text-gray-400 dark:text-gray-500 leading-relaxed">
          Send and receive messages, make calls, share media and statuses.
        </p>
        <div className="mt-8 flex items-center gap-1 justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-whatsapp-teal opacity-60 animate-pulse" />
          <span className="w-1.5 h-1.5 rounded-full bg-whatsapp-teal opacity-40 animate-pulse" style={{ animationDelay: '0.2s' }} />
          <span className="w-1.5 h-1.5 rounded-full bg-whatsapp-teal opacity-20 animate-pulse" style={{ animationDelay: '0.4s' }} />
        </div>
      </div>
      <p className="absolute bottom-8 text-[11px] text-gray-400 dark:text-gray-600">
        Your messages are end-to-end encrypted
      </p>
    </div>
  )
}
