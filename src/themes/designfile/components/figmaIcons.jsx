import React from 'react';

/* Thin line icons drawn on a 24px grid, matching the weight of the current Figma UI */
const Svg = ({ size = 24, sw = 1, children, ...rest }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={sw}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...rest}
  >
    {children}
  </svg>
);

export const FigmaMark = (p) => (
  <Svg sw={1.1} {...p}>
    <path d="M12 4.5H9.25a2.5 2.5 0 0 0 0 5H12zM12 4.5h2.75a2.5 2.5 0 0 1 0 5H12zM12 9.5H9.25a2.5 2.5 0 0 0 0 5H12zM12 14.5H9.25A2.5 2.5 0 1 0 12 17z" />
    <circle cx="14.5" cy="12" r="2.5" />
  </Svg>
);
export const FileIcon = (p) => (
  <Svg {...p}><path d="M7.5 5.5h5.5l4 4v8a1 1 0 0 1-1 1H7.5a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1zM13 5.5v3a1 1 0 0 0 1 1h3" /></Svg>
);
export const AssetsIcon = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="6.5" /><path d="M12 9.25L14.75 12 12 14.75 9.25 12z" /></Svg>
);
export const VariablesIcon = (p) => (
  <Svg {...p}><path d="M12 5l6 3.5v7L12 19l-6-3.5v-7z" /><circle cx="12" cy="12" r="2.25" /></Svg>
);
export const SidebarIcon = (p) => (
  <Svg {...p}><rect x="4.5" y="6.5" width="15" height="11" rx="2" /><path d="M9.5 6.5v11" /></Svg>
);
export const CollapseLayersIcon = (p) => (
  <Svg {...p}><path d="M6 8h7M6 12h7M6 16h7M16 6.5l2 2 2-2M16 17.5l2-2 2 2" /></Svg>
);
export const ChevronIcon = ({ size = 16, ...p }) => (
  <Svg size={size} sw={1.5} {...p}><path d="M8.5 10.5l3.5 3.5 3.5-3.5" /></Svg>
);
export const CaretRightIcon = ({ size = 16, ...p }) => (
  <Svg size={size} sw={1.5} {...p}><path d="M10.5 8.5L14 12l-3.5 3.5" /></Svg>
);
export const CheckIcon = ({ size = 16, ...p }) => (
  <Svg size={size} sw={1.75} {...p}><path d="M7 12.5l3.5 3.5L17.5 9" /></Svg>
);
export const SearchIcon = (p) => (
  <Svg {...p}><circle cx="11" cy="11" r="4.5" /><path d="M14.5 14.5L18 18" /></Svg>
);
export const CloseIcon = ({ size = 16, ...p }) => (
  <Svg size={size} sw={1.5} {...p}><path d="M7 7l10 10M17 7L7 17" /></Svg>
);
export const PlayIcon = (p) => (
  <Svg {...p}><path d="M8 6.6v10.8a.6.6 0 0 0 .92.5l8.4-5.4a.6.6 0 0 0 0-1L8.92 6.1A.6.6 0 0 0 8 6.6z" /></Svg>
);
export const DownloadIcon = (p) => (
  <Svg sw={1.25} {...p}><path d="M12 5.5v9M8.5 11l3.5 3.5 3.5-3.5M6 18.5h12" /></Svg>
);

