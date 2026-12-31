import type { ComponentName } from "./directory";
import type { Guide } from "./Accessibility";
import { fieldGuides } from "./fieldGuides";
import { selectionGuides } from "./selectionGuides";
import { navigationGuides } from "./navigationGuides";
import { feedbackGuides } from "./feedbackGuides";

export const guides = {
  ...fieldGuides,
  ...selectionGuides,
  ...navigationGuides,
  ...feedbackGuides,
} satisfies Record<Exclude<ComponentName, "button">, Guide>;
