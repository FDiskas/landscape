import type { ReactNode, SVGProps } from "react";

function Icon({ children, ...props }: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const LogoIcon = () => (
  <Icon width={26} height={26} strokeWidth={1.6}>
    <path d="M2 19 9 8l4 6 3-4 6 9Z" />
    <circle cx="17" cy="5.5" r="2" />
  </Icon>
);

export const PlusIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

export const EyeIcon = () => (
  <Icon>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);

export const HeadsetIcon = () => (
  <Icon>
    <path d="M3 9.5A2.5 2.5 0 0 1 5.5 7h13A2.5 2.5 0 0 1 21 9.5v5a2.5 2.5 0 0 1-2.5 2.5H16l-2.2-2.6a2.4 2.4 0 0 0-3.6 0L8 17H5.5A2.5 2.5 0 0 1 3 14.5Z" />
  </Icon>
);

export const SunIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Icon>
);

export const ResetIcon = () => (
  <Icon>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </Icon>
);

export const CameraIcon = () => (
  <Icon>
    <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6H8l1.5-2h5L16 6h2.5A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z" />
    <circle cx="12" cy="13" r="3.5" />
  </Icon>
);

export const ExpandIcon = () => (
  <Icon>
    <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" />
  </Icon>
);

export const HideIcon = () => (
  <Icon>
    <path d="M3 3l18 18" />
    <path d="M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
  </Icon>
);

export const DiceIcon = () => (
  <Icon>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
    <circle cx="8.5" cy="8.5" r="1" fill="currentColor" />
    <circle cx="15.5" cy="15.5" r="1" fill="currentColor" />
    <circle cx="15.5" cy="8.5" r="1" fill="currentColor" />
    <circle cx="8.5" cy="15.5" r="1" fill="currentColor" />
    <circle cx="12" cy="12" r="1" fill="currentColor" />
  </Icon>
);

export const SlidersIcon = () => (
  <Icon>
    <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
    <circle cx="16" cy="6" r="2" />
    <circle cx="10" cy="12" r="2" />
    <circle cx="18" cy="18" r="2" />
  </Icon>
);

export const DownloadIcon = () => (
  <Icon>
    <path d="M12 4v11M7 10l5 5 5-5" />
    <path d="M4 19h16" />
  </Icon>
);

export const ChevronIcon = () => (
  <Icon width={14} height={14}>
    <path d="m6 15 6-6 6 6" />
  </Icon>
);

export const CloseIcon = () => (
  <Icon width={16} height={16}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icon>
);

export const PlayIcon = () => (
  <Icon>
    <path d="M7 4.5v15l12.5-7.5Z" fill="currentColor" />
  </Icon>
);

export const SkipIcon = () => (
  <Icon>
    <path d="M5 4.5v15l10.5-7.5Z" fill="currentColor" />
    <path d="M19 5v14" strokeWidth={2.6} />
  </Icon>
);

export const PauseIcon = () => (
  <Icon>
    <path d="M8 5v14M16 5v14" strokeWidth={2.6} />
  </Icon>
);

export const ShareIcon = () => (
  <Icon>
    <circle cx="18" cy="5.5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="18.5" r="2.5" />
    <path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1" />
  </Icon>
);

export const LinkIcon = () => (
  <Icon>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" />
  </Icon>
);

export const InfoIcon = () => (
  <Icon width={14} height={14} strokeWidth={1.8}>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M12 16v-4.5" />
    <circle cx="12" cy="8" r="0.6" fill="currentColor" stroke="none" />
  </Icon>
);

/** Distinct minimal icons for each WMO cloud genus, sized for compact layer rows. */
export function CloudGenusIcon({ genus }: { readonly genus: string }) {
  switch (genus) {
    case "cirrus":
      return (
        <Icon width={16} height={16} strokeWidth={1.6}>
          <path d="M3 15c4-3 8-3 14-6 1.5-.8 3-1 4-1" />
          <path d="M5 10c3-2 7-2 11-4" />
        </Icon>
      );
    case "cirrocumulus":
      return (
        <Icon width={16} height={16} strokeWidth={1.6}>
          <path d="M3 10c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0" />
          <path d="M4 15c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0" />
        </Icon>
      );
    case "cirrostratus":
      return (
        <Icon width={16} height={16} strokeWidth={1.6}>
          <circle cx="12" cy="10" r="4.5" strokeDasharray="2 2" />
          <path d="M3 16h18" />
        </Icon>
      );
    case "altocumulus":
      return (
        <Icon width={16} height={16} strokeWidth={1.6}>
          <path d="M4 13a2.5 2.5 0 0 1 2.2-2.5 3 3 0 0 1 5.6 0A2.5 2.5 0 0 1 14 13Z" />
          <path d="M11 16a2 2 0 0 1 1.8-2 2.5 2.5 0 0 1 4.4 0A2 2 0 0 1 19 16Z" />
        </Icon>
      );
    case "altostratus":
      return (
        <Icon width={16} height={16} strokeWidth={1.6}>
          <path d="M3 9h18M5 13h14M3 17h18" />
        </Icon>
      );
    case "stratocumulus":
      return (
        <Icon width={16} height={16} strokeWidth={1.6}>
          <path d="M3 15a2.8 2.8 0 0 1 2.5-2.8 3.6 3.6 0 0 1 6.5-1.2 3.2 3.2 0 0 1 5.8 1.2A2.5 2.5 0 0 1 21 15Z" />
        </Icon>
      );
    case "stratus":
      return (
        <Icon width={16} height={16} strokeWidth={1.6}>
          <rect x="3" y="10" width="18" height="5" rx="2.5" />
        </Icon>
      );
    case "nimbostratus":
      return (
        <Icon width={16} height={16} strokeWidth={1.6}>
          <path d="M4 13a3 3 0 0 1 2.7-3 4 4 0 0 1 7.6-.8A3 3 0 0 1 20 13Z" />
          <path d="M8 16l-1 4M12 16l-1 4M16 16l-1 4" />
        </Icon>
      );
    case "cumulonimbus":
      return (
        <Icon width={16} height={16} strokeWidth={1.6}>
          <path d="M5 7h15l-2 3h-3v6H8v-6H5Z" />
          <path d="M11 16l-1.5 4M14 16l-1.5 4" />
        </Icon>
      );
    default:
      return (
        <Icon width={16} height={16} strokeWidth={1.6}>
          <path d="M5 17h14a3.5 3.5 0 0 0 .5-6.9A5 5 0 0 0 9.6 8.5 4 4 0 0 0 5 17Z" />
        </Icon>
      );
  }
}