/* Toolbar */
export const MoveIcon = (p) => (
  <Svg {...p}><path d="M5.6 6.3l3.9 12.1a.5.5 0 0 0 .94.04l2.1-4.9a1 1 0 0 1 .52-.52l4.9-2.1a.5.5 0 0 0-.04-.94L6.2 5.7a.5.5 0 0 0-.6.6z" /></Svg>
);
export const HandIcon = (p) => (
  <Svg {...p}><path d="M8.5 12.5V7.25a1.25 1.25 0 0 1 2.5 0V11M11 10.5V5.75a1.25 1.25 0 0 1 2.5 0V11M13.5 7.25a1.25 1.25 0 0 1 2.5 0V11.5M16 9.25a1.25 1.25 0 0 1 2.5 0V14a5 5 0 0 1-5 5h-1.2a5 5 0 0 1-4-2l-3-4.1a1.2 1.2 0 0 1 1.9-1.5l1.3 1.6" /></Svg>
);
export const FrameIcon = (p) => (
  <Svg {...p}><path d="M8.5 5.5v13M15.5 5.5v13M5.5 8.5h13M5.5 15.5h13" /></Svg>
);
export const RectIcon = (p) => (
  <Svg {...p}><rect x="6" y="6" width="12" height="12" rx="1" /></Svg>
);
export const PenIcon = (p) => (
  <Svg {...p}><path d="M5.5 5.5l2 8.2a2 2 0 0 0 1.2 1.4l4.2 1.6 1.8 1.8 3.8-3.8-1.8-1.8-1.6-4.2a2 2 0 0 0-1.4-1.2zM5.5 5.5l5 5" /><circle cx="11.6" cy="11.6" r="1.5" /></Svg>
);
export const TextIcon = (p) => (
  <Svg {...p}><path d="M6 8V6h12v2M12 6v12.5M9.5 18.5h5" /></Svg>
);
export const CommentIcon = (p) => (
  <Svg {...p}><path d="M12 5.5a6.5 6.5 0 1 1 0 13H6a.5.5 0 0 1-.5-.5v-6A6.5 6.5 0 0 1 12 5.5z" /></Svg>
);
export const ActionsIcon = (p) => (
  <Svg {...p}><path d="M10.5 6.5c.4 3.2 1.8 4.6 5 5-3.2.4-4.6 1.8-5 5-.4-3.2-1.8-4.6-5-5 3.2-.4 4.6-1.8 5-5z" /><circle cx="17" cy="6.5" r="1.5" /><path d="M17 15.5v4M15 17.5h4" /></Svg>
);
export const DevIcon = (p) => (
  <Svg {...p}><path d="M8 8.5L4.5 12 8 15.5M16 8.5l3.5 3.5-3.5 3.5M13.25 7.5l-2.5 9" /></Svg>
);

/* Layers */
export const ComponentIcon = ({ size = 16, ...p }) => (
  <Svg size={size} sw={1.4} {...p}><path d="M12 4l2.75 2.75L12 9.5 9.25 6.75zM12 14.5l2.75 2.75L12 20l-2.75-2.75zM6.75 9.25L9.5 12l-2.75 2.75L4 12zM17.25 9.25L20 12l-2.75 2.75L14.5 12z" /></Svg>
);
export const EyeIcon = ({ size = 16, ...p }) => (
  <Svg size={size} sw={1.4} {...p}><path d="M4 12s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5z" /><circle cx="12" cy="12" r="2" /></Svg>
);
export const EyeOffIcon = ({ size = 16, ...p }) => (
  <Svg size={size} sw={1.4} {...p}><path d="M4.5 10.5c1.6 2.2 4.3 3.5 7.5 3.5s5.900-1.300 7.500-3.500M8 13.400L7 16M16 13.400l1 2.600M12 14v3" /></Svg>
);
export const LockIcon = ({ size = 16, ...p }) => (
  <Svg size={size} sw={1.4} {...p}><rect x="7" y="11" width="10" height="7" rx="1" /><path d="M9 11V9a3 3 0 0 1 6 0v2" /></Svg>
);
export const UnlockIcon = ({ size = 16, ...p }) => (
  <Svg size={size} sw={1.4} {...p}><rect x="7" y="11" width="10" height="7" rx="1" /><path d="M9 11V8.500a3 3 0 0 1 5.800-1" /></Svg>
);

export const LayerIcon = ({ type }) => {
  if (type === 'component') return <ComponentIcon />;
  if (type === 'text') return <TextIcon size={16} sw={1.4} />;
  if (type === 'vector') return <PenIcon size={16} sw={1.4} />;
  return <FrameIcon size={16} sw={1.4} />;
};
