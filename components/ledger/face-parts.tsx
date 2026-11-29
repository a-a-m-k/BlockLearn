import type {
  FaceGaze,
  FaceMood,
  FacePalette,
  FaceVariant,
} from "./face-types";

export function Eyes({ mood, gaze }: { mood: FaceMood; gaze: FaceGaze }) {
  const pupilX = gaze.x * 1.35;
  const pupilY = gaze.y * 1.1;

  if (mood === "happy") {
    return (
      <g
        fill="none"
        stroke="#111318"
        strokeLinecap="round"
        strokeWidth="2.25"
      >
        <path d="M21 31.5c1.6-2 4.4-2 6 0" />
        <path d="M37 31.5c1.6-2 4.4-2 6 0" />
      </g>
    );
  }

  return (
    <g>
      <ellipse cx="24" cy="31" rx="4.2" ry="4.6" fill="#f8fafc" />
      <ellipse cx="40" cy="31" rx="4.2" ry="4.6" fill="#f8fafc" />
      <g
        transform={`translate(${pupilX} ${pupilY})`}
        className="transition-transform duration-300 motion-reduce:transition-none"
      >
        <circle cx="24" cy="31.4" r="2.05" fill="#111318" />
        <circle cx="40" cy="31.4" r="2.05" fill="#111318" />
        <circle cx="23.35" cy="30.7" r="0.65" fill="#f8fafc" />
        <circle cx="39.35" cy="30.7" r="0.65" fill="#f8fafc" />
      </g>
    </g>
  );
}

export function HairBack({
  variant,
  palette,
}: {
  variant: FaceVariant;
  palette: FacePalette;
}) {
  switch (variant) {
    case "short":
      return (
        <path
          d="M12 25C12 12 21 5 33 5c12.5 0 20 7.5 20 21v22H11.5l.5-23Z"
          fill={palette.hairShade}
        />
      );
    case "spiky":
      return (
        <>
          <circle cx="15" cy="19" r="8" fill={palette.hairShade} />
          <circle cx="49" cy="19" r="8" fill={palette.hairShade} />
          <path
            d="M13 28C13 13.5 21 7 32 7s19 6.5 19 21v17H13V28Z"
            fill={palette.hairShade}
          />
        </>
      );
    case "beard":
      return (
        <path
          d="M15 25C15 12.5 22.5 7 32 7c10.5 0 17 6.5 17 18v9H15v-9Z"
          fill={palette.hairShade}
        />
      );
    case "mustache":
      return (
        <path
          d="M15 25C15 13 22 7 32 7s17 6 17 18v7H15v-7Z"
          fill={palette.hairShade}
        />
      );
    case "bun":
      return (
        <>
          <circle cx="32" cy="8" r="7" fill={palette.hairShade} />
          <path
            d="M14 28C14 16 21 10 32 10s18 6 18 18v24H14V28Z"
            fill={palette.hairShade}
          />
        </>
      );
    case "curly":
      return (
        <>
          <circle cx="14" cy="22" r="8" fill={palette.hairShade} />
          <circle cx="50" cy="22" r="8" fill={palette.hairShade} />
          <circle cx="20" cy="10" r="7" fill={palette.hairShade} />
          <circle cx="32" cy="6" r="7.5" fill={palette.hairShade} />
          <circle cx="44" cy="10" r="7" fill={palette.hairShade} />
        </>
      );
    case "buzz":
      return (
        <path
          d="M18 26C18 16 24 11 32 11s14 5 14 15v4H18v-4Z"
          fill={palette.hairShade}
        />
      );
    case "long":
      return (
        <path
          d="M12 26C12 14 20 6 32 6s20 8 20 20v28c-4 2-8 3-12 3h-16c-4 0-8-1-12-3V26Z"
          fill={palette.hairShade}
        />
      );
  }
}

