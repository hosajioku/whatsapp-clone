const variantStyles = {
  primary: 'bg-[#25D366]',
  gray: 'bg-[#8696A0]',
}

export default function Badge({ count = 0, variant = 'primary' }) {
  if (count <= 0) return null

  const display = count > 99 ? '99+' : count

  return (
    <span
      className={`absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center text-white text-[11px] font-bold leading-none select-none ${variantStyles[variant]}`}
    >
      {display}
    </span>
  )
}
