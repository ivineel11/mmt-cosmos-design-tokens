# Primitive → Semantic Mappings

[Cosmos](../README.md) / [Documentation](../README.md#documentation)

Generated from [tokens.json](../tokens/tokens.json) with `npm run docs:tokens`. Edit the source and regenerate this file.

Values use MakeMyTrip defaults. See [brand overrides](design-decisions.md#14-brands-makemytrip-mybiz-and-goibibo) for myBiz and Goibibo and the [inventory](token-inventory.md) for usage guidance.

[Color](#color-mappings) · [Expressive color](#expressive-color-mappings) · [Typeface](#typeface-mappings) · [Weight](#weight-mappings) · [Typography](#typography-mappings) · [Radius](#radius-mappings) · [Stroke](#stroke-mappings) · [Icon size](#icon-size-mappings) · [Space](#space-mappings) · [Opacity](#opacity-mappings) · [Shadow](#shadow-mappings) · [Motion](#motion-mappings)

## Color mappings

| Semantic | Primitive | Value |
| --- | --- | --- |
| `color.canvas` | `color.neutral.0` | #FFFFFF |
| `color.canvas-secondary` | `color.neutral.100` | #F5F5F5 |
| `color.surface` | `color.neutral.100` | #F5F5F5 |
| `color.surface-disabled` | `color.neutral.200` | #E5E5E5 |
| `color.surface-disabled-subtle` | `color.neutral.50` | #FAFAFA |
| `color.surface-secondary` | `color.neutral.0` | #FFFFFF |
| `color.surface-inverse` | `color.neutral.950` | #0A0A0A |
| `color.surface-inverse-secondary` | `color.neutral.800` | #262626 |
| `color.surface-brand` | `color.azure.50` | #EDFAFF |
| `color.surface-brand-secondary` | `color.azure.50` | #EDFAFF |
| `color.surface-info` | `color.azure.50` | #EDFAFF |
| `color.surface-success` | `color.green.50` | #F0FDF4 |
| `color.surface-caution` | `color.yellow.50` | #FEFCE8 |
| `color.surface-danger` | `color.red.50` | #FEF2F2 |
| `color.control` | `color.neutral.0` | #FFFFFF |
| `color.control-hover` | `color.neutral.100` | #F5F5F5 |
| `color.control-pressed` | `color.neutral.200` | #E5E5E5 |
| `color.control-pressed-subtle` | `color.neutral.100` | #F5F5F5 |
| `color.control-secondary` | `color.neutral.100` | #F5F5F5 |
| `color.control-secondary-hover` | `color.neutral.200` | #E5E5E5 |
| `color.control-secondary-pressed` | `color.neutral.300` | #D4D4D4 |
| `color.control-neutral` | `color.neutral.300` | #D4D4D4 |
| `color.control-neutral-hover` | `color.neutral.400` | #A1A1A1 |
| `color.control-neutral-pressed` | `color.neutral.500` | #737373 |
| `color.control-inverse` | `color.neutral.950` | #0A0A0A |
| `color.control-inverse-hover` | `color.neutral.900` | #171717 |
| `color.control-inverse-pressed` | `color.neutral.800` | #262626 |
| `color.control-inverse-disabled` | `color.neutral.800` | #262626 |
| `color.control-brand` | `color.azure.700` | #0088FF |
| `color.control-brand-hover` | `color.azure.800` | #0868C5 |
| `color.control-brand-pressed` | `color.azure.900` | #0D589B |
| `color.control-brand-subtlest` | `color.azure.50` | #EDFAFF |
| `color.control-brand-subtlest-hover` | `color.azure.100` | #D6F3FF |
| `color.control-brand-subtlest-pressed` | `color.azure.200` | #B5EAFF |
| `color.control-brand-subtle` | `color.azure.100` | #D6F3FF |
| `color.control-brand-subtle-hover` | `color.azure.200` | #B5EAFF |
| `color.control-brand-inverse` | `color.azure.400` | #48BBFF |
| `color.control-brand-secondary` | `color.azure.700` | #0088FF |
| `color.control-brand-secondary-hover` | `color.azure.800` | #0868C5 |
| `color.control-brand-secondary-pressed` | `color.azure.900` | #0D589B |
| `color.control-brand-secondary-subtlest` | `color.azure.50` | #EDFAFF |
| `color.control-brand-secondary-subtlest-hover` | `color.azure.100` | #D6F3FF |
| `color.control-brand-secondary-subtlest-pressed` | `color.azure.200` | #B5EAFF |
| `color.control-brand-secondary-subtle` | `color.azure.100` | #D6F3FF |
| `color.control-brand-secondary-subtle-hover` | `color.azure.200` | #B5EAFF |
| `color.control-brand-secondary-inverse` | `color.azure.400` | #48BBFF |
| `color.control-info` | `color.azure.700` | #0088FF |
| `color.control-info-hover` | `color.azure.800` | #0868C5 |
| `color.control-info-pressed` | `color.azure.900` | #0D589B |
| `color.control-info-subtlest` | `color.azure.50` | #EDFAFF |
| `color.control-info-subtlest-hover` | `color.azure.100` | #D6F3FF |
| `color.control-info-subtlest-pressed` | `color.azure.200` | #B5EAFF |
| `color.control-info-subtle` | `color.azure.100` | #D6F3FF |
| `color.control-success` | `color.green.700` | #008236 |
| `color.control-success-hover` | `color.green.800` | #016630 |
| `color.control-success-pressed` | `color.green.900` | #0D542B |
| `color.control-success-subtlest` | `color.green.50` | #F0FDF4 |
| `color.control-success-subtlest-hover` | `color.green.100` | #DCFCE7 |
| `color.control-success-subtlest-pressed` | `color.green.200` | #B9F8CF |
| `color.control-success-subtle` | `color.green.100` | #DCFCE7 |
| `color.control-caution` | `color.yellow.700` | #A65F00 |
| `color.control-caution-hover` | `color.yellow.800` | #894B00 |
| `color.control-caution-pressed` | `color.yellow.900` | #733E0A |
| `color.control-caution-subtlest` | `color.yellow.50` | #FEFCE8 |
| `color.control-caution-subtlest-hover` | `color.yellow.100` | #FEF9C2 |
| `color.control-caution-subtlest-pressed` | `color.yellow.200` | #FFF085 |
| `color.control-caution-subtle` | `color.yellow.100` | #FEF9C2 |
| `color.control-danger` | `color.red.700` | #C10007 |
| `color.control-danger-hover` | `color.red.600` | #E7000B |
| `color.control-danger-pressed` | `color.red.800` | #9F0712 |
| `color.control-danger-subtlest` | `color.red.50` | #FEF2F2 |
| `color.control-danger-subtlest-hover` | `color.red.100` | #FFE2E2 |
| `color.control-danger-subtlest-pressed` | `color.red.200` | #FFC9C9 |
| `color.control-danger-subtle` | `color.red.100` | #FFE2E2 |
| `color.control-danger-inverse` | `color.red.400` | #FF6467 |
| `color.control-disabled` | `color.neutral.200` | #E5E5E5 |
| `color.control-disabled-subtlest` | `color.neutral.50` | #FAFAFA |
| `color.control-disabled-subtle` | `color.neutral.100` | #F5F5F5 |
| `color.control-disabled-strong` | `color.neutral.300` | #D4D4D4 |
| `color.control-disabled-strongest` | `color.neutral.400` | #A1A1A1 |
| `color.text-disabled` | `color.neutral.400` | #A1A1A1 |
| `color.text-primary` | `color.neutral.950` | #0A0A0A |
| `color.text-secondary` | `color.neutral.600` | #525252 |
| `color.text-tertiary` | `color.neutral.500` | #737373 |
| `color.text-inverse` | `color.neutral.0` | #FFFFFF |
| `color.text-inverse-disabled` | `color.neutral.500` | #737373 |
| `color.text-inverse-secondary` | `color.neutral.400` | #A1A1A1 |
| `color.text-brand` | `color.azure.700` | #0088FF |
| `color.text-brand-hover` | `color.azure.600` | #0698FF |
| `color.text-brand-pressed` | `color.azure.800` | #0868C5 |
| `color.text-brand-inverse` | `color.azure.300` | #83DFFF |
| `color.text-brand-inverse-hover` | `color.azure.200` | #B5EAFF |
| `color.text-brand-inverse-pressed` | `color.azure.100` | #D6F3FF |
| `color.text-brand-secondary` | `color.azure.700` | #0088FF |
| `color.text-brand-secondary-hover` | `color.azure.600` | #0698FF |
| `color.text-brand-secondary-pressed` | `color.azure.800` | #0868C5 |
| `color.text-brand-secondary-inverse` | `color.azure.300` | #83DFFF |
| `color.text-brand-secondary-inverse-hover` | `color.azure.200` | #B5EAFF |
| `color.text-brand-secondary-inverse-pressed` | `color.azure.100` | #D6F3FF |
| `color.text-info` | `color.azure.700` | #0088FF |
| `color.text-success` | `color.green.700` | #008236 |
| `color.text-caution` | `color.yellow.700` | #A65F00 |
| `color.text-danger` | `color.red.700` | #C10007 |
| `color.text-danger-hover` | `color.red.600` | #E7000B |
| `color.text-danger-pressed` | `color.red.800` | #9F0712 |
| `color.text-danger-inverse` | `color.red.300` | #FFA2A2 |
| `color.text-danger-inverse-hover` | `color.red.200` | #FFC9C9 |
| `color.text-danger-inverse-pressed` | `color.red.100` | #FFE2E2 |
| `color.text-link` | `color.azure.800` | #0868C5 |
| `color.text-link-hover` | `color.azure.900` | #0D589B |
| `color.text-link-pressed` | `color.azure.950` | #0E365D |
| `color.text-link-inverse` | `color.azure.300` | #83DFFF |
| `color.text-on-brand` | `color.neutral.0` | #FFFFFF |
| `color.text-on-brand-subtlest-hover` | `color.azure.800` | #0868C5 |
| `color.text-on-brand-subtlest-pressed` | `color.azure.900` | #0D589B |
| `color.text-on-brand-secondary` | `color.neutral.0` | #FFFFFF |
| `color.text-on-brand-secondary-subtlest-hover` | `color.azure.800` | #0868C5 |
| `color.text-on-brand-secondary-subtlest-pressed` | `color.azure.900` | #0D589B |
| `color.text-on-info` | `color.neutral.0` | #FFFFFF |
| `color.text-on-info-subtlest-hover` | `color.azure.800` | #0868C5 |
| `color.text-on-info-subtlest-pressed` | `color.azure.900` | #0D589B |
| `color.text-on-info-subtle` | `color.azure.800` | #0868C5 |
| `color.text-on-success` | `color.neutral.0` | #FFFFFF |
| `color.text-on-success-subtlest-hover` | `color.green.800` | #016630 |
| `color.text-on-success-subtlest-pressed` | `color.green.900` | #0D542B |
| `color.text-on-success-subtle` | `color.green.700` | #008236 |
| `color.text-on-caution` | `color.neutral.0` | #FFFFFF |
| `color.text-on-caution-subtlest-hover` | `color.yellow.800` | #894B00 |
| `color.text-on-caution-subtlest-pressed` | `color.yellow.900` | #733E0A |
| `color.text-on-caution-subtle` | `color.yellow.800` | #894B00 |
| `color.text-on-danger` | `color.neutral.0` | #FFFFFF |
| `color.text-on-danger-subtlest-hover` | `color.red.800` | #9F0712 |
| `color.text-on-danger-subtlest-pressed` | `color.red.900` | #82181A |
| `color.text-on-danger-subtle` | `color.red.700` | #C10007 |
| `color.text-placeholder` | `color.neutral.500` | #737373 |
| `color.border` | `color.neutral.300` | #D4D4D4 |
| `color.border-hover` | `color.neutral.400` | #A1A1A1 |
| `color.border-focus` | `color.azure.700` | #0088FF |
| `color.border-disabled-subtlest` | `color.neutral.100` | #F5F5F5 |
| `color.border-disabled-subtle` | `color.neutral.300` | #D4D4D4 |
| `color.border-disabled-strong` | `color.neutral.400` | #A1A1A1 |
| `color.border-strong` | `color.neutral.500` | #737373 |
| `color.border-secondary` | `color.neutral.200` | #E5E5E5 |
| `color.border-inverse` | `color.neutral.800` | #262626 |
| `color.border-inverse-disabled` | `color.neutral.600` | #525252 |
| `color.border-brand` | `color.azure.700` | #0088FF |
| `color.border-brand-hover` | `color.azure.600` | #0698FF |
| `color.border-on-brand-subtlest-hover` | `color.azure.800` | #0868C5 |
| `color.border-brand-pressed` | `color.azure.800` | #0868C5 |
| `color.border-brand-inverse` | `color.azure.400` | #48BBFF |
| `color.border-brand-inverse-hover` | `color.azure.300` | #83DFFF |
| `color.border-brand-inverse-pressed` | `color.azure.200` | #B5EAFF |
| `color.border-brand-secondary` | `color.azure.700` | #0088FF |
| `color.border-brand-secondary-hover` | `color.azure.600` | #0698FF |
| `color.border-on-brand-secondary-subtlest-hover` | `color.azure.800` | #0868C5 |
| `color.border-brand-secondary-pressed` | `color.azure.800` | #0868C5 |
| `color.border-brand-secondary-inverse` | `color.azure.400` | #48BBFF |
| `color.border-brand-secondary-inverse-hover` | `color.azure.300` | #83DFFF |
| `color.border-brand-secondary-inverse-pressed` | `color.azure.200` | #B5EAFF |
| `color.border-info` | `color.azure.300` | #83DFFF |
| `color.border-success` | `color.green.300` | #7BF1A8 |
| `color.border-success-strong` | `color.green.700` | #008236 |
| `color.border-caution` | `color.yellow.300` | #FFDF20 |
| `color.border-danger` | `color.red.300` | #FFA2A2 |
| `color.border-danger-strong` | `color.red.700` | #C10007 |
| `color.border-danger-strong-hover` | `color.red.600` | #E7000B |
| `color.border-danger-strong-pressed` | `color.red.800` | #9F0712 |
| `color.border-danger-inverse` | `color.red.400` | #FF6467 |
| `color.border-danger-inverse-hover` | `color.red.300` | #FFA2A2 |
| `color.border-danger-inverse-pressed` | `color.red.200` | #FFC9C9 |
| `color.icon-disabled` | `color.neutral.400` | #A1A1A1 |
| `color.icon-primary` | `color.neutral.950` | #0A0A0A |
| `color.icon-secondary` | `color.neutral.600` | #525252 |
| `color.icon-tertiary` | `color.neutral.500` | #737373 |
| `color.icon-inverse` | `color.neutral.0` | #FFFFFF |
| `color.icon-inverse-disabled` | `color.neutral.500` | #737373 |
| `color.icon-inverse-secondary` | `color.neutral.400` | #A1A1A1 |
| `color.icon-brand` | `color.azure.700` | #0088FF |
| `color.icon-brand-hover` | `color.azure.600` | #0698FF |
| `color.icon-brand-pressed` | `color.azure.800` | #0868C5 |
| `color.icon-brand-inverse` | `color.azure.400` | #48BBFF |
| `color.icon-brand-inverse-hover` | `color.azure.300` | #83DFFF |
| `color.icon-brand-inverse-pressed` | `color.azure.200` | #B5EAFF |
| `color.icon-brand-secondary` | `color.azure.700` | #0088FF |
| `color.icon-brand-secondary-hover` | `color.azure.600` | #0698FF |
| `color.icon-brand-secondary-pressed` | `color.azure.800` | #0868C5 |
| `color.icon-brand-secondary-inverse` | `color.azure.400` | #48BBFF |
| `color.icon-brand-secondary-inverse-hover` | `color.azure.300` | #83DFFF |
| `color.icon-brand-secondary-inverse-pressed` | `color.azure.200` | #B5EAFF |
| `color.icon-info` | `color.azure.700` | #0088FF |
| `color.icon-info-inverse` | `color.azure.400` | #48BBFF |
| `color.icon-success` | `color.green.700` | #008236 |
| `color.icon-success-inverse` | `color.green.400` | #05DF72 |
| `color.icon-caution` | `color.yellow.700` | #A65F00 |
| `color.icon-caution-inverse` | `color.yellow.400` | #FDC700 |
| `color.icon-danger` | `color.red.700` | #C10007 |
| `color.icon-danger-hover` | `color.red.600` | #E7000B |
| `color.icon-danger-pressed` | `color.red.800` | #9F0712 |
| `color.icon-danger-inverse` | `color.red.400` | #FF6467 |
| `color.icon-danger-inverse-hover` | `color.red.300` | #FFA2A2 |
| `color.icon-danger-inverse-pressed` | `color.red.200` | #FFC9C9 |
| `color.icon-on-brand` | `color.neutral.0` | #FFFFFF |
| `color.icon-on-brand-subtlest-hover` | `color.azure.800` | #0868C5 |
| `color.icon-on-brand-subtlest-pressed` | `color.azure.900` | #0D589B |
| `color.icon-on-brand-secondary` | `color.neutral.0` | #FFFFFF |
| `color.icon-on-brand-secondary-subtlest-hover` | `color.azure.800` | #0868C5 |
| `color.icon-on-brand-secondary-subtlest-pressed` | `color.azure.900` | #0D589B |
| `color.icon-on-info` | `color.neutral.0` | #FFFFFF |
| `color.icon-on-info-subtle` | `color.azure.800` | #0868C5 |
| `color.icon-on-success` | `color.neutral.0` | #FFFFFF |
| `color.icon-on-success-subtle` | `color.green.700` | #008236 |
| `color.icon-on-caution` | `color.neutral.0` | #FFFFFF |
| `color.icon-on-caution-subtle` | `color.yellow.800` | #894B00 |
| `color.icon-on-danger` | `color.neutral.0` | #FFFFFF |
| `color.icon-on-danger-subtlest-hover` | `color.red.800` | #9F0712 |
| `color.icon-on-danger-subtlest-pressed` | `color.red.900` | #82181A |
| `color.icon-on-danger-subtle` | `color.red.700` | #C10007 |
| `color.icon-on-disabled-strongest` | `color.neutral.0` | #FFFFFF |
| `color.transparent` | `color.alpha.transparent` | #FFFFFF00 |

## Expressive color mappings

| Semantic | Primitive | Value |
| --- | --- | --- |
| `color.exp-amber-50` | `color.amber.50` | #FFFBEB |
| `color.exp-amber-100` | `color.amber.100` | #FEF3C6 |
| `color.exp-amber-200` | `color.amber.200` | #FEE685 |
| `color.exp-amber-300` | `color.amber.300` | #FFD230 |
| `color.exp-amber-400` | `color.amber.400` | #FFB900 |
| `color.exp-amber-500` | `color.amber.500` | #FE9A00 |
| `color.exp-amber-600` | `color.amber.600` | #E17100 |
| `color.exp-amber-700` | `color.amber.700` | #BB4D00 |
| `color.exp-amber-800` | `color.amber.800` | #973C00 |
| `color.exp-amber-900` | `color.amber.900` | #7B3306 |
| `color.exp-amber-950` | `color.amber.950` | #461901 |
| `color.exp-blue-50` | `color.blue.50` | #EFF6FF |
| `color.exp-blue-100` | `color.blue.100` | #DBEAFE |
| `color.exp-blue-200` | `color.blue.200` | #BEDBFF |
| `color.exp-blue-300` | `color.blue.300` | #8EC5FF |
| `color.exp-blue-400` | `color.blue.400` | #51A2FF |
| `color.exp-blue-500` | `color.blue.500` | #2B7FFF |
| `color.exp-blue-600` | `color.blue.600` | #155DFC |
| `color.exp-blue-700` | `color.blue.700` | #1447E6 |
| `color.exp-blue-800` | `color.blue.800` | #193CB8 |
| `color.exp-blue-900` | `color.blue.900` | #1C398E |
| `color.exp-blue-950` | `color.blue.950` | #162456 |
| `color.exp-fuchsia-50` | `color.fuchsia.50` | #FDF4FF |
| `color.exp-fuchsia-100` | `color.fuchsia.100` | #FAE8FF |
| `color.exp-fuchsia-200` | `color.fuchsia.200` | #F6CFFF |
| `color.exp-fuchsia-300` | `color.fuchsia.300` | #F4A8FF |
| `color.exp-fuchsia-400` | `color.fuchsia.400` | #ED6AFF |
| `color.exp-fuchsia-500` | `color.fuchsia.500` | #E12AFB |
| `color.exp-fuchsia-600` | `color.fuchsia.600` | #C800DE |
| `color.exp-fuchsia-700` | `color.fuchsia.700` | #A800B7 |
| `color.exp-fuchsia-800` | `color.fuchsia.800` | #8A0194 |
| `color.exp-fuchsia-900` | `color.fuchsia.900` | #721378 |
| `color.exp-fuchsia-950` | `color.fuchsia.950` | #4B004F |
| `color.exp-indigo-50` | `color.indigo.50` | #EEF2FF |
| `color.exp-indigo-100` | `color.indigo.100` | #E0E7FF |
| `color.exp-indigo-200` | `color.indigo.200` | #C6D2FF |
| `color.exp-indigo-300` | `color.indigo.300` | #A3B3FF |
| `color.exp-indigo-400` | `color.indigo.400` | #7C86FF |
| `color.exp-indigo-500` | `color.indigo.500` | #615FFF |
| `color.exp-indigo-600` | `color.indigo.600` | #4F39F6 |
| `color.exp-indigo-700` | `color.indigo.700` | #432DD7 |
| `color.exp-indigo-800` | `color.indigo.800` | #372AAC |
| `color.exp-indigo-900` | `color.indigo.900` | #312C85 |
| `color.exp-indigo-950` | `color.indigo.950` | #1E1A4D |
| `color.exp-lime-50` | `color.lime.50` | #F7FEE7 |
| `color.exp-lime-100` | `color.lime.100` | #ECFCCA |
| `color.exp-lime-200` | `color.lime.200` | #D8F999 |
| `color.exp-lime-300` | `color.lime.300` | #BBF451 |
| `color.exp-lime-400` | `color.lime.400` | #9AE600 |
| `color.exp-lime-500` | `color.lime.500` | #7CCF00 |
| `color.exp-lime-600` | `color.lime.600` | #5EA500 |
| `color.exp-lime-700` | `color.lime.700` | #497D00 |
| `color.exp-lime-800` | `color.lime.800` | #3C6300 |
| `color.exp-lime-900` | `color.lime.900` | #35530E |
| `color.exp-lime-950` | `color.lime.950` | #192E03 |
| `color.exp-orange-50` | `color.orange.50` | #FFF7ED |
| `color.exp-orange-100` | `color.orange.100` | #FFEDD4 |
| `color.exp-orange-200` | `color.orange.200` | #FFD6A8 |
| `color.exp-orange-300` | `color.orange.300` | #FFB86A |
| `color.exp-orange-400` | `color.orange.400` | #FF8904 |
| `color.exp-orange-500` | `color.orange.500` | #FF6900 |
| `color.exp-orange-600` | `color.orange.600` | #F54900 |
| `color.exp-orange-700` | `color.orange.700` | #CA3500 |
| `color.exp-orange-800` | `color.orange.800` | #9F2D00 |
| `color.exp-orange-900` | `color.orange.900` | #7E2A0C |
| `color.exp-orange-950` | `color.orange.950` | #441306 |
| `color.exp-purple-50` | `color.purple.50` | #FAF5FF |
| `color.exp-purple-100` | `color.purple.100` | #F3E8FF |
| `color.exp-purple-200` | `color.purple.200` | #E9D4FF |
| `color.exp-purple-300` | `color.purple.300` | #DAB2FF |
| `color.exp-purple-400` | `color.purple.400` | #C27AFF |
| `color.exp-purple-500` | `color.purple.500` | #AD46FF |
| `color.exp-purple-600` | `color.purple.600` | #9810FA |
| `color.exp-purple-700` | `color.purple.700` | #8200DB |
| `color.exp-purple-800` | `color.purple.800` | #6E11B0 |
| `color.exp-purple-900` | `color.purple.900` | #59168B |
| `color.exp-purple-950` | `color.purple.950` | #3C0366 |
| `color.exp-red-50` | `color.red.50` | #FEF2F2 |
| `color.exp-red-100` | `color.red.100` | #FFE2E2 |
| `color.exp-red-200` | `color.red.200` | #FFC9C9 |
| `color.exp-red-300` | `color.red.300` | #FFA2A2 |
| `color.exp-red-400` | `color.red.400` | #FF6467 |
| `color.exp-red-500` | `color.red.500` | #FB2C36 |
| `color.exp-red-600` | `color.red.600` | #E7000B |
| `color.exp-red-700` | `color.red.700` | #C10007 |
| `color.exp-red-800` | `color.red.800` | #9F0712 |
| `color.exp-red-900` | `color.red.900` | #82181A |
| `color.exp-red-950` | `color.red.950` | #460809 |
| `color.exp-violet-50` | `color.violet.50` | #F5F3FF |
| `color.exp-violet-100` | `color.violet.100` | #EDE9FE |
| `color.exp-violet-200` | `color.violet.200` | #DDD6FF |
| `color.exp-violet-300` | `color.violet.300` | #C4B4FF |
| `color.exp-violet-400` | `color.violet.400` | #A684FF |
| `color.exp-violet-500` | `color.violet.500` | #8E51FF |
| `color.exp-violet-600` | `color.violet.600` | #7F22FE |
| `color.exp-violet-700` | `color.violet.700` | #7008E7 |
| `color.exp-violet-800` | `color.violet.800` | #5D0EC0 |
| `color.exp-violet-900` | `color.violet.900` | #4D179A |
| `color.exp-violet-950` | `color.violet.950` | #2F0D68 |
| `color.exp-yellow-50` | `color.yellow.50` | #FEFCE8 |
| `color.exp-yellow-100` | `color.yellow.100` | #FEF9C2 |
| `color.exp-yellow-200` | `color.yellow.200` | #FFF085 |
| `color.exp-yellow-300` | `color.yellow.300` | #FFDF20 |
| `color.exp-yellow-400` | `color.yellow.400` | #FDC700 |
| `color.exp-yellow-500` | `color.yellow.500` | #F0B100 |
| `color.exp-yellow-600` | `color.yellow.600` | #D08700 |
| `color.exp-yellow-700` | `color.yellow.700` | #A65F00 |
| `color.exp-yellow-800` | `color.yellow.800` | #894B00 |
| `color.exp-yellow-900` | `color.yellow.900` | #733E0A |
| `color.exp-yellow-950` | `color.yellow.950` | #432004 |

## Typeface mappings

| Semantic | Primitive | Value |
| --- | --- | --- |
| `typeface.default` | `fontFamily.lato` | Lato |

## Weight mappings

| Semantic | Primitive | Value |
| --- | --- | --- |
| `weight.regular` | `fontWeight.regular` | 400 |
| `weight.bold` | `fontWeight.bold` | 700 |
| `weight.heavy` | `fontWeight.heavy` | 800 |
| `weight.button-label` | `fontWeight.heavy` | 800 |

## Typography mappings

Family and weight follow the brand. Sizes and line heights are shared.

| Semantic | Family | Weight | Font size | Line height |
| --- | --- | --- | --- | --- |
| `headline.large.heavy` | `typeface.default` | `weight.heavy` | 32px | 40px |
| `headline.medium.heavy` | `typeface.default` | `weight.heavy` | 28px | 36px |
| `headline.small.heavy` | `typeface.default` | `weight.heavy` | 24px | 32px |
| `title.large.regular` | `typeface.default` | `weight.regular` | 22px | 30px |
| `title.large.bold` | `typeface.default` | `weight.bold` | 22px | 30px |
| `title.large.heavy` | `typeface.default` | `weight.heavy` | 22px | 30px |
| `title.medium.regular` | `typeface.default` | `weight.regular` | 18px | 24px |
| `title.medium.bold` | `typeface.default` | `weight.bold` | 18px | 24px |
| `title.medium.heavy` | `typeface.default` | `weight.heavy` | 18px | 24px |
| `title.small.regular` | `typeface.default` | `weight.regular` | 14px | 20px |
| `title.small.bold` | `typeface.default` | `weight.bold` | 14px | 20px |
| `title.small.heavy` | `typeface.default` | `weight.heavy` | 14px | 20px |
| `paragraph.large.regular` | `typeface.default` | `weight.regular` | 16px | 26px |
| `paragraph.large.bold` | `typeface.default` | `weight.bold` | 16px | 26px |
| `paragraph.medium.regular` | `typeface.default` | `weight.regular` | 14px | 22px |
| `paragraph.medium.bold` | `typeface.default` | `weight.bold` | 14px | 22px |
| `paragraph.small.regular` | `typeface.default` | `weight.regular` | 12px | 18px |
| `paragraph.small.bold` | `typeface.default` | `weight.bold` | 12px | 18px |
| `body.large.regular` | `typeface.default` | `weight.regular` | 16px | 24px |
| `body.large.bold` | `typeface.default` | `weight.bold` | 16px | 24px |
| `body.large.heavy` | `typeface.default` | `weight.heavy` | 16px | 24px |
| `body.medium.regular` | `typeface.default` | `weight.regular` | 14px | 20px |
| `body.medium.bold` | `typeface.default` | `weight.bold` | 14px | 20px |
| `body.medium.heavy` | `typeface.default` | `weight.heavy` | 14px | 20px |
| `body.small.regular` | `typeface.default` | `weight.regular` | 12px | 16px |
| `body.small.bold` | `typeface.default` | `weight.bold` | 12px | 16px |
| `body.small.heavy` | `typeface.default` | `weight.heavy` | 12px | 16px |
| `label.large.regular` | `typeface.default` | `weight.regular` | 16px | 24px |
| `label.large.bold` | `typeface.default` | `weight.bold` | 16px | 24px |
| `label.large.heavy` | `typeface.default` | `weight.heavy` | 16px | 24px |
| `label.medium.regular` | `typeface.default` | `weight.regular` | 14px | 20px |
| `label.medium.bold` | `typeface.default` | `weight.bold` | 14px | 20px |
| `label.medium.heavy` | `typeface.default` | `weight.heavy` | 14px | 20px |
| `label.small.regular` | `typeface.default` | `weight.regular` | 12px | 16px |
| `label.small.bold` | `typeface.default` | `weight.bold` | 12px | 16px |
| `label.small.heavy` | `typeface.default` | `weight.heavy` | 12px | 16px |

## Radius mappings

| Semantic | Primitive | Value |
| --- | --- | --- |
| `radius.none` | `borderRadius.0` | 0px |
| `radius.xs` | `borderRadius.2` | 2px |
| `radius.sm` | `borderRadius.4` | 4px |
| `radius.md` | `borderRadius.8` | 8px |
| `radius.lg` | `borderRadius.12` | 12px |
| `radius.xl` | `borderRadius.16` | 16px |
| `radius.2xl` | `borderRadius.24` | 24px |
| `radius.3xl` | `borderRadius.32` | 32px |
| `radius.4xl` | `borderRadius.40` | 40px |
| `radius.full` | `borderRadius.999` | 999px |

## Stroke mappings

| Semantic | Primitive | Value |
| --- | --- | --- |
| `stroke.default` | `borderWidth.1` | 1px |
| `stroke.focus` | `borderWidth.2` | 2px |
| `stroke.strong` | `borderWidth.2` | 2px |

## Icon size mappings

| Semantic | Primitive | Value |
| --- | --- | --- |
| `icon.2xs` | `iconSize.12` | 12px |
| `icon.xs` | `iconSize.16` | 16px |
| `icon.sm` | `iconSize.20` | 20px |
| `icon.md` | `iconSize.24` | 24px |
| `icon.lg` | `iconSize.32` | 32px |
| `icon.xl` | `iconSize.40` | 40px |
| `icon.2xl` | `iconSize.48` | 48px |
| `icon.3xl` | `iconSize.64` | 64px |

## Space mappings

| Semantic | Primitive | Value | CSS variable |
| --- | --- | --- | --- |
| `space.none` | `spacing.0` | 0px | `--space-none` |
| `space.3xs` | `spacing.2` | 2px | `--space-3xs` |
| `space.2xs` | `spacing.4` | 4px | `--space-2xs` |
| `space.xs` | `spacing.8` | 8px | `--space-xs` |
| `space.sm` | `spacing.12` | 12px | `--space-sm` |
| `space.md` | `spacing.16` | 16px | `--space-md` |
| `space.lg` | `spacing.20` | 20px | `--space-lg` |
| `space.xl` | `spacing.24` | 24px | `--space-xl` |
| `space.2xl` | `spacing.28` | 28px | `--space-2xl` |
| `space.3xl` | `spacing.32` | 32px | `--space-3xl` |
| `space.4xl` | `spacing.36` | 36px | `--space-4xl` |
| `space.5xl` | `spacing.40` | 40px | `--space-5xl` |
| `space.6xl` | `spacing.48` | 48px | `--space-6xl` |
| `space.7xl` | `spacing.64` | 64px | `--space-7xl` |

## Opacity mappings

| Semantic | Primitive | Value |
| --- | --- | --- |
| `opacity.0` | `opacityScale.0` | 0 |
| `opacity.5` | `opacityScale.5` | 0.05 |
| `opacity.8` | `opacityScale.8` | 0.08 |
| `opacity.10` | `opacityScale.10` | 0.1 |
| `opacity.14` | `opacityScale.14` | 0.14 |
| `opacity.15` | `opacityScale.15` | 0.15 |
| `opacity.16` | `opacityScale.16` | 0.16 |
| `opacity.20` | `opacityScale.20` | 0.2 |
| `opacity.25` | `opacityScale.25` | 0.25 |
| `opacity.30` | `opacityScale.30` | 0.3 |
| `opacity.32` | `opacityScale.32` | 0.32 |
| `opacity.35` | `opacityScale.35` | 0.35 |
| `opacity.40` | `opacityScale.40` | 0.4 |
| `opacity.45` | `opacityScale.45` | 0.45 |
| `opacity.50` | `opacityScale.50` | 0.5 |
| `opacity.55` | `opacityScale.55` | 0.55 |
| `opacity.60` | `opacityScale.60` | 0.6 |
| `opacity.65` | `opacityScale.65` | 0.65 |
| `opacity.70` | `opacityScale.70` | 0.7 |
| `opacity.75` | `opacityScale.75` | 0.75 |
| `opacity.80` | `opacityScale.80` | 0.8 |
| `opacity.85` | `opacityScale.85` | 0.85 |
| `opacity.90` | `opacityScale.90` | 0.9 |
| `opacity.95` | `opacityScale.95` | 0.95 |
| `opacity.100` | `opacityScale.100` | 1 |
| `opacity.state-layer-hover` | `opacityScale.8` | 0.08 |
| `opacity.state-layer-focus` | `opacityScale.10` | 0.1 |
| `opacity.state-layer-pressed` | `opacityScale.10` | 0.1 |
| `opacity.state-layer-dragged` | `opacityScale.16` | 0.16 |
| `opacity.scrim` | `opacityScale.32` | 0.32 |

## Shadow mappings

| Semantic | Layer | x | y | blur | color |
| --- | --- | --- | --- | --- | --- |
| `shadow.card` | 1 | `shadowOffset.0` | `shadowOffset.1` | `shadowBlur.2` | `color.alpha.neutral-950-8` |
| `shadow.card` | 2 | `shadowOffset.0` | `shadowOffset.2` | `shadowBlur.6` | `color.alpha.neutral-950-6` |
| `shadow.card-subtle` | 1 | `shadowOffset.0` | `shadowOffset.1` | `shadowBlur.2` | `color.alpha.neutral-950-4` |
| `shadow.card-subtle` | 2 | `shadowOffset.0` | `shadowOffset.2` | `shadowBlur.8` | `color.alpha.neutral-950-4` |
| `shadow.card-soft` | 1 | `shadowOffset.0` | `shadowOffset.2` | `shadowBlur.8` | `color.alpha.neutral-950-4` |
| `shadow.card-soft` | 2 | `shadowOffset.0` | `shadowOffset.8` | `shadowBlur.24` | `color.alpha.neutral-950-6` |
| `shadow.raised` | 1 | `shadowOffset.0` | `shadowOffset.2` | `shadowBlur.4` | `color.alpha.neutral-950-8` |
| `shadow.raised` | 2 | `shadowOffset.0` | `shadowOffset.4` | `shadowBlur.12` | `color.alpha.neutral-950-8` |
| `shadow.sticky-bottom` | 1 | `shadowOffset.0` | `shadowOffset.-2` | `shadowBlur.4` | `color.alpha.neutral-950-8` |
| `shadow.sticky-bottom` | 2 | `shadowOffset.0` | `shadowOffset.-4` | `shadowBlur.12` | `color.alpha.neutral-950-8` |
| `shadow.overlay` | 1 | `shadowOffset.0` | `shadowOffset.4` | `shadowBlur.8` | `color.alpha.neutral-950-8` |
| `shadow.overlay` | 2 | `shadowOffset.0` | `shadowOffset.8` | `shadowBlur.24` | `color.alpha.neutral-950-12` |
| `shadow.modal` | 1 | `shadowOffset.0` | `shadowOffset.8` | `shadowBlur.16` | `color.alpha.neutral-950-12` |
| `shadow.modal` | 2 | `shadowOffset.0` | `shadowOffset.16` | `shadowBlur.48` | `color.alpha.neutral-950-16` |

## Motion mappings

| Semantic | Primitive | Value |
| --- | --- | --- |
| `duration.none` | `durationScale.0` | 0ms |
| `duration.xs` | `durationScale.100` | 100ms |
| `duration.sm` | `durationScale.150` | 150ms |
| `duration.md` | `durationScale.200` | 200ms |
| `duration.lg` | `durationScale.250` | 250ms |
| `duration.xl` | `durationScale.300` | 300ms |
| `duration.2xl` | `durationScale.400` | 400ms |
| `duration.loop` | `durationScale.800` | 800ms |
| `easing.standard` | `easingCurve.out-strong` | 0.23, 1, 0.32, 1 |
| `easing.move` | `easingCurve.in-out-strong` | 0.77, 0, 0.175, 1 |
| `easing.sheet` | `easingCurve.drawer` | 0.32, 0.72, 0, 1 |
| `easing.state` | `easingCurve.ease` | 0.25, 0.1, 0.25, 1 |
| `easing.linear` | `easingCurve.linear` | 0, 0, 1, 1 |
| `spring.snappy` | `durationScale.300` + `bounceScale.10` | 300ms, bounce 0.1 |
| `spring.smooth` | `durationScale.400` + `bounceScale.0` | 400ms, bounce 0 |
| `spring.bouncy` | `durationScale.500` + `bounceScale.25` | 500ms, bounce 0.25 |
