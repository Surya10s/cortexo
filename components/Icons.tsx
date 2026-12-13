// Small inline icon set (stroke icons, 24px grid). Decorative by default: aria-hidden.
type P = { className?: string };
const base = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
export const HeartIcon = ({ className, filled }: P & { filled?: boolean }) => (
  <svg {...base} className={className} fill={filled ? "currentColor" : "none"}><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.8 8 3.6 5 6.8 5c2 0 3.5 1.1 5.2 3 1.7-1.9 3.2-3 5.2-3 3.2 0 5 3 4 6.1-1.7 4.8-9.2 9.4-9.2 9.4z" /></svg>
);
export const ShareIcon = ({ className }: P) => (<svg {...base} className={className}><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6" /></svg>);
export const SearchIcon = ({ className }: P) => (<svg {...base} className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>);
export const BagIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>);
export const MenuIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const CloseIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const ChevronIcon = ({ className }: P) => (<svg {...base} className={className}><path d="m6 9 6 6 6-6" /></svg>);
export const CheckIcon = ({ className }: P) => (<svg {...base} className={className}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
export const TruckIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7.5" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></svg>);
export const ShieldIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3z" /><path d="m9 12 2 2 4-4" /></svg>);
export const ReturnIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M4 9h11a5 5 0 0 1 0 10H8" /><path d="m8 5-4 4 4 4" /></svg>);
export const LockIcon = ({ className }: P) => (<svg {...base} className={className}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>);
export const FilterIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M4 6h16M7 12h10M10 18h4" /></svg>);
export const PlayIcon = ({ className }: P) => (<svg {...base} className={className} fill="currentColor"><path d="M8 5v14l11-7z" /></svg>);
export const WhatsAppIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M4 20l1.2-4.2A8 8 0 1 1 8.3 18.8L4 20z" /><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 .7c-.8-.4-1.6-1.2-2-2l.7-1-1-2L9 9z" /></svg>);
