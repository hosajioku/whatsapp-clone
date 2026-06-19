import { FiCheck } from 'react-icons/fi'

export default function TickStatus({ status }) {
  const tickGray = '#8696A0'
  const tickBlue = '#53BDEB'

  if (status === 'sent') {
    return <FiCheck size={16} color={tickGray} />
  }

  if (status === 'delivered') {
    return (
      <span className="relative inline-flex">
        <FiCheck size={16} color={tickGray} className="absolute -left-[3px]" />
        <FiCheck size={16} color={tickGray} className="relative left-[3px]" />
      </span>
    )
  }

  if (status === 'read') {
    return (
      <span className="relative inline-flex">
        <FiCheck size={16} color={tickBlue} className="absolute -left-[3px]" />
        <FiCheck size={16} color={tickBlue} className="relative left-[3px]" />
      </span>
    )
  }

  return null
}
