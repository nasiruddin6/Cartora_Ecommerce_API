// Lucide no longer ships brand icons, so the social logos are drawn here.
const PATHS_BY_NAME = {
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
    </g>
  ),
  Facebook: <path d="M14 22v-8h3l.6-4H14V7.6c0-1.2.5-2 2.100-2H18V2.200C17.500 2.100 16.500 2 15.400 2 12.300 2 10 3.900 10 7.200V10H7v4h3v8z" />,
  TikTok: <path d="M16.500 2h-3.600v13.300a2.700 2.700 0 1 1-2.700-2.700c.3 0 .5 0 .8.1V9a6.400 6.400 0 1 0 5.500 6.300V8.600a8 8 0 0 0 4.500 1.400V6.400a4.500 4.500 0 0 1-4.500-4.400z" />,
  LinkedIn: <path d="M3 9h4v12H3zM5 3a2.200 2.200 0 1 1 0 4.400A2.200 2.200 0 0 1 5 3zM9.500 9h3.800v1.700c.6-1 1.900-2 3.800-2 3.500 0 4.400 2.200 4.400 5.300v7h-4v-6.300c0-1.500-.1-3.200-2-3.200s-2 1.500-2 3.100V21h-4z" />,
  WhatsApp: (
    <>
      <path d="M12 3a9 9 0 0 0-7.700 13.600L3 21l4.500-1.200A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M9.300 7.500c-.3-.6-.9-.5-1.300 0-1.600 2 .3 5 2 6.600 1.800 1.600 4.500 2.900 6 1.300.5-.6.5-1.100 0-1.400l-1.600-.8c-.4-.2-.7 0-1 .4-.3.400-.6.5-1 .3-1.200-.5-2.200-1.500-2.800-2.600-.2-.4 0-.6.3-.9.300-.400.4-.6.2-1z" />
    </>
  ),
}

export default function SocialIcon({ name, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {PATHS_BY_NAME[name]}
    </svg>
  )
}
