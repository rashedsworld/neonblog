const Icon = ({ children, size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>{children}</svg>
);
export const Pulse = () => (
  <Icon size={32} stroke="url(#pulse)" strokeWidth="2.2">
    <defs><linearGradient id="pulse" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="24" y2="0"><stop stopColor="#22d3ee" /><stop offset="1" stopColor="#d946ef" /></linearGradient></defs>
    <path d="M1 12h4l3-8 5 16 3-11 2 3h5" />
  </Icon>
);
export const Search = () => <Icon><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Icon>;
export const Plus = () => <Icon><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></Icon>;
export const User = () => <Icon><circle cx="12" cy="9" r="4" /><path d="M5 20c1.5-4 12.500-4 14 0" /></Icon>;
export const Bell = () => <Icon><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" /></Icon>;
export const Sun = () => <Icon size={14}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19" /></Icon>;
export const Drop = () => <Icon><path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z" fill="currentColor" /></Icon>;
export const Clock = () => <Icon><circle cx="12" cy="13" r="7" /><path d="M12 9v4l2 2M5 3 2 6M19 3l3 3" /></Icon>;
export const Shoe = () => <Icon><path d="M3 9l4 1 3-3 3 5 7 2c1.500.500 1.500 4 0 4H3z" /></Icon>;
