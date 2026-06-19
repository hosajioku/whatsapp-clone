import { useState } from 'react'
import { FiUser } from 'react-icons/fi'

const sizeMap = { sm: 32, md: 40, lg: 56, xl: 96 }

const bgColors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  '#F0B27A', '#82E0AA', '#F1948A', '#85929E', '#73C6B6',
]

function getColor(name) {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return bgColors[Math.abs(hash) % bgColors.length]
}

export default function Avatar({ src, name = '?', size = 'md', isOnline, status }) {
  const [imgError, setImgError] = useState(false)
  const px = sizeMap[size]
  const dotSize = size === 'sm' ? 8 : size === 'md' ? 10 : size === 'lg' ? 13 : 18
  const dotBorder = size === 'sm' ? 1.5 : size === 'md' ? 2 : size === 'lg' ? 2.5 : 3
  const letter = name.charAt(0).toUpperCase()
  const showImg = src && !imgError

  return (
    <div
      className="relative inline-flex shrink-0"
      style={{ width: px, height: px }}
      title={status ? `${name} — ${status}` : name}
    >
      {showImg ? (
        <img
          src={src}
          alt={name}
          className="rounded-full object-cover w-full h-full"
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className="rounded-full flex items-center justify-center w-full h-full select-none"
          style={{ backgroundColor: getColor(name) }}
        >
          {size === 'xl' ? (
            <FiUser className="text-white" size={40} />
          ) : (
            <span
              className="font-semibold text-white leading-none"
              style={{ fontSize: px * 0.42 }}
            >
              {letter}
            </span>
          )}
        </div>
      )}
      {isOnline && (
        <span
          className="absolute bottom-0 right-0 rounded-full bg-white dark:bg-gray-800"
          style={{ width: dotSize + dotBorder * 2, height: dotSize + dotBorder * 2 }}
        >
          <span
            className="block rounded-full bg-[#25D366]"
            style={{ width: dotSize, height: dotSize, margin: dotBorder }}
          />
        </span>
      )}
    </div>
  )
}
