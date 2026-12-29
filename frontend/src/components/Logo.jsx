import logo from '../assets/logo.png'
import light from '../assets/logo-light.png'

// On dark surfaces the navy parts of the logo are shown in white
export default function Logo({ className = 'size-11', onDark }) {
  const size = `shrink-0 ${className}`
  if (onDark) return <img src={light} alt="" className={size} />
  return (
    <>
      <img src={logo} alt="" className={`${size} [.dark_&]:hidden`} />
      <img src={light} alt="" className={`hidden ${size} [.dark_&]:block`} />
    </>
  )
}
