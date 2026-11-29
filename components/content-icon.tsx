import {
  BotIcon,
  BugIcon,
  CloudRainIcon,
  CoinsIcon,
  FileCodeIcon,
  GraduationCapIcon,
  HandCoinsIcon,
  HourglassIcon,
  KeyIcon,
  PenLineIcon,
  SatelliteIcon,
  ShieldAlertIcon,
  SmartphoneIcon,
  UsersIcon,
  VaultIcon,
  type LucideIcon,
} from "lucide-react";

import type { ContentIconName } from "@/lib/chapter-content";

export const CONTENT_ICONS: Record<ContentIconName, { icon: LucideIcon }> = {
  "file-code": { icon: FileCodeIcon },
  vault: { icon: VaultIcon },
  satellite: { icon: SatelliteIcon },
  "shield-alert": { icon: ShieldAlertIcon },
  bot: { icon: BotIcon },
  "graduation-cap": { icon: GraduationCapIcon },
  smartphone: { icon: SmartphoneIcon },
  coins: { icon: CoinsIcon },
  hourglass: { icon: HourglassIcon },
  "cloud-rain": { icon: CloudRainIcon },
  "hand-coins": { icon: HandCoinsIcon },
  bug: { icon: BugIcon },
  users: { icon: UsersIcon },
  key: { icon: KeyIcon },
  "pen-line": { icon: PenLineIcon },
};
