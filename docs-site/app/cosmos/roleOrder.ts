import { roles } from "@/data/cosmos/colourGroups.json";

const feedback = ["info", "success", "caution", "danger"];

// Compare one part at a time so every variant of a colour stays together.
// A shorter key (the resting state) precedes its hover and pressed states.
const parts = [
  "hover",
  "pressed",
  "primary",
  "secondary",
  "tertiary",
  "placeholder",
  "neutral",
  "strong",
  "subtle",
  "subtler",
  "subtlest",
  "focus",
  "link",
  "brand",
  ...feedback,
  "disabled",
  "on",
];

export function roleHeading(role: string, key: string) {
  const words = key.split("-");
  // Match the sorting precedence for combinations such as brand-inverse.
  if (words.includes("inverse")) return "Inverse";
  if (words.includes("disabled")) return "Disabled";
  if (words.includes("link")) return "Links";
  if (words.includes("brand")) return "Brand";

  const intent = feedback.find((part) => words.includes(part));
  if (!intent) return role === "border" ? "Default and focus" : "Default";
  // These roles have only one or two tokens for most feedback colours.
  if (role === "surface" || role === "border") return "Feedback";
  return intent[0].toUpperCase() + intent.slice(1);
}

function order(key: string) {
  // text-on-brand belongs with the brand text, after text-brand and its states.
  const words = key.replace(/-on-(?:surface-)?([a-z]+)/, "-$1-on").split("-");
  // Inverse can appear before a state or after an intent. Give it the
  // same position in every role, then repeat the regular order within it.
  return [
    Number(words.includes("inverse")),
    Number(words.includes("disabled")),
    ...words
      .filter((word) => word !== "inverse")
      .map((word) => {
        const rank = parts.indexOf(word);
        return rank < 0 ? parts.length : rank;
      }),
  ];
}

function compareRoleTokens(a: { key: string }, b: { key: string }) {
  const left = order(a.key);
  const right = order(b.key);
  for (let i = 0; i < Math.min(left.length, right.length); i++) {
    if (left[i] !== right[i]) return left[i] - right[i];
  }
  return left.length - right.length || a.key.localeCompare(b.key);
}

export const colourRoles = roles
  .map((group) => ({
    ...group,
    title: group.id === "other" ? "Transparent" : group.title,
    tokens: [...group.tokens].sort(compareRoleTokens),
  }))
  .sort((a, b) => Number(b.id === "text") - Number(a.id === "text"));
