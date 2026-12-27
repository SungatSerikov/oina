function Icon({ children, filled = false }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const HeartIcon = ({ filled }) => (
  <Icon filled={filled}>
    <path d="M12 20s-7.500-4.600-9.300-9C1.300 7.500 3.500 4.500 6.800 4.500c2.200 0 4 1.200 5.200 3 1.200-1.800 3-3 5.200-3 3.300 0 5.500 3 4.100 6.500-1.800 4.400-9.300 9-9.300 9Z" />
  </Icon>
);

export const SearchIcon = () => (
  <Icon>
    <circle cx="11" cy="11" r="6.500" />
    <path d="m16 16 4.500 4.500" />
  </Icon>
);

export const CloseIcon = () => (
  <Icon>
    <path d="m6 6 12 12M18 6 6 18" />
  </Icon>
);

export const UserIcon = () => (
  <Icon>
    <circle cx="12" cy="8.500" r="4" />
    <path d="M4.500 20c.8-3.700 3.800-5.500 7.500-5.500s6.700 1.800 7.500 5.500" />
  </Icon>
);

export const SunIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400" />
  </Icon>
);

export const MoonIcon = () => (
  <Icon>
    <path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z" />
  </Icon>
);

export const CameraIcon = () => (
  <Icon>
    <path d="M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2.500h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500Z" />
    <circle cx="12" cy="13" r="3.500" />
  </Icon>
);

export const BackIcon = () => (
  <Icon>
    <path d="M14.500 5.500 8 12l6.500 6.500" />
  </Icon>
);

export const LogoMark = () => (
  <svg viewBox="0 0 44 44" aria-hidden="true">
    <path fill="var(--buy)" d="M13 6h18a13 13 0 0 1 13 13v6a13 13 0 0 1-13 13H13A13 13 0 0 1 0 25v-6A13 13 0 0 1 13 6Z" />
    <path fill="var(--on-buy)" d="M17 14.800c0-1.500 1.700-2.500 3-1.700l12 7.200a2 2 0 0 1 0 3.400l-12 7.200c-1.300.8-3-.2-3-1.700Z" />
    <circle fill="var(--on-buy)" cx="9.500" cy="22" r="2.800" />
  </svg>
);

export const CartIcon = () => (
  <Icon>
    <path d="M3.500 5h2.200l2.100 9.600a1.500 1.500 0 0 0 1.500 1.200h7.900a1.500 1.500 0 0 0 1.500-1.200L20.300 8H6.400" />
    <circle cx="10" cy="19.300" r="1.200" />
    <circle cx="16.500" cy="19.300" r="1.200" />
  </Icon>
);

export const CheckIcon = () => (
  <Icon>
    <path d="m5 12.500 4.500 4.500L19 7.500" />
  </Icon>
);

export const ShelfIcon = () => (
  <Icon>
    <path d="M4 4.500h4v13H4ZM8 6.500h3.500v11H8ZM13.200 6.900l3.500-.9 2.900 11-3.500.9ZM3 20.500h18" />
  </Icon>
);

export const StoreIcon = () => (
  <Icon>
    <path d="M7.500 7h9a5.500 5.500 0 0 1 5.400 6.500l-.6 3a2.500 2.500 0 0 1-4.300 1.200L15.500 16h-7L7 17.700a2.500 2.500 0 0 1-4.300-1.200l-.6-3A5.500 5.500 0 0 1 7.500 7ZM8 10v3M6.500 11.500h3M15.500 10.500h.01M17.500 12.500h.01" />
  </Icon>
);

export const GridIcon = () => (
  <Icon>
    <path d="M4.500 4.500h6v6h-6ZM13.500 4.500h6v6h-6ZM4.500 13.500h6v6h-6ZM13.500 13.500h6v6h-6Z" />
  </Icon>
);

export const PauseIcon = () => (
  <Icon>
    <path d="M9 6v12M15 6v12" />
  </Icon>
);

export const PlayIcon = () => (
  <Icon filled>
    <path d="M8 6.200v11.600L17.500 12Z" />
  </Icon>
);

export const NextIcon = () => (
  <Icon>
    <path d="m9.500 5.500 6.500 6.500-6.500 6.500" />
  </Icon>
);

export const LikeIcon = ({ filled }) => (
  <Icon filled={filled}>
    <path d="M7.500 10.500 11.300 4c1.600 0 2.600 1.200 2.300 2.800L13 9.500h4.900a1.800 1.800 0 0 1 1.800 2.200l-1.300 6a1.800 1.800 0 0 1-1.800 1.400H7.500ZM7.500 19.100H5a1 1 0 0 1-1-1v-6.600a1 1 0 0 1 1-1h2.500" />
  </Icon>
);

export const DislikeIcon = ({ filled }) => (
  <span className="flip">
    <LikeIcon filled={filled} />
  </span>
);

export const EditIcon = () => (
  <Icon>
    <path d="m5 19 .9-3.900L16.200 4.800a1.500 1.500 0 0 1 2.100 0l.9.9a1.500 1.500 0 0 1 0 2.100L8.900 18.100Z" />
  </Icon>
);
