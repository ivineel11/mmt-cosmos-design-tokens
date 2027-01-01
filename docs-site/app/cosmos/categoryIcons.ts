import {
  Blend,
  CircleDashed,
  Clock3,
  Layers,
  MoveHorizontal,
  Palette,
  Shapes,
  Type,
  type LucideIcon,
} from "lucide-react";

export const categoryIcons: Record<string, LucideIcon> = {
  Colours: Palette,
  Typography: Type,
  Spacing: MoveHorizontal,
  Shape: Shapes,
  "Icon sizes": CircleDashed,
  Opacity: Blend,
  Shadows: Layers,
  Motion: Clock3,
};
