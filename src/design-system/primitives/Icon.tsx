import type { ReactElement, SVGProps } from "react";

/**
 * Interface icons. Simple 20×20 line glyphs drawn for NLTAG, stroked in currentColor.
 * Always decorative (aria-hidden); the control that contains one supplies the accessible name.
 */
export type IconName = "menu" | "close" | "pause" | "play" | "share" | "download" | "arrow-right" | "arrow-left"
  | "check" | "search" | "upload" | "warning" | "image" | "bold" | "italic" | "heading" | "list" | "quote" | "link"
  | "home" | "pencil" | "music" | "info" | "person" | "people" | "phone" | "mail" | "book" | "calendar" | "shield";

const paths: Record<IconName, ReactElement> = {
  menu: <path d="M3 6h14M3 10h14M3 14h14" />,
  close: <path d="M5 5l10 10M15 5L5 15" />,
  pause: <path d="M7 4.5v11M13 4.5v11" />,
  play: <path d="M6.5 4.5l9 5.5-9 5.5z" fill="currentColor" />,
  share: <path d="M10 3v9M6.5 6.5L10 3l3.5 3.5M4.5 11v4.5h11V11" />,
  download: <path d="M10 3v9M6.5 8.5L10 12l3.5-3.5M4.5 15.5h11" />,
  "arrow-right": <path d="M4 10h12M11.5 5.5L16 10l-4.5 4.5" />,
  "arrow-left": <path d="M16 10H4M8.5 5.5L4 10l4.5 4.5" />,
  check: <path d="M4 10.5l4 4 8-9" />,
  search: <path d="M9 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13.2 13.2L17 17" />,
  upload: <path d="M10 13V4M6.5 7.5L10 4l3.5 3.5M4 13v3h12v-3" />,
  warning: <path d="M10 3.5l7.5 13h-15zM10 8.5V12M10 14.2v.1" />,
  image: <path d="M3.5 4.5h13v11h-13zM3.5 13l3.5-3.5 3 3 2-2 4.5 4M12.5 8v.1" />,
  bold: <path d="M6 4h5a3 3 0 0 1 0 6H6zM6 10h5.8a3 3 0 0 1 0 6H6z" />,
  italic: <path d="M9 4h5M6 16h5M11.5 4l-3 12" />,
  heading: <path d="M5 4v12M15 4v12M5 10h10" />,
  list: <path d="M8 5.5h9M8 10h9M8 14.5h9M4 5.5v.1M4 10v.1M4 14.5v.1" />,
  quote: <path d="M4 6h5v5c0 2-1 3-3 3.5M11.500 6h5v5c0 2-1 3-3 3.5" />,
  home: <path d="M3.5 9L10 3.5 16.5 9v7.5h-4.500V12h-4v4.500H3.500z" />,
  pencil: <path d="M4 16l.8-3.300L13.500 4l2.500 2.500-8.700 8.700zM11.800 5.700l2.500 2.500" />,
  music: <path d="M7.500 14.500V5l8-1.500V13M7.500 14.500a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM15.500 13a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" />,
  info: <path d="M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM10 9.300v4.200M10 6.600v.1" />,
  person: <path d="M10 10a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM4 16.500c.5-2.700 2.800-4 6-4s5.500 1.300 6 4" />,
  people: <path d="M8 10a2.800 2.800 0 1 0 0-5.600A2.800 2.800 0 0 0 8 10zM2.800 15.800c.4-2.300 2.400-3.400 5.200-3.400s4.800 1.100 5.200 3.400M13 4.700a2.600 2.600 0 0 1 0 5M15 12.700c1.300.5 2.100 1.500 2.300 3.100" />,
  phone: <path d="M4.500 3.500h3l1.300 3.600-1.800 1.300a9 9 0 0 0 4.600 4.600l1.300-1.800 3.600 1.300v3a1 1 0 0 1-1 1A12 12 0 0 1 3.500 4.500a1 1 0 0 1 1-1z" />,
  mail: <path d="M3 5h14v10.500H3zM3.500 5.500L10 11l6.500-5.500" />,
  book: <path d="M10 5.500C8.500 4.300 6 4 3 4.200v10.900c3-.2 5.500.1 7 1.300 1.500-1.200 4-1.500 7-1.300V4.200c-3-.2-5.500.1-7 1.300zM10 5.500v10.900" />,
  calendar: <path d="M3.500 5h13v11.500h-13zM3.500 8.500h13M7 3v3.500M13 3v3.500" />,
  shield: <path d="M10 3l6 2.200v4.600c0 3.500-2.400 6-6 7.200-3.600-1.200-6-3.700-6-7.200V5.200zM7.500 10l1.800 1.800 3.300-3.600" />,
  link: <path d="M8.5 11.5a3 3 0 0 0 4.3 0l2.700-2.700a3 3 0 0 0-4.300-4.300l-1 1M11.500 8.500a3 3 0 0 0-4.300 0l-2.700 2.700a3 3 0 0 0 4.300 4.300l1-1" />,
};

export function Icon({ name, size = "default", ...rest }: { name: IconName; size?: "default" | "small" } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-size={size}
      className="ds-icon"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
