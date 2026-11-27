/** Símbolo "Q aceptada": aro de la Q cuya cola es un check. */
export const QLogo: React.FC<{ size?: number; ring?: string; check?: string; bg?: string }> = ({
  size = 32,
  ring = '#D7F26B',
  check = '#D7F26B',
  bg = 'transparent',
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" fill={bg} />
    <path d="M24.4 18.4A10 10 0 1 0 20 23.7" fill="none" stroke={ring} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M15.5 19.5l4 4 7.5-8.5" fill="none" stroke={check} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
