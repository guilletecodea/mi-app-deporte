import Svg, { Circle, Path } from "react-native-svg";

import { colors } from "@/theme";

type Shape = { d?: string; circle?: [cx: number, cy: number, r: number]; fill?: boolean };

/** Iconos propios de trazo (24×24). Un solo estilo en toda la app. */
const ICONS = {
  home: [{ d: "M3.5 10.5 12 3.5l8.5 7V20a.5.5 0 0 1-.5.5h-5v-6h-6v6H4a.5.5 0 0 1-.5-.5z" }],
  train: [{ d: "M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11" }],
  library: [{ d: "M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3zM5 16.5a3 3 0 0 1 3-3h11" }],
  progress: [{ d: "M4 20h16M7 16v-4M12 16V6M17 16v-7" }],
  settings: [
    { d: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" },
    { circle: [15, 6, 2] },
    { circle: [9, 12, 2] },
    { circle: [17, 18, 2] },
  ],
  plus: [{ d: "M12 5v14M5 12h14" }],
  check: [{ d: "M5 12.5l4.5 4.5L19 7.5" }],
  close: [{ d: "M6.5 6.5l11 11M17.5 6.5l-11 11" }],
  "chevron-right": [{ d: "M9.5 6l6 6-6 6" }],
  "chevron-left": [{ d: "M14.5 6l-6 6 6 6" }],
  "chevron-down": [{ d: "M6 9.5l6 6 6-6" }],
  "chevron-up": [{ d: "M6 14.5l6-6 6 6" }],
  timer: [{ circle: [12, 13, 8] }, { d: "M12 9v4l2.5 2.5M9.5 2.5h5" }],
  pause: [{ d: "M9 6v12M15 6v12" }],
  play: [{ d: "M8 5.5l11 6.5-11 6.5z" }],
  trash: [{ d: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" }],
  search: [{ circle: [11, 11, 6.5] }, { d: "M20 20l-4.3-4.3" }],
  star: [{ d: "M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9l-5.25 2.7 1-5.8L3.5 9.7l5.9-.9z" }],
  more: [
    { circle: [5.5, 12, 1.6], fill: true },
    { circle: [12, 12, 1.6], fill: true },
    { circle: [18.5, 12, 1.6], fill: true },
  ],
  "arrow-up": [{ d: "M12 19V5M6 11l6-6 6 6" }],
  "arrow-down": [{ d: "M12 5v14M6 13l6 6 6-6" }],
  copy: [{ d: "M9 9h11v11H9zM5.5 15H4V4h11v1.5" }],
  edit: [{ d: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4" }],
  link: [
    {
      d: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    },
  ],
  swap: [{ d: "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" }],
  scale: [{ d: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8.5 9.5a5 5 0 0 1 7 0M12 9.5l1.5-2" }],
  calendar: [{ d: "M4 6h16v14H4zM4 10.5h16M8 3.5v4M16 3.5v4" }],
  trophy: [{ d: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8 20.5h8M10 17h4" }],
  video: [{ circle: [12, 12, 9] }, { d: "M10 8.5l5 3.5-5 3.5z" }],
  history: [{ d: "M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5M3.5 3.5v5h5M12 7.5V12l3 2" }],
  share: [{ d: "M12 15V3.5M7.5 8l4.5-4.5L16.5 8M5 13v7h14v-7" }],
  import: [{ d: "M12 3.5V15M7.5 10.5 12 15l4.5-4.5M5 13v7h14v-7" }],
  note: [{ d: "M5.5 3.5h13v17h-13zM9 8.5h6M9 12h6M9 15.5h3.5" }],
  flag: [{ d: "M5 21V4M5 4h12l-2 4 2 4H5" }],
} satisfies Record<string, Shape[]>;

export type IconName = keyof typeof ICONS;

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  /** Rellena las formas cerradas (p. ej. estrella de favorito). */
  filled?: boolean;
  strokeWidth?: number;
};

export function Icon({ name, size = 24, color = colors.text, filled = false, strokeWidth = 1.9 }: IconProps) {
  const shapes: Shape[] = ICONS[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" pointerEvents="none">
      {shapes.map((shape, i) => {
        const fill = shape.fill || filled ? color : "none";
        if (shape.circle) {
          const [cx, cy, r] = shape.circle;
          return (
            <Circle key={i} cx={cx} cy={cy} r={r} stroke={color} strokeWidth={strokeWidth} fill={fill} />
          );
        }
        return (
          <Path
            key={i}
            d={shape.d}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={fill}
          />
        );
      })}
    </Svg>
  );
}