export function HairFront({
  variant,
  palette,
}: {
  variant: FaceVariant;
  palette: FacePalette;
}) {
  switch (variant) {
    case "short":
      return (
        <>
          <path
            d="M13 28C13 13 21 7 33 7c8.5 0 15 4.5 18 12-8.5-.5-16.5-4-22-8.5C26 17 21.5 22 13 24v4Z"
            fill={palette.hair}
          />
          <path
            d="M13 24c3.5-1 6.5-2.8 9-5.2V48h-9V24Zm30-6c3 1 5.5 1.4 8 1.5V48h-8V18Z"
            fill={palette.hair}
          />
          <path
            d="M22 18.8c2.7-2.6 4.7-5.5 6.2-8.7"
            fill="none"
            stroke={palette.hairShade}
            strokeLinecap="round"
            strokeWidth="2"
          />
        </>
      );
    case "spiky":
      return (
        <>
          <circle cx="15" cy="17" r="6.5" fill={palette.hair} />
          <circle cx="49" cy="17" r="6.5" fill={palette.hair} />
          <path
            d="M14 26C14 14 21.5 8 32 8c9.5 0 17 5 18 16-7-1-13.2-4-18-9-4.2 4.8-10.2 8.5-18 11Z"
            fill={palette.hair}
          />
          <path
            d="M16 16c0-3 2-5 5-6m22 6c0-3-2-5-5-6"
            fill="none"
            stroke={palette.hairShade}
            strokeLinecap="round"
            strokeWidth="2"
          />
        </>
      );
    case "beard":
      return (
        <>
          <path
            d="M16 24c1-11 7-16 16-16 9.5 0 15 5.5 16 16-6.5-1-12-3.8-16-8-4 4.3-9.3 7-16 8Z"
            fill={palette.hair}
          />
          <path
            d="m20 13 3-3 2.5 3 3.5-4 3 4 3.5-4 3 4 3-2 2.5 4"
            fill="none"
            stroke={palette.hairShade}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </>
      );
    case "mustache":
      return (
        <>
          <path
            d="M16 24C17 13 23 8 32 8c8 0 13.5 4 16 12-8.5.8-15.2-1-20-5.5-2.2 4.5-6.2 7.8-12 9.5Z"
            fill={palette.hair}
          />
          <path
            d="M28 14.5c5.5 2.8 11.5 4 18 3.3"
            fill="none"
            stroke={palette.hairShade}
            strokeLinecap="round"
            strokeWidth="2"
          />
        </>
      );
    case "bun":
      return (
        <>
          <circle cx="32" cy="6.5" r="5.5" fill={palette.hair} />
          <path
            d="M15 26C15 15 22 9 32 9s17 6 17 17c-6-1.2-11-4-17-8.5C26 21 21 24.5 15 26Z"
            fill={palette.hair}
          />
          <path
            d="M27 8.5c1.6 2 3.2 3 5 3s3.4-1 5-3"
            fill="none"
            stroke={palette.hairShade}
            strokeLinecap="round"
            strokeWidth="1.6"
          />
        </>
      );
    case "curly":
      return (
        <>
          <circle cx="14" cy="20" r="6.2" fill={palette.hair} />
          <circle cx="50" cy="20" r="6.2" fill={palette.hair} />
          <circle cx="20" cy="9" r="5.4" fill={palette.hair} />
          <circle cx="32" cy="5.5" r="5.8" fill={palette.hair} />
          <circle cx="44" cy="9" r="5.4" fill={palette.hair} />
          <circle cx="24" cy="16" r="4.2" fill={palette.hair} />
          <circle cx="40" cy="16" r="4.2" fill={palette.hair} />
        </>
      );
    case "buzz":
      return (
        <path
          d="M19 24c1-8 6-13 13-13s12 5 13 13c-4.2-.6-8.2-1.6-13-3.2-4.8 1.6-8.8 2.6-13 3.2Z"
          fill={palette.hair}
        />
      );
    case "long":
      return (
        <>
          <path
            d="M13 24c1-11 7-16 13-16 2.2 0 4 .6 5.5 1.8C27 18 21 23 13 26v28l-4 1.2V24Z"
            fill={palette.hair}
          />
          <path
            d="M51 24c-1-11-7-16-13-16-2.2 0-4 .6-5.5 1.8C37 18 43 23 51 26v28l4 1.2V24Z"
            fill={palette.hair}
          />
          <path
            d="M20 20c4-7 8.2-9.5 12-9.5s8 2.5 12 9.5c-4-2.2-8-3.2-12-3.2s-8 1-12 3.2Z"
            fill={palette.hair}
          />
          <path
            d="M24 16.5c2.6-2.4 5.2-3.6 8-3.6"
            fill="none"
            stroke={palette.hairShade}
            strokeLinecap="round"
            strokeWidth="1.8"
          />
        </>
      );
  }
}

export function Brows({
  mood,
  color,
}: {
  mood: FaceMood;
  color: string;
}) {
  const paths =
    mood === "angry"
      ? ["M20 26.5l7 2", "M37 28.5l7-2"]
      : mood === "disappointed"
        ? ["M20 28l7-2", "M37 26l7 2"]
        : ["M20 26.5c2-1 5-1 7 0", "M37 26.5c2-1 5-1 7 0"];

  return (
    <g
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeWidth="2.2"
    >
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </g>
  );
}

export function Nose({ color }: { color: string }) {
  return (
    <path
      d="M32 32.5 30.8 37h2.4"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
  );
}

export function FacialHair({
  variant,
  color,
}: {
  variant: FaceVariant;
  color: string;
}) {
  if (variant === "mustache") {
    return (
      <path
        d="M24.5 39.5c3.5-2 6-1.2 7.5.8 1.5-2 4-2.8 7.5-.8-1 3.3-5.5 4.2-7.5 1.7-2 2.5-6.5 1.6-7.5-1.7Z"
        fill={color}
      />
    );
  }

  if (variant === "beard") {
    return (
      <path
        d="M19 38c2.5 3 5 4.5 7.5 5v-3c3.8 2.2 7.2 2.2 11 0v3c2.7-.5 5.2-2.2 7.5-5v7c-1 7-6.5 11-13 11s-12-4-13-11v-7Z"
        fill={color}
        opacity="0.92"
      />
    );
  }

  if (variant === "buzz") {
    return (
      <g fill={color} opacity="0.7">
        <circle cx="24" cy="40.5" r="0.7" />
        <circle cx="27.2" cy="41.6" r="0.7" />
        <circle cx="30.4" cy="42.2" r="0.7" />
        <circle cx="33.6" cy="42.2" r="0.7" />
        <circle cx="36.8" cy="41.6" r="0.7" />
        <circle cx="40" cy="40.5" r="0.7" />
      </g>
    );
  }

  return null;
}

export function Mouth({ mood, color }: { mood: FaceMood; color: string }) {
  const path =
    mood === "happy"
      ? "M26 41c1.5 4 10.5 4 12 0"
      : mood === "disappointed"
        ? "M27 45c2-3 8-3 10 0"
        : mood === "angry"
          ? "M27 44c2.5-2 7.5-2 10 0"
          : "M28 42.5h8";

  return (
    <path
      d={path}
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeWidth={mood === "happy" ? 2.4 : 2}
    />
  );
}
