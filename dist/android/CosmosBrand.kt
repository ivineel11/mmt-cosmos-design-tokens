
// Do not edit directly, this file was auto-generated.

package com.makemytrip.cosmos.tokens

import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

/**
 * The tokens that change with the brand. Every other token is the same in every brand and
 * stays on [CosmosTokens]. Read these from [LocalCosmosBrand], so one line switches a whole
 * screen:
 *
 *     CompositionLocalProvider(LocalCosmosBrand provides CosmosBrand.Goibibo) { MyBizFlow() }
 *
 *     Box(Modifier.background(LocalCosmosBrand.current.colorControlBrand))
 */
@Immutable
data class CosmosBrand(
  val id: String,
  val name: String,
  val color: ColorTokens,
  val typeface: TypefaceTokens,
  val weight: WeightTokens,
  val headline: HeadlineTokens,
  val title: TitleTokens,
  val paragraph: ParagraphTokens,
  val body: BodyTokens,
  val label: LabelTokens,
  val button: ButtonTokens,
  val checkbox: CheckboxTokens,
  val radio: RadioTokens,
  val input: InputTokens,
  val chip: ChipTokens,
  val snackbar: SnackbarTokens,
  val badge: BadgeTokens,
  val tab: TabTokens,
  val list: ListTokens,
  val switch: SwitchTokens,
  val segmentedControl: SegmentedControlTokens,
  val menu: MenuTokens,
  val slider: SliderTokens,
  val tooltip: TooltipTokens,
) {
  @Immutable
  data class ColorTokens(
    val colorSurfaceBrand: Color,
    val colorSurfaceBrandSecondary: Color,
    val colorControlBrand: Color,
    val colorControlBrandHover: Color,
    val colorControlBrandPressed: Color,
    val colorControlBrandSubtlest: Color,
    val colorControlBrandSubtlestHover: Color,
    val colorControlBrandSubtlestPressed: Color,
    val colorControlBrandSubtle: Color,
    val colorControlBrandSubtleHover: Color,
    val colorControlBrandInverse: Color,
    val colorControlBrandSecondary: Color,
    val colorControlBrandSecondaryHover: Color,
    val colorControlBrandSecondaryPressed: Color,
    val colorControlBrandSecondarySubtlest: Color,
    val colorControlBrandSecondarySubtlestHover: Color,
    val colorControlBrandSecondarySubtlestPressed: Color,
    val colorControlBrandSecondarySubtle: Color,
    val colorControlBrandSecondarySubtleHover: Color,
    val colorControlBrandSecondaryInverse: Color,
    val colorTextBrand: Color,
    val colorTextBrandHover: Color,
    val colorTextBrandPressed: Color,
    val colorTextBrandInverse: Color,
    val colorTextBrandInverseHover: Color,
    val colorTextBrandInversePressed: Color,
    val colorTextBrandSecondary: Color,
    val colorTextBrandSecondaryHover: Color,
    val colorTextBrandSecondaryPressed: Color,
    val colorTextBrandSecondaryInverse: Color,
    val colorTextBrandSecondaryInverseHover: Color,
    val colorTextBrandSecondaryInversePressed: Color,
    val colorTextOnBrandSubtlestHover: Color,
    val colorTextOnBrandSubtlestPressed: Color,
    val colorTextOnBrandSecondarySubtlestHover: Color,
    val colorTextOnBrandSecondarySubtlestPressed: Color,
    val colorBorderBrand: Color,
    val colorBorderBrandHover: Color,
    val colorBorderOnBrandSubtlestHover: Color,
    val colorBorderBrandPressed: Color,
    val colorBorderBrandInverse: Color,
    val colorBorderBrandInverseHover: Color,
    val colorBorderBrandInversePressed: Color,
    val colorBorderBrandSecondary: Color,
    val colorBorderBrandSecondaryHover: Color,
    val colorBorderOnBrandSecondarySubtlestHover: Color,
    val colorBorderBrandSecondaryPressed: Color,
    val colorBorderBrandSecondaryInverse: Color,
    val colorBorderBrandSecondaryInverseHover: Color,
    val colorBorderBrandSecondaryInversePressed: Color,
    val colorIconBrand: Color,
    val colorIconBrandHover: Color,
    val colorIconBrandPressed: Color,
    val colorIconBrandInverse: Color,
    val colorIconBrandInverseHover: Color,
    val colorIconBrandInversePressed: Color,
    val colorIconBrandSecondary: Color,
    val colorIconBrandSecondaryHover: Color,
    val colorIconBrandSecondaryPressed: Color,
    val colorIconBrandSecondaryInverse: Color,
    val colorIconBrandSecondaryInverseHover: Color,
    val colorIconBrandSecondaryInversePressed: Color,
    val colorIconOnBrandSubtlestHover: Color,
    val colorIconOnBrandSubtlestPressed: Color,
    val colorIconOnBrandSecondarySubtlestHover: Color,
    val colorIconOnBrandSecondarySubtlestPressed: Color,
  )

  @Immutable
  data class TypefaceTokens(
    val typefaceDefault: String,
  )

  @Immutable
  data class WeightTokens(
    val weightBold: Int,
    val weightHeavy: Int,
    val weightButtonLabel: Int,
  )

  @Immutable
  data class HeadlineTokens(
    val headlineLargeHeavyFontFamily: String,
    val headlineLargeHeavyFontWeight: Int,
    val headlineMediumHeavyFontFamily: String,
    val headlineMediumHeavyFontWeight: Int,
    val headlineSmallHeavyFontFamily: String,
    val headlineSmallHeavyFontWeight: Int,
  )

  @Immutable
  data class TitleTokens(
    val titleLargeRegularFontFamily: String,
    val titleLargeBoldFontFamily: String,
    val titleLargeBoldFontWeight: Int,
    val titleLargeHeavyFontFamily: String,
    val titleLargeHeavyFontWeight: Int,
    val titleMediumRegularFontFamily: String,
    val titleMediumBoldFontFamily: String,
    val titleMediumBoldFontWeight: Int,
    val titleMediumHeavyFontFamily: String,
    val titleMediumHeavyFontWeight: Int,
    val titleSmallRegularFontFamily: String,
    val titleSmallBoldFontFamily: String,
    val titleSmallBoldFontWeight: Int,
    val titleSmallHeavyFontFamily: String,
    val titleSmallHeavyFontWeight: Int,
  )

  @Immutable
  data class ParagraphTokens(
    val paragraphLargeRegularFontFamily: String,
    val paragraphLargeBoldFontFamily: String,
    val paragraphLargeBoldFontWeight: Int,
    val paragraphMediumRegularFontFamily: String,
    val paragraphMediumBoldFontFamily: String,
    val paragraphMediumBoldFontWeight: Int,
    val paragraphSmallRegularFontFamily: String,
    val paragraphSmallBoldFontFamily: String,
    val paragraphSmallBoldFontWeight: Int,
  )

  @Immutable
  data class BodyTokens(
    val bodyLargeRegularFontFamily: String,
    val bodyLargeBoldFontFamily: String,
    val bodyLargeBoldFontWeight: Int,
    val bodyLargeHeavyFontFamily: String,
    val bodyLargeHeavyFontWeight: Int,
    val bodyMediumRegularFontFamily: String,
    val bodyMediumBoldFontFamily: String,
    val bodyMediumBoldFontWeight: Int,
    val bodyMediumHeavyFontFamily: String,
    val bodyMediumHeavyFontWeight: Int,
    val bodySmallRegularFontFamily: String,
    val bodySmallBoldFontFamily: String,
    val bodySmallBoldFontWeight: Int,
    val bodySmallHeavyFontFamily: String,
    val bodySmallHeavyFontWeight: Int,
  )

  @Immutable
  data class LabelTokens(
    val labelLargeRegularFontFamily: String,
    val labelLargeBoldFontFamily: String,
    val labelLargeBoldFontWeight: Int,
    val labelLargeHeavyFontFamily: String,
    val labelLargeHeavyFontWeight: Int,
    val labelMediumRegularFontFamily: String,
    val labelMediumBoldFontFamily: String,
    val labelMediumBoldFontWeight: Int,
    val labelMediumHeavyFontFamily: String,
    val labelMediumHeavyFontWeight: Int,
    val labelSmallRegularFontFamily: String,
    val labelSmallBoldFontFamily: String,
    val labelSmallBoldFontWeight: Int,
    val labelSmallHeavyFontFamily: String,
    val labelSmallHeavyFontWeight: Int,
  )

  @Immutable
  data class ButtonTokens(
    val buttonBgPrimaryDefault: Color,
    val buttonBgPrimaryHover: Color,
    val buttonBgPrimaryPressed: Color,
    val buttonBgPrimaryInverseDefault: Color,
    val buttonBgPrimaryInverseHover: Color,
    val buttonBgPrimaryInversePressed: Color,
    val buttonBgSecondaryHover: Color,
    val buttonBgSecondaryPressed: Color,
    val buttonBgSecondaryInverseHover: Color,
    val buttonBgSecondaryInversePressed: Color,
    val buttonBgTertiaryDefault: Color,
    val buttonBgTertiaryHover: Color,
    val buttonBgTertiaryPressed: Color,
    val buttonBgTertiaryInverseDefault: Color,
    val buttonBgTertiaryInverseHover: Color,
    val buttonBgTertiaryInversePressed: Color,
    val buttonBgTextHover: Color,
    val buttonBgTextPressed: Color,
    val buttonBgTextInverseHover: Color,
    val buttonBgTextInversePressed: Color,
    val buttonLabelSecondaryDefault: Color,
    val buttonLabelSecondaryHover: Color,
    val buttonLabelSecondaryPressed: Color,
    val buttonLabelSecondaryInverseDefault: Color,
    val buttonLabelSecondaryInverseHover: Color,
    val buttonLabelSecondaryInversePressed: Color,
    val buttonLabelTertiaryDefault: Color,
    val buttonLabelTertiaryHover: Color,
    val buttonLabelTertiaryPressed: Color,
    val buttonLabelTertiaryInverseDefault: Color,
    val buttonLabelTertiaryInverseHover: Color,
    val buttonLabelTertiaryInversePressed: Color,
    val buttonLabelTextDefault: Color,
    val buttonLabelTextHover: Color,
    val buttonLabelTextPressed: Color,
    val buttonLabelTextInverseDefault: Color,
    val buttonLabelTextInverseHover: Color,
    val buttonLabelTextInversePressed: Color,
    val buttonBorderSecondaryDefault: Color,
    val buttonBorderSecondaryHover: Color,
    val buttonBorderSecondaryPressed: Color,
    val buttonBorderSecondaryInverseDefault: Color,
    val buttonBorderSecondaryInverseHover: Color,
    val buttonBorderSecondaryInversePressed: Color,
    val buttonFocusRing: Color,
    val buttonFocusRingInverse: Color,
    val buttonIconSecondaryDefault: Color,
    val buttonIconSecondaryHover: Color,
    val buttonIconSecondaryPressed: Color,
    val buttonIconSecondaryInverseDefault: Color,
    val buttonIconSecondaryInverseHover: Color,
    val buttonIconSecondaryInversePressed: Color,
    val buttonIconTertiaryDefault: Color,
    val buttonIconTertiaryHover: Color,
    val buttonIconTertiaryPressed: Color,
    val buttonIconTertiaryInverseDefault: Color,
    val buttonIconTertiaryInverseHover: Color,
    val buttonIconTertiaryInversePressed: Color,
    val buttonIconTextDefault: Color,
    val buttonIconTextHover: Color,
    val buttonIconTextPressed: Color,
    val buttonIconTextInverseDefault: Color,
    val buttonIconTextInverseHover: Color,
    val buttonIconTextInversePressed: Color,
  )

  @Immutable
  data class CheckboxTokens(
    val checkboxBgUnselectedHover: Color,
    val checkboxBgUnselectedPressed: Color,
    val checkboxBgSelectedDefault: Color,
    val checkboxBgSelectedHover: Color,
    val checkboxBgSelectedPressed: Color,
    val checkboxBorderUnselectedHover: Color,
    val checkboxBorderUnselectedPressed: Color,
    val checkboxBorderSelectedDefault: Color,
    val checkboxStateLayerSelected: Color,
  )

  @Immutable
  data class RadioTokens(
    val radioBorderUnselectedHover: Color,
    val radioBorderUnselectedPressed: Color,
    val radioBorderSelectedDefault: Color,
    val radioBorderSelectedHover: Color,
    val radioBorderSelectedPressed: Color,
    val radioDotSelectedDefault: Color,
    val radioDotSelectedHover: Color,
    val radioDotSelectedPressed: Color,
    val radioBgHover: Color,
    val radioBgPressed: Color,
    val radioStateLayerSelected: Color,
  )

  @Immutable
  data class InputTokens(
    val inputBorderActive: Color,
  )

  @Immutable
  data class ChipTokens(
    val chipBgSelectedDefault: Color,
    val chipBgSelectedHover: Color,
    val chipBgSelectedPressed: Color,
    val chipBorderSelectedDefault: Color,
    val chipBorderSelectedHover: Color,
    val chipBorderSelectedPressed: Color,
    val chipLabelSelectedDefault: Color,
    val chipLabelSelectedHover: Color,
    val chipLabelSelectedPressed: Color,
    val chipIconSelectedDefault: Color,
    val chipIconSelectedHover: Color,
    val chipIconSelectedPressed: Color,
    val chipRemoveBgSelectedHover: Color,
    val chipRemoveBgSelectedPressed: Color,
  )

  @Immutable
  data class SnackbarTokens(
    val snackbarBgControlTintedNeutralHover: Color,
    val snackbarBgControlTintedNeutralPressed: Color,
    val snackbarLabelControlTintedNeutralDefault: Color,
    val snackbarLabelControlTintedNeutralHover: Color,
    val snackbarLabelControlTintedNeutralPressed: Color,
  )

  @Immutable
  data class BadgeTokens(
    val badgeBgSubtleBrand: Color,
    val badgeBgStrongBrand: Color,
    val badgeLabelSubtleBrand: Color,
    val badgeDotBrand: Color,
  )

  @Immutable
  data class TabTokens(
    val tabLabelSelectedDefault: Color,
    val tabLabelSelectedHover: Color,
    val tabLabelSelectedPressed: Color,
    val tabIconSelectedDefault: Color,
    val tabIconSelectedHover: Color,
    val tabIconSelectedPressed: Color,
    val tabIndicatorDefault: Color,
  )

  @Immutable
  data class ListTokens(
    val listLeadingContainerBgBrand: Color,
    val listLeadingContainerIconBrand: Color,
  )

  @Immutable
  data class SwitchTokens(
    val switchTrackOnDefault: Color,
    val switchTrackOnHover: Color,
    val switchTrackOnPressed: Color,
    val switchOutlinedIconOn: Color,
    val switchIconOnDefault: Color,
    val switchIconOnHover: Color,
    val switchIconOnPressed: Color,
  )

  @Immutable
  data class SegmentedControlTokens(
    val segmentedControlNeutralLabelSelectedDefault: Color,
    val segmentedControlNeutralLabelSelectedPressed: Color,
    val segmentedControlNeutralIconSelectedDefault: Color,
    val segmentedControlNeutralIconSelectedPressed: Color,
    val segmentedControlBrandThumbDefault: Color,
    val segmentedControlBrandThumbPressed: Color,
    val segmentedControlTintedThumbDefault: Color,
    val segmentedControlTintedThumbPressed: Color,
    val segmentedControlTintedThumbBorderDefault: Color,
    val segmentedControlTintedThumbBorderPressed: Color,
    val segmentedControlTintedLabelSelectedDefault: Color,
    val segmentedControlTintedLabelSelectedPressed: Color,
    val segmentedControlTintedIconSelectedDefault: Color,
    val segmentedControlTintedIconSelectedPressed: Color,
  )

  @Immutable
  data class MenuTokens(
    val menuCheckDefault: Color,
    val menuCheckPressed: Color,
  )

  @Immutable
  data class SliderTokens(
    val sliderTrackActive: Color,
    val sliderHaloHover: Color,
    val sliderHaloPressed: Color,
  )

  @Immutable
  data class TooltipTokens(
    val tooltipPrimaryLabelLight: Color,
    val tooltipPrimaryLabelLightHover: Color,
    val tooltipPrimaryLabelLightPressed: Color,
    val tooltipControlBgLightHover: Color,
    val tooltipControlBgLightPressed: Color,
  )

  /** Brand-tinted container — selected list rows, brand callouts. This is a background behind content; for a tinted brand control such as the tertiary button use control-brand-subtlest, and for a solid brand element use control-brand. */
  val colorSurfaceBrand: Color get() = color.colorSurfaceBrand

  /** Use behind content in a secondary brand callout. For a tinted control use control-brand-secondary-subtlest. For the primary brand tint use surface-brand. */
  val colorSurfaceBrandSecondary: Color get() = color.colorSurfaceBrandSecondary

  /** Solid brand fill for the highest-emphasis action — primary button default. Pair the label with text-on-brand. For a tinted brand control use control-brand-subtlest, and for a tinted brand container use surface-brand. */
  val colorControlBrand: Color get() = color.colorControlBrand

  /** Hover state for control-brand — primary button hover. */
  val colorControlBrandHover: Color get() = color.colorControlBrandHover

  /** Pressed/active state for control-brand — primary button pressed. */
  val colorControlBrandPressed: Color get() = color.colorControlBrandPressed

  /** Lightest brand fill for a tinted brand control — the tertiary button at rest, the selected chip, the tinted segmented thumb, low-emphasis brand badges and the brand icon well of a list row. It also colours the hover of brand controls that are transparent at rest, such as checkbox, radio and text button. Pair the label with text-brand. For a brand container behind content use surface-brand, and for a solid brand element use control-brand. */
  val colorControlBrandSubtlest: Color get() = color.colorControlBrandSubtlest

  /** Hover state for control-brand-subtlest — secondary button, tertiary button and selected chip hovers. Pair the label with text-on-brand-subtlest-hover. For the press of a brand control that starts white or transparent use control-brand-subtle. */
  val colorControlBrandSubtlestHover: Color get() = color.colorControlBrandSubtlestHover

  /** Pressed state for control-brand-subtlest — secondary and tertiary button presses, the pressed selected chip and its remove button, the pressed tinted segmented thumb. Pair the label with text-on-brand-subtlest-pressed. */
  val colorControlBrandSubtlestPressed: Color get() = color.colorControlBrandSubtlestPressed

  /** Pale brand control, one step deeper than control-brand-subtlest — the press of brand controls that start white or transparent, such as checkbox, radio, text button and the slider halo. Pair the label with text-on-brand-subtlest-pressed. For the hover of a control that already starts tinted use control-brand-subtlest-hover. */
  val colorControlBrandSubtle: Color get() = color.colorControlBrandSubtle

  /** Hover state for control-brand-subtle — the remove button on a hovered selected chip, where the chip itself is already tinted. For the press of a tinted control use control-brand-subtlest-pressed. */
  val colorControlBrandSubtleHover: Color get() = color.colorControlBrandSubtleHover

  /** Brand tint for a control on an inverted or dark background, always laid at an opacity token (the inverse tertiary fill and the inverse hover and pressed layers of Button). Never used solid; on light backgrounds use control-brand-subtlest. */
  val colorControlBrandInverse: Color get() = color.colorControlBrandInverse

  /** Use for a solid secondary brand mark or control. Pair with text-on-brand-secondary and icon-on-brand-secondary. For the primary brand fill use control-brand. */
  val colorControlBrandSecondary: Color get() = color.colorControlBrandSecondary

  /** Use on hover for a solid secondary brand control. For a press use control-brand-secondary-pressed. */
  val colorControlBrandSecondaryHover: Color get() = color.colorControlBrandSecondaryHover

  /** Use while a solid secondary brand control is pressed. At rest use control-brand-secondary. */
  val colorControlBrandSecondaryPressed: Color get() = color.colorControlBrandSecondaryPressed

  /** Use for the lightest secondary brand control fill. Pair with text-brand-secondary and icon-brand-secondary. For a container use surface-brand-secondary. */
  val colorControlBrandSecondarySubtlest: Color get() = color.colorControlBrandSecondarySubtlest

  /** Use on hover over the lightest secondary brand control. Pair with text-on-brand-secondary-subtlest-hover and icon-on-brand-secondary-subtlest-hover. For a press use control-brand-secondary-subtlest-pressed. */
  val colorControlBrandSecondarySubtlestHover: Color get() = color.colorControlBrandSecondarySubtlestHover

  /** Use when pressing the lightest secondary brand control. Pair with text-on-brand-secondary-subtlest-pressed and icon-on-brand-secondary-subtlest-pressed. For a press from transparent use control-brand-secondary-subtle. */
  val colorControlBrandSecondarySubtlestPressed: Color get() = color.colorControlBrandSecondarySubtlestPressed

  /** Use on press when a secondary brand control starts white or transparent. For a control that starts tinted use control-brand-secondary-subtlest-pressed. */
  val colorControlBrandSecondarySubtle: Color get() = color.colorControlBrandSecondarySubtle

  /** Use on hover for an action inside a tinted secondary brand control. For the outer control on hover use control-brand-secondary-subtlest-hover. */
  val colorControlBrandSecondarySubtleHover: Color get() = color.colorControlBrandSecondarySubtleHover

  /** Use with an opacity token for a secondary brand control on a dark background. On light backgrounds use control-brand-secondary-subtlest. */
  val colorControlBrandSecondaryInverse: Color get() = color.colorControlBrandSecondaryInverse

  /** Brand-coloured label on a neutral or brand-tinted background — secondary, tertiary and text button labels, selected tab labels. On a solid brand fill use text-on-brand. */
  val colorTextBrand: Color get() = color.colorTextBrand

  /** Hover state for text-brand. */
  val colorTextBrandHover: Color get() = color.colorTextBrandHover

  /** Pressed/active state for text-brand. */
  val colorTextBrandPressed: Color get() = color.colorTextBrandPressed

  /** Brand text on an inverted or dark background, such as the label of a secondary, tertiary or text button on a dark banner. Lighter than text-brand so it holds AA on near black and navy; on light backgrounds use text-brand. For inline links use text-link-inverse. */
  val colorTextBrandInverse: Color get() = color.colorTextBrandInverse

  /** Brand text on an inverted or dark background while its control is hovered. One step lighter than text-brand-inverse, the mirror of light, where hover darkens. */
  val colorTextBrandInverseHover: Color get() = color.colorTextBrandInverseHover

  /** Brand text on an inverted or dark background while its control is pressed. Two steps lighter than text-brand-inverse so the press reads against the deeper tint. */
  val colorTextBrandInversePressed: Color get() = color.colorTextBrandInversePressed

  /** Use for a label in the secondary brand colour on a neutral or lightly tinted background. For the primary brand use text-brand. */
  val colorTextBrandSecondary: Color get() = color.colorTextBrandSecondary

  /** Use for the secondary brand label on hover against a neutral background. At rest use text-brand-secondary. */
  val colorTextBrandSecondaryHover: Color get() = color.colorTextBrandSecondaryHover

  /** Use for the secondary brand label on press against a neutral background. At rest use text-brand-secondary. */
  val colorTextBrandSecondaryPressed: Color get() = color.colorTextBrandSecondaryPressed

  /** Use for a label in the secondary brand colour against a dark background. On light backgrounds use text-brand-secondary. */
  val colorTextBrandSecondaryInverse: Color get() = color.colorTextBrandSecondaryInverse

  /** Use for the secondary brand label on hover against a dark background. At rest use text-brand-secondary-inverse. */
  val colorTextBrandSecondaryInverseHover: Color get() = color.colorTextBrandSecondaryInverseHover

  /** Use for the secondary brand label on press against a dark background. At rest use text-brand-secondary-inverse. */
  val colorTextBrandSecondaryInversePressed: Color get() = color.colorTextBrandSecondaryInversePressed

  /** Brand label colour on a tinted brand control while hovered (control-brand-subtlest-hover) — secondary, tertiary and text button labels and the selected chip. Darker than text-brand so the label keeps AA as the fill deepens. For brand marks such as the Radio dot use text-brand-hover. */
  val colorTextOnBrandSubtlestHover: Color get() = color.colorTextOnBrandSubtlestHover

  /** Brand label colour on a tinted brand control while pressed (control-brand-subtlest-pressed). One step darker than text-on-brand-subtlest-hover, matching the deeper fill underneath. */
  val colorTextOnBrandSubtlestPressed: Color get() = color.colorTextOnBrandSubtlestPressed

  /** Use for the label on control-brand-secondary-subtlest-hover. On the resting tint use text-brand-secondary. */
  val colorTextOnBrandSecondarySubtlestHover: Color get() = color.colorTextOnBrandSecondarySubtlestHover

  /** Use for the label on control-brand-secondary-subtlest-pressed. On the resting tint use text-brand-secondary. */
  val colorTextOnBrandSecondarySubtlestPressed: Color get() = color.colorTextOnBrandSecondarySubtlestPressed

  /** Brand border on an unfilled control — secondary button default, selected card outline. */
  val colorBorderBrand: Color get() = color.colorBorderBrand

  /** Hover state for border-brand. */
  val colorBorderBrandHover: Color get() = color.colorBorderBrandHover

  /** Outline of a hovered control on control-brand-subtlest-hover, such as a selected Chip. Use border-brand-hover for a neutral background. */
  val colorBorderOnBrandSubtlestHover: Color get() = color.colorBorderOnBrandSubtlestHover

  /** Pressed/active state for border-brand. */
  val colorBorderBrandPressed: Color get() = color.colorBorderBrandPressed

  /** Brand outline on an inverted or dark background, such as an inverse secondary button or the inverse focus ring. One step deeper than text-brand-inverse so the edge reads crisp; on light backgrounds use border-brand. */
  val colorBorderBrandInverse: Color get() = color.colorBorderBrandInverse

  /** Brand outline on an inverted or dark background while its control is hovered. One step lighter than border-brand-inverse. */
  val colorBorderBrandInverseHover: Color get() = color.colorBorderBrandInverseHover

  /** Brand outline on an inverted or dark background while its control is pressed. Two steps lighter than border-brand-inverse. */
  val colorBorderBrandInversePressed: Color get() = color.colorBorderBrandInversePressed

  /** Use for an outline in the secondary brand colour on a neutral or lightly tinted background. For the primary brand use border-brand. */
  val colorBorderBrandSecondary: Color get() = color.colorBorderBrandSecondary

  /** Use for the secondary brand outline on hover against a neutral background. At rest use border-brand-secondary. */
  val colorBorderBrandSecondaryHover: Color get() = color.colorBorderBrandSecondaryHover

  /** Use over control-brand-secondary-subtlest-hover. For a hovered outline on a neutral background use border-brand-secondary-hover. */
  val colorBorderOnBrandSecondarySubtlestHover: Color get() = color.colorBorderOnBrandSecondarySubtlestHover

  /** Use for the secondary brand outline on press against a neutral background. At rest use border-brand-secondary. */
  val colorBorderBrandSecondaryPressed: Color get() = color.colorBorderBrandSecondaryPressed

  /** Use for an outline in the secondary brand colour against a dark background. On light backgrounds use border-brand-secondary. */
  val colorBorderBrandSecondaryInverse: Color get() = color.colorBorderBrandSecondaryInverse

  /** Use for the secondary brand outline on hover against a dark background. At rest use border-brand-secondary-inverse. */
  val colorBorderBrandSecondaryInverseHover: Color get() = color.colorBorderBrandSecondaryInverseHover

  /** Use for the secondary brand outline on press against a dark background. At rest use border-brand-secondary-inverse. */
  val colorBorderBrandSecondaryInversePressed: Color get() = color.colorBorderBrandSecondaryInversePressed

  /** Brand-coloured icon on a neutral or brand-tinted background. On a solid brand fill use icon-on-brand. */
  val colorIconBrand: Color get() = color.colorIconBrand

  /** Hovered brand icon on a neutral background, tracking text-brand-hover and border-brand-hover. On a tinted brand surface keep the icon in step with the label instead. */
  val colorIconBrandHover: Color get() = color.colorIconBrandHover

  /** Pressed brand icon on a neutral background, tracking text-brand-pressed and border-brand-pressed. */
  val colorIconBrandPressed: Color get() = color.colorIconBrandPressed

  /** Brand icon on an inverted or dark background, such as the glyph of an inverse secondary, tertiary or text button. One step deeper than text-brand-inverse, like the other inverse icons; for an info status icon use icon-info-inverse. */
  val colorIconBrandInverse: Color get() = color.colorIconBrandInverse

  /** Brand icon on an inverted or dark background while its control is hovered. One step lighter than icon-brand-inverse. */
  val colorIconBrandInverseHover: Color get() = color.colorIconBrandInverseHover

  /** Brand icon on an inverted or dark background while its control is pressed. Two steps lighter than icon-brand-inverse. */
  val colorIconBrandInversePressed: Color get() = color.colorIconBrandInversePressed

  /** Use for an icon in the secondary brand colour on a neutral or lightly tinted background. For the primary brand use icon-brand. */
  val colorIconBrandSecondary: Color get() = color.colorIconBrandSecondary

  /** Use for the secondary brand icon on hover against a neutral background. At rest use icon-brand-secondary. */
  val colorIconBrandSecondaryHover: Color get() = color.colorIconBrandSecondaryHover

  /** Use for the secondary brand icon on press against a neutral background. At rest use icon-brand-secondary. */
  val colorIconBrandSecondaryPressed: Color get() = color.colorIconBrandSecondaryPressed

  /** Use for an icon in the secondary brand colour against a dark background. On light backgrounds use icon-brand-secondary. */
  val colorIconBrandSecondaryInverse: Color get() = color.colorIconBrandSecondaryInverse

  /** Use for the secondary brand icon on hover against a dark background. At rest use icon-brand-secondary-inverse. */
  val colorIconBrandSecondaryInverseHover: Color get() = color.colorIconBrandSecondaryInverseHover

  /** Use for the secondary brand icon on press against a dark background. At rest use icon-brand-secondary-inverse. */
  val colorIconBrandSecondaryInversePressed: Color get() = color.colorIconBrandSecondaryInversePressed

  /** Brand icon in a tinted brand control while hovered — icons in secondary, tertiary and text buttons, the selected chip, and the hovered on-switch check. Tracks text-on-brand-subtlest-hover so icon and label stay one colour. For a hovered brand icon on a neutral background use icon-brand-hover. */
  val colorIconOnBrandSubtlestHover: Color get() = color.colorIconOnBrandSubtlestHover

  /** Brand icon in a tinted brand control while pressed. Tracks text-on-brand-subtlest-pressed so icon and label stay one colour. For a pressed brand icon on a neutral background use icon-brand-pressed. */
  val colorIconOnBrandSubtlestPressed: Color get() = color.colorIconOnBrandSubtlestPressed

  /** Use for the icon on control-brand-secondary-subtlest-hover. On the resting tint use icon-brand-secondary. */
  val colorIconOnBrandSecondarySubtlestHover: Color get() = color.colorIconOnBrandSecondarySubtlestHover

  /** Use for the icon on control-brand-secondary-subtlest-pressed. On the resting tint use icon-brand-secondary. */
  val colorIconOnBrandSecondarySubtlestPressed: Color get() = color.colorIconOnBrandSecondarySubtlestPressed

  /** Typeface of every text style, and the one token a brand changes to swap its font. Apply a text style rather than this token, so size, line height and weight come with it. */
  val typefaceDefault: String get() = typeface.typefaceDefault

  /** Use bold text styles for emphasis in running text and control labels. Button labels use weight.button-label. For promotional emphasis use heavy styles. */
  val weightBold: Int get() = weight.weightBold

  /** Weight of every heavy text style, the heaviest a brand offers, for promotional and marketing emphasis rather than routine UI. For everyday emphasis use the bold styles, which read weight.bold. */
  val weightHeavy: Int get() = weight.weightHeavy

  /** Use for Button labels at every size and hierarchy. MakeMyTrip and myBiz use Lato Heavy, while Goibibo keeps Rubik SemiBold. For emphasis on other controls use the bold label styles. */
  val weightButtonLabel: Int get() = weight.weightButtonLabel

  /** Largest headline — page titles and hero headings; typically one per view. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Reserve headline for page-level hierarchy; for the title of a contained element use the title styles. */
  val headlineLargeHeavyFontFamily: String get() = headline.headlineLargeHeavyFontFamily

  /** Largest headline — page titles and hero headings; typically one per view. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Reserve headline for page-level hierarchy; for the title of a contained element use the title styles. */
  val headlineLargeHeavyFontWeight: Int get() = headline.headlineLargeHeavyFontWeight

  /** Headline for major section headings. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Reserve headline for page-level hierarchy; for the title of a contained element use the title styles. */
  val headlineMediumHeavyFontFamily: String get() = headline.headlineMediumHeavyFontFamily

  /** Headline for major section headings. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Reserve headline for page-level hierarchy; for the title of a contained element use the title styles. */
  val headlineMediumHeavyFontWeight: Int get() = headline.headlineMediumHeavyFontWeight

  /** Smallest headline — sub-section headings and modal titles. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Reserve headline for page-level hierarchy; for the title of a contained element use the title styles. */
  val headlineSmallHeavyFontFamily: String get() = headline.headlineSmallHeavyFontFamily

  /** Smallest headline — sub-section headings and modal titles. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Reserve headline for page-level hierarchy; for the title of a contained element use the title styles. */
  val headlineSmallHeavyFontWeight: Int get() = headline.headlineSmallHeavyFontWeight

  /** Largest title — card, sheet and dialog titles. Regular weight, the default. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleLargeRegularFontFamily: String get() = title.titleLargeRegularFontFamily

  /** Largest title — card, sheet and dialog titles. Bold weight for emphasis within the role. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleLargeBoldFontFamily: String get() = title.titleLargeBoldFontFamily

  /** Largest title — card, sheet and dialog titles. Bold weight for emphasis within the role. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleLargeBoldFontWeight: Int get() = title.titleLargeBoldFontWeight

  /** Largest title — card, sheet and dialog titles. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleLargeHeavyFontFamily: String get() = title.titleLargeHeavyFontFamily

  /** Largest title — card, sheet and dialog titles. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleLargeHeavyFontWeight: Int get() = title.titleLargeHeavyFontWeight

  /** Title for sub-sections and list-group headers. Regular weight, the default. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleMediumRegularFontFamily: String get() = title.titleMediumRegularFontFamily

  /** Title for sub-sections and list-group headers. Bold weight for emphasis within the role. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleMediumBoldFontFamily: String get() = title.titleMediumBoldFontFamily

  /** Title for sub-sections and list-group headers. Bold weight for emphasis within the role. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleMediumBoldFontWeight: Int get() = title.titleMediumBoldFontWeight

  /** Title for sub-sections and list-group headers. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleMediumHeavyFontFamily: String get() = title.titleMediumHeavyFontFamily

  /** Title for sub-sections and list-group headers. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleMediumHeavyFontWeight: Int get() = title.titleMediumHeavyFontWeight

  /** Smallest title — compact card headers and table column groups. Regular weight, the default. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleSmallRegularFontFamily: String get() = title.titleSmallRegularFontFamily

  /** Smallest title — compact card headers and table column groups. Bold weight for emphasis within the role. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleSmallBoldFontFamily: String get() = title.titleSmallBoldFontFamily

  /** Smallest title — compact card headers and table column groups. Bold weight for emphasis within the role. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleSmallBoldFontWeight: Int get() = title.titleSmallBoldFontWeight

  /** Smallest title — compact card headers and table column groups. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleSmallHeavyFontFamily: String get() = title.titleSmallHeavyFontFamily

  /** Smallest title — compact card headers and table column groups. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Titles name a contained piece of UI; for page-level hierarchy use the headline styles. */
  val titleSmallHeavyFontWeight: Int get() = title.titleSmallHeavyFontWeight

  /** Largest paragraph text — long reading on spacious screens, such as destination guides and articles. Regular weight, the default. Paragraph has looser leading than body so blocks of three or more lines stay easy to follow; use paragraph for text the user reads in full and body for short copy inside a component. */
  val paragraphLargeRegularFontFamily: String get() = paragraph.paragraphLargeRegularFontFamily

  /** Largest paragraph text — long reading on spacious screens, such as destination guides and articles. Bold weight for emphasis within the role. Paragraph has looser leading than body so blocks of three or more lines stay easy to follow; use paragraph for text the user reads in full and body for short copy inside a component. */
  val paragraphLargeBoldFontFamily: String get() = paragraph.paragraphLargeBoldFontFamily

  /** Largest paragraph text — long reading on spacious screens, such as destination guides and articles. Bold weight for emphasis within the role. Paragraph has looser leading than body so blocks of three or more lines stay easy to follow; use paragraph for text the user reads in full and body for short copy inside a component. */
  val paragraphLargeBoldFontWeight: Int get() = paragraph.paragraphLargeBoldFontWeight

  /** Default paragraph text — hotel and property descriptions, reviews, FAQ answers and policy details. Regular weight, the default. Paragraph has looser leading than body so blocks of three or more lines stay easy to follow; use paragraph for text the user reads in full and body for short copy inside a component. */
  val paragraphMediumRegularFontFamily: String get() = paragraph.paragraphMediumRegularFontFamily

  /** Default paragraph text — hotel and property descriptions, reviews, FAQ answers and policy details. Bold weight for emphasis within the role. Paragraph has looser leading than body so blocks of three or more lines stay easy to follow; use paragraph for text the user reads in full and body for short copy inside a component. */
  val paragraphMediumBoldFontFamily: String get() = paragraph.paragraphMediumBoldFontFamily

  /** Default paragraph text — hotel and property descriptions, reviews, FAQ answers and policy details. Bold weight for emphasis within the role. Paragraph has looser leading than body so blocks of three or more lines stay easy to follow; use paragraph for text the user reads in full and body for short copy inside a component. */
  val paragraphMediumBoldFontWeight: Int get() = paragraph.paragraphMediumBoldFontWeight

  /** Smallest paragraph text — terms and conditions, fare rules and other fine print. Regular weight, the default. Paragraph has looser leading than body so blocks of three or more lines stay easy to follow; use paragraph for text the user reads in full and body for short copy inside a component. */
  val paragraphSmallRegularFontFamily: String get() = paragraph.paragraphSmallRegularFontFamily

  /** Smallest paragraph text — terms and conditions, fare rules and other fine print. Bold weight for emphasis within the role. Paragraph has looser leading than body so blocks of three or more lines stay easy to follow; use paragraph for text the user reads in full and body for short copy inside a component. */
  val paragraphSmallBoldFontFamily: String get() = paragraph.paragraphSmallBoldFontFamily

  /** Smallest paragraph text — terms and conditions, fare rules and other fine print. Bold weight for emphasis within the role. Paragraph has looser leading than body so blocks of three or more lines stay easy to follow; use paragraph for text the user reads in full and body for short copy inside a component. */
  val paragraphSmallBoldFontWeight: Int get() = paragraph.paragraphSmallBoldFontWeight

  /** Largest body text — prominent short copy such as list row titles and input values. Regular weight, the default. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodyLargeRegularFontFamily: String get() = body.bodyLargeRegularFontFamily

  /** Largest body text — prominent short copy such as list row titles and input values. Bold weight for emphasis within the role. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodyLargeBoldFontFamily: String get() = body.bodyLargeBoldFontFamily

  /** Largest body text — prominent short copy such as list row titles and input values. Bold weight for emphasis within the role. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodyLargeBoldFontWeight: Int get() = body.bodyLargeBoldFontWeight

  /** Largest body text — prominent short copy such as list row titles and input values. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodyLargeHeavyFontFamily: String get() = body.bodyLargeHeavyFontFamily

  /** Largest body text — prominent short copy such as list row titles and input values. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodyLargeHeavyFontWeight: Int get() = body.bodyLargeHeavyFontWeight

  /** Default body text — short copy inside components, such as list supporting text, snackbar messages and card details. Regular weight, the default. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodyMediumRegularFontFamily: String get() = body.bodyMediumRegularFontFamily

  /** Default body text — short copy inside components, such as list supporting text, snackbar messages and card details. Bold weight for emphasis within the role. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodyMediumBoldFontFamily: String get() = body.bodyMediumBoldFontFamily

  /** Default body text — short copy inside components, such as list supporting text, snackbar messages and card details. Bold weight for emphasis within the role. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodyMediumBoldFontWeight: Int get() = body.bodyMediumBoldFontWeight

  /** Default body text — short copy inside components, such as list supporting text, snackbar messages and card details. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodyMediumHeavyFontFamily: String get() = body.bodyMediumHeavyFontFamily

  /** Default body text — short copy inside components, such as list supporting text, snackbar messages and card details. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodyMediumHeavyFontWeight: Int get() = body.bodyMediumHeavyFontWeight

  /** Smallest body text — captions, helper and error text, and metadata. Regular weight, the default. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodySmallRegularFontFamily: String get() = body.bodySmallRegularFontFamily

  /** Smallest body text — captions, helper and error text, and metadata. Bold weight for emphasis within the role. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodySmallBoldFontFamily: String get() = body.bodySmallBoldFontFamily

  /** Smallest body text — captions, helper and error text, and metadata. Bold weight for emphasis within the role. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodySmallBoldFontWeight: Int get() = body.bodySmallBoldFontWeight

  /** Smallest body text — captions, helper and error text, and metadata. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodySmallHeavyFontFamily: String get() = body.bodySmallHeavyFontFamily

  /** Smallest body text — captions, helper and error text, and metadata. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Body and label share the same metrics; use body for short copy inside a component, paragraph for text the user reads in full, and label for text that names a control. */
  val bodySmallHeavyFontWeight: Int get() = body.bodySmallHeavyFontWeight

  /** Label for large controls — large buttons and inputs. Regular weight, the default. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelLargeRegularFontFamily: String get() = label.labelLargeRegularFontFamily

  /** Label for large controls — large buttons and inputs. Bold weight for emphasis within the role. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelLargeBoldFontFamily: String get() = label.labelLargeBoldFontFamily

  /** Label for large controls — large buttons and inputs. Bold weight for emphasis within the role. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelLargeBoldFontWeight: Int get() = label.labelLargeBoldFontWeight

  /** Label for large controls — large buttons and inputs. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelLargeHeavyFontFamily: String get() = label.labelLargeHeavyFontFamily

  /** Label for large controls — large buttons and inputs. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelLargeHeavyFontWeight: Int get() = label.labelLargeHeavyFontWeight

  /** Default control label — medium buttons, inputs, tabs and chips. Regular weight, the default. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelMediumRegularFontFamily: String get() = label.labelMediumRegularFontFamily

  /** Default control label — medium buttons, inputs, tabs and chips. Bold weight for emphasis within the role. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelMediumBoldFontFamily: String get() = label.labelMediumBoldFontFamily

  /** Default control label — medium buttons, inputs, tabs and chips. Bold weight for emphasis within the role. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelMediumBoldFontWeight: Int get() = label.labelMediumBoldFontWeight

  /** Default control label — medium buttons, inputs, tabs and chips. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelMediumHeavyFontFamily: String get() = label.labelMediumHeavyFontFamily

  /** Default control label — medium buttons, inputs, tabs and chips. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelMediumHeavyFontWeight: Int get() = label.labelMediumHeavyFontWeight

  /** Label for dense controls — small buttons, badges and table headers. Regular weight, the default. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelSmallRegularFontFamily: String get() = label.labelSmallRegularFontFamily

  /** Label for dense controls — small buttons, badges and table headers. Bold weight for emphasis within the role. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelSmallBoldFontFamily: String get() = label.labelSmallBoldFontFamily

  /** Label for dense controls — small buttons, badges and table headers. Bold weight for emphasis within the role. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelSmallBoldFontWeight: Int get() = label.labelSmallBoldFontWeight

  /** Label for dense controls — small buttons, badges and table headers. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelSmallHeavyFontFamily: String get() = label.labelSmallHeavyFontFamily

  /** Label for dense controls — small buttons, badges and table headers. Heaviest weight, for promotional and marketing emphasis rather than routine UI. Label and body share the same metrics; use label for text that names a control, and body or paragraph for text the user reads. */
  val labelSmallHeavyFontWeight: Int get() = label.labelSmallHeavyFontWeight

  /** Background of the primary (solid fill) button — default intent, at rest. */
  val buttonBgPrimaryDefault: Color get() = button.buttonBgPrimaryDefault

  /** Background of the primary (solid fill) button — default intent, on hover. */
  val buttonBgPrimaryHover: Color get() = button.buttonBgPrimaryHover

  /** Background of the primary (solid fill) button — default intent, while pressed. */
  val buttonBgPrimaryPressed: Color get() = button.buttonBgPrimaryPressed

  /** Background of the primary (solid fill) button on an inverted or dark surface, default intent, at rest. The same fill as the light button; use button/bg-primary-default on light surfaces. */
  val buttonBgPrimaryInverseDefault: Color get() = button.buttonBgPrimaryInverseDefault

  /** Background of the primary (solid fill) button on an inverted or dark surface, default intent, on hover. The same fill as the light button; use button/bg-primary-hover on light surfaces. */
  val buttonBgPrimaryInverseHover: Color get() = button.buttonBgPrimaryInverseHover

  /** Background of the primary (solid fill) button on an inverted or dark surface, default intent, while pressed. The same fill as the light button; use button/bg-primary-pressed on light surfaces. */
  val buttonBgPrimaryInversePressed: Color get() = button.buttonBgPrimaryInversePressed

  /** Background of the secondary (outlined) button — default intent, on hover. */
  val buttonBgSecondaryHover: Color get() = button.buttonBgSecondaryHover

  /** Background of the secondary (outlined) button — default intent, while pressed. */
  val buttonBgSecondaryPressed: Color get() = button.buttonBgSecondaryPressed

  /** Background of the secondary (outlined) button on an inverted or dark surface, default intent, on hover. A translucent tint: render it at button/bg-opacity-secondary-inverse-hover so it works on near black, navy and photos under a scrim. */
  val buttonBgSecondaryInverseHover: Color get() = button.buttonBgSecondaryInverseHover

  /** Background of the secondary (outlined) button on an inverted or dark surface, default intent, while pressed. A translucent tint: render it at button/bg-opacity-secondary-inverse-pressed so it works on near black, navy and photos under a scrim. */
  val buttonBgSecondaryInversePressed: Color get() = button.buttonBgSecondaryInversePressed

  /** Background of the tertiary (tinted) button — default intent, at rest. */
  val buttonBgTertiaryDefault: Color get() = button.buttonBgTertiaryDefault

  /** Background of the tertiary (tinted) button — default intent, on hover. */
  val buttonBgTertiaryHover: Color get() = button.buttonBgTertiaryHover

  /** Background of the tertiary (tinted) button — default intent, while pressed. */
  val buttonBgTertiaryPressed: Color get() = button.buttonBgTertiaryPressed

  /** Background of the tertiary (tinted) button on an inverted or dark surface, default intent, at rest. A translucent tint: render it at button/bg-opacity-tertiary-inverse-default so it works on near black, navy and photos under a scrim. */
  val buttonBgTertiaryInverseDefault: Color get() = button.buttonBgTertiaryInverseDefault

  /** Background of the tertiary (tinted) button on an inverted or dark surface, default intent, on hover. A translucent tint: render it at button/bg-opacity-tertiary-inverse-hover so it works on near black, navy and photos under a scrim. */
  val buttonBgTertiaryInverseHover: Color get() = button.buttonBgTertiaryInverseHover

  /** Background of the tertiary (tinted) button on an inverted or dark surface, default intent, while pressed. A translucent tint: render it at button/bg-opacity-tertiary-inverse-pressed so it works on near black, navy and photos under a scrim. */
  val buttonBgTertiaryInversePressed: Color get() = button.buttonBgTertiaryInversePressed

  /** Background of the text (no fill or outline) button — default intent, on hover. */
  val buttonBgTextHover: Color get() = button.buttonBgTextHover

  /** Background of the text (no fill or outline) button — default intent, while pressed. */
  val buttonBgTextPressed: Color get() = button.buttonBgTextPressed

  /** Background of the text (no fill or outline) button on an inverted or dark surface, default intent, on hover. A translucent tint: render it at button/bg-opacity-text-inverse-hover so it works on near black, navy and photos under a scrim. */
  val buttonBgTextInverseHover: Color get() = button.buttonBgTextInverseHover

  /** Background of the text (no fill or outline) button on an inverted or dark surface, default intent, while pressed. A translucent tint: render it at button/bg-opacity-text-inverse-pressed so it works on near black, navy and photos under a scrim. */
  val buttonBgTextInversePressed: Color get() = button.buttonBgTextInversePressed

  /** Colour of the text label in the secondary (outlined) button — default intent. The label keeps this colour on focus; hover and pressed have their own tokens. The icon slots bind to the matching button/icon-* tokens. */
  val buttonLabelSecondaryDefault: Color get() = button.buttonLabelSecondaryDefault

  /** Colour of the text label in the secondary (outlined) button — default intent, on hover. Darker than the resting label so it holds AA as the tinted background deepens. */
  val buttonLabelSecondaryHover: Color get() = button.buttonLabelSecondaryHover

  /** Colour of the text label in the secondary (outlined) button — default intent, while pressed. Darker than the resting label so it holds AA as the tinted background deepens. */
  val buttonLabelSecondaryPressed: Color get() = button.buttonLabelSecondaryPressed

  /** Colour of the text label in the secondary (outlined) button on an inverted or dark surface, default intent, at rest. The label keeps this colour on focus. The icon slots bind to the matching button/icon-* tokens. */
  val buttonLabelSecondaryInverseDefault: Color get() = button.buttonLabelSecondaryInverseDefault

  /** Colour of the text label in the secondary (outlined) button on an inverted or dark surface, default intent, on hover. Lighter than the resting label, the mirror of the light button, where hover and press darken. */
  val buttonLabelSecondaryInverseHover: Color get() = button.buttonLabelSecondaryInverseHover

  /** Colour of the text label in the secondary (outlined) button on an inverted or dark surface, default intent, while pressed. Lighter than the resting label, the mirror of the light button, where hover and press darken. */
  val buttonLabelSecondaryInversePressed: Color get() = button.buttonLabelSecondaryInversePressed

  /** Colour of the text label in the tertiary (tinted) button — default intent. The label keeps this colour on focus; hover and pressed have their own tokens. The icon slots bind to the matching button/icon-* tokens. */
  val buttonLabelTertiaryDefault: Color get() = button.buttonLabelTertiaryDefault

  /** Colour of the text label in the tertiary (tinted) button — default intent, on hover. Darker than the resting label so it holds AA as the tinted background deepens. */
  val buttonLabelTertiaryHover: Color get() = button.buttonLabelTertiaryHover

  /** Colour of the text label in the tertiary (tinted) button — default intent, while pressed. Darker than the resting label so it holds AA as the tinted background deepens. */
  val buttonLabelTertiaryPressed: Color get() = button.buttonLabelTertiaryPressed

  /** Colour of the text label in the tertiary (tinted) button on an inverted or dark surface, default intent, at rest. The label keeps this colour on focus. The icon slots bind to the matching button/icon-* tokens. */
  val buttonLabelTertiaryInverseDefault: Color get() = button.buttonLabelTertiaryInverseDefault

  /** Colour of the text label in the tertiary (tinted) button on an inverted or dark surface, default intent, on hover. Lighter than the resting label, the mirror of the light button, where hover and press darken. */
  val buttonLabelTertiaryInverseHover: Color get() = button.buttonLabelTertiaryInverseHover

  /** Colour of the text label in the tertiary (tinted) button on an inverted or dark surface, default intent, while pressed. Lighter than the resting label, the mirror of the light button, where hover and press darken. */
  val buttonLabelTertiaryInversePressed: Color get() = button.buttonLabelTertiaryInversePressed

  /** Colour of the text label in the text (no fill or outline) button — default intent. The label keeps this colour on focus; hover and pressed have their own tokens. The icon slots bind to the matching button/icon-* tokens. */
  val buttonLabelTextDefault: Color get() = button.buttonLabelTextDefault

  /** Colour of the text label in the text (no fill or outline) button — default intent, on hover. Darker than the resting label so it holds AA as the tinted background deepens. */
  val buttonLabelTextHover: Color get() = button.buttonLabelTextHover

  /** Colour of the text label in the text (no fill or outline) button — default intent, while pressed. Darker than the resting label so it holds AA as the tinted background deepens. */
  val buttonLabelTextPressed: Color get() = button.buttonLabelTextPressed

  /** Colour of the text label in the text (no fill or outline) button on an inverted or dark surface, default intent, at rest. The label keeps this colour on focus. The icon slots bind to the matching button/icon-* tokens. */
  val buttonLabelTextInverseDefault: Color get() = button.buttonLabelTextInverseDefault

  /** Colour of the text label in the text (no fill or outline) button on an inverted or dark surface, default intent, on hover. Lighter than the resting label, the mirror of the light button, where hover and press darken. */
  val buttonLabelTextInverseHover: Color get() = button.buttonLabelTextInverseHover

  /** Colour of the text label in the text (no fill or outline) button on an inverted or dark surface, default intent, while pressed. Lighter than the resting label, the mirror of the light button, where hover and press darken. */
  val buttonLabelTextInversePressed: Color get() = button.buttonLabelTextInversePressed

  /** Outline of the secondary (outlined) button — default intent, at rest. */
  val buttonBorderSecondaryDefault: Color get() = button.buttonBorderSecondaryDefault

  /** Outline of the secondary (outlined) button — default intent, on hover. */
  val buttonBorderSecondaryHover: Color get() = button.buttonBorderSecondaryHover

  /** Outline of the secondary (outlined) button — default intent, while pressed. */
  val buttonBorderSecondaryPressed: Color get() = button.buttonBorderSecondaryPressed

  /** Outline of the secondary (outlined) button on an inverted or dark surface, default intent, at rest. */
  val buttonBorderSecondaryInverseDefault: Color get() = button.buttonBorderSecondaryInverseDefault

  /** Outline of the secondary (outlined) button on an inverted or dark surface, default intent, on hover. */
  val buttonBorderSecondaryInverseHover: Color get() = button.buttonBorderSecondaryInverseHover

  /** Outline of the secondary (outlined) button on an inverted or dark surface, default intent, while pressed. */
  val buttonBorderSecondaryInversePressed: Color get() = button.buttonBorderSecondaryInversePressed

  /** Colour of the keyboard focus ring. The ring is a separate rectangle outside the auto-layout of the button, not a border — the border-* tokens are a different slot. */
  val buttonFocusRing: Color get() = button.buttonFocusRing

  /** Colour of the keyboard focus ring around a button on an inverted or dark surface. Lighter than button/focus-ring, which falls below 3:1 on navy; use it for every inverse hierarchy with the default intent. */
  val buttonFocusRingInverse: Color get() = button.buttonFocusRingInverse

  /** Colour of the leading, trailing and loading icons in the secondary (outlined) button — default intent. The icons keep this colour on focus. Matches button/label-secondary-default at every state, so glyphs and text read as one colour. */
  val buttonIconSecondaryDefault: Color get() = button.buttonIconSecondaryDefault

  /** Colour of the leading, trailing and loading icons in the secondary (outlined) button — default intent, on hover. Matches button/label-secondary-hover. */
  val buttonIconSecondaryHover: Color get() = button.buttonIconSecondaryHover

  /** Colour of the leading, trailing and loading icons in the secondary (outlined) button — default intent, while pressed. Matches button/label-secondary-pressed. */
  val buttonIconSecondaryPressed: Color get() = button.buttonIconSecondaryPressed

  /** Colour of the leading, trailing and loading icons in the secondary (outlined) button on an inverted or dark surface, default intent, at rest. One step deeper than the label, like the other inverse icons. */
  val buttonIconSecondaryInverseDefault: Color get() = button.buttonIconSecondaryInverseDefault

  /** Colour of the leading, trailing and loading icons in the secondary (outlined) button on an inverted or dark surface, default intent, on hover. One step deeper than the label, like the other inverse icons. */
  val buttonIconSecondaryInverseHover: Color get() = button.buttonIconSecondaryInverseHover

  /** Colour of the leading, trailing and loading icons in the secondary (outlined) button on an inverted or dark surface, default intent, while pressed. One step deeper than the label, like the other inverse icons. */
  val buttonIconSecondaryInversePressed: Color get() = button.buttonIconSecondaryInversePressed

  /** Colour of the leading, trailing and loading icons in the tertiary (tinted fill) button — default intent. The icons keep this colour on focus. Matches button/label-tertiary-default at every state, so glyphs and text read as one colour. */
  val buttonIconTertiaryDefault: Color get() = button.buttonIconTertiaryDefault

  /** Colour of the leading, trailing and loading icons in the tertiary (tinted fill) button — default intent, on hover. Matches button/label-tertiary-hover. */
  val buttonIconTertiaryHover: Color get() = button.buttonIconTertiaryHover

  /** Colour of the leading, trailing and loading icons in the tertiary (tinted fill) button — default intent, while pressed. Matches button/label-tertiary-pressed. */
  val buttonIconTertiaryPressed: Color get() = button.buttonIconTertiaryPressed

  /** Colour of the leading, trailing and loading icons in the tertiary (tinted) button on an inverted or dark surface, default intent, at rest. One step deeper than the label, like the other inverse icons. */
  val buttonIconTertiaryInverseDefault: Color get() = button.buttonIconTertiaryInverseDefault

  /** Colour of the leading, trailing and loading icons in the tertiary (tinted) button on an inverted or dark surface, default intent, on hover. One step deeper than the label, like the other inverse icons. */
  val buttonIconTertiaryInverseHover: Color get() = button.buttonIconTertiaryInverseHover

  /** Colour of the leading, trailing and loading icons in the tertiary (tinted) button on an inverted or dark surface, default intent, while pressed. One step deeper than the label, like the other inverse icons. */
  val buttonIconTertiaryInversePressed: Color get() = button.buttonIconTertiaryInversePressed

  /** Colour of the leading, trailing and loading icons in the text (no fill or outline) button — default intent. The icons keep this colour on focus. Matches button/label-text-default at every state, so glyphs and text read as one colour. */
  val buttonIconTextDefault: Color get() = button.buttonIconTextDefault

  /** Colour of the leading, trailing and loading icons in the text (no fill or outline) button — default intent, on hover. Matches button/label-text-hover. */
  val buttonIconTextHover: Color get() = button.buttonIconTextHover

  /** Colour of the leading, trailing and loading icons in the text (no fill or outline) button — default intent, while pressed. Matches button/label-text-pressed. */
  val buttonIconTextPressed: Color get() = button.buttonIconTextPressed

  /** Colour of the leading, trailing and loading icons in the text (no fill or outline) button on an inverted or dark surface, default intent, at rest. One step deeper than the label, like the other inverse icons. */
  val buttonIconTextInverseDefault: Color get() = button.buttonIconTextInverseDefault

  /** Colour of the leading, trailing and loading icons in the text (no fill or outline) button on an inverted or dark surface, default intent, on hover. One step deeper than the label, like the other inverse icons. */
  val buttonIconTextInverseHover: Color get() = button.buttonIconTextInverseHover

  /** Colour of the leading, trailing and loading icons in the text (no fill or outline) button on an inverted or dark surface, default intent, while pressed. One step deeper than the label, like the other inverse icons. */
  val buttonIconTextInversePressed: Color get() = button.buttonIconTextInversePressed

  /** Fill of the checkbox box — unchecked, on hover. */
  val checkboxBgUnselectedHover: Color get() = checkbox.checkboxBgUnselectedHover

  /** Fill of the checkbox box — unchecked, while pressed. */
  val checkboxBgUnselectedPressed: Color get() = checkbox.checkboxBgUnselectedPressed

  /** Fill of the checkbox box — checked, at rest. */
  val checkboxBgSelectedDefault: Color get() = checkbox.checkboxBgSelectedDefault

  /** Fill of the checkbox box — checked, on hover. */
  val checkboxBgSelectedHover: Color get() = checkbox.checkboxBgSelectedHover

  /** Fill of the checkbox box — checked, while pressed. */
  val checkboxBgSelectedPressed: Color get() = checkbox.checkboxBgSelectedPressed

  /** Outline of the checkbox box — unchecked, on hover. */
  val checkboxBorderUnselectedHover: Color get() = checkbox.checkboxBorderUnselectedHover

  /** Outline of the checkbox box — unchecked, while pressed. */
  val checkboxBorderUnselectedPressed: Color get() = checkbox.checkboxBorderUnselectedPressed

  /** Outline of the checkbox box — checked, at rest. */
  val checkboxBorderSelectedDefault: Color get() = checkbox.checkboxBorderSelectedDefault

  /** Halo for a selected checkbox or mixed checkbox. Use state-layer-error for invalid choices. */
  val checkboxStateLayerSelected: Color get() = checkbox.checkboxStateLayerSelected

  /** Outline of the radio circle — unselected, on hover. */
  val radioBorderUnselectedHover: Color get() = radio.radioBorderUnselectedHover

  /** Outline of the radio circle — unselected, while pressed. */
  val radioBorderUnselectedPressed: Color get() = radio.radioBorderUnselectedPressed

  /** Outline of the radio circle — selected, at rest. */
  val radioBorderSelectedDefault: Color get() = radio.radioBorderSelectedDefault

  /** Outline of the radio circle — selected, on hover. */
  val radioBorderSelectedHover: Color get() = radio.radioBorderSelectedHover

  /** Outline of the radio circle — selected, while pressed. */
  val radioBorderSelectedPressed: Color get() = radio.radioBorderSelectedPressed

  /** Colour of the selected dot inside the circle — selected, at rest. */
  val radioDotSelectedDefault: Color get() = radio.radioDotSelectedDefault

  /** Colour of the selected dot inside the circle — selected, on hover. */
  val radioDotSelectedHover: Color get() = radio.radioDotSelectedHover

  /** Colour of the selected dot inside the circle — selected, while pressed. */
  val radioDotSelectedPressed: Color get() = radio.radioDotSelectedPressed

  /** Fill of the radio circle in both selected and unselected states — on hover. */
  val radioBgHover: Color get() = radio.radioBgHover

  /** Fill of the radio circle in both selected and unselected states — while pressed. */
  val radioBgPressed: Color get() = radio.radioBgPressed

  /** Halo for a selected radio. Use state-layer-error for invalid choices. */
  val radioStateLayerSelected: Color get() = radio.radioStateLayerSelected

  /** Outline of the active field, the one that has focus and receives typing, in the Active and Typing states. Drawn at border-width-active. A field in the error state keeps border-error-active instead. */
  val inputBorderActive: Color get() = input.inputBorderActive

  /** Fill of the chip container — selected, at rest and on keyboard focus. A tint rather than a solid brand fill, so a row of selected chips stays calm; the label and border carry the brand colour. */
  val chipBgSelectedDefault: Color get() = chip.chipBgSelectedDefault

  /** Fill of the chip container — selected, on hover. */
  val chipBgSelectedHover: Color get() = chip.chipBgSelectedHover

  /** Fill of the chip container — selected, while pressed. */
  val chipBgSelectedPressed: Color get() = chip.chipBgSelectedPressed

  /** Outline of the chip — selected, at rest and on keyboard focus. Painted only when the border is switched on. */
  val chipBorderSelectedDefault: Color get() = chip.chipBorderSelectedDefault

  /** Outline of a selected Chip or Vertical Chip on hover. Keep the edge distinct from the hover tint. Use border-selected-default at rest or on keyboard focus. */
  val chipBorderSelectedHover: Color get() = chip.chipBorderSelectedHover

  /** Outline of the chip — selected, while pressed. Painted only when the border is switched on. */
  val chipBorderSelectedPressed: Color get() = chip.chipBorderSelectedPressed

  /** Colour of the chip label — selected, at rest and on keyboard focus. */
  val chipLabelSelectedDefault: Color get() = chip.chipLabelSelectedDefault

  /** Colour of the chip label — selected, on hover. Darkens with the fill so it holds AA contrast on bg-selected-hover. */
  val chipLabelSelectedHover: Color get() = chip.chipLabelSelectedHover

  /** Colour of the chip label — selected, while pressed. Darkens with the fill so it holds AA contrast on bg-selected-pressed. */
  val chipLabelSelectedPressed: Color get() = chip.chipLabelSelectedPressed

  /** Colour of the leading icon, trailing icon and remove glyph — selected, Default and Focus. Hover and pressed have their own tokens so the icons darken with the label. Does not apply to the leading image. */
  val chipIconSelectedDefault: Color get() = chip.chipIconSelectedDefault

  /** Colour of the leading icon, trailing icon and remove glyph — selected, on hover. Matches chip/label-selected-hover so icons and label darken together as the fill deepens. */
  val chipIconSelectedHover: Color get() = chip.chipIconSelectedHover

  /** Colour of the leading icon, trailing icon and remove glyph — selected, while pressed. Matches chip/label-selected-pressed. Also colours the remove glyph while the remove button itself is hovered or pressed, because its circle uses the pressed tint and icon-selected-default is too light on it. */
  val chipIconSelectedPressed: Color get() = chip.chipIconSelectedPressed

  /** Circle behind the remove glyph of a removable chip — selected, when the remove button itself is hovered. */
  val chipRemoveBgSelectedHover: Color get() = chip.chipRemoveBgSelectedHover

  /** Circle behind the remove glyph of a removable chip — selected, while the remove button itself is pressed. */
  val chipRemoveBgSelectedPressed: Color get() = chip.chipRemoveBgSelectedPressed

  /** Fill of the action and close buttons on a tinted neutral snackbar, on hover: a light brand tint, the same as a Text Button, since a neutral message has no intent colour to follow. */
  val snackbarBgControlTintedNeutralHover: Color get() = snackbar.snackbarBgControlTintedNeutralHover

  /** Fill of the action and close buttons on a tinted neutral snackbar, while pressed: one brand step deeper than hover, the same as a pressed Text Button. */
  val snackbarBgControlTintedNeutralPressed: Color get() = snackbar.snackbarBgControlTintedNeutralPressed

  /** Action label on a tinted neutral snackbar, at rest and on keyboard focus. Brand coloured, since a neutral message has no intent colour to follow. */
  val snackbarLabelControlTintedNeutralDefault: Color get() = snackbar.snackbarLabelControlTintedNeutralDefault

  /** Action label on a tinted neutral snackbar, on hover. Brand coloured, since a neutral message has no intent colour to follow; darkens with the fill so it keeps AA contrast. */
  val snackbarLabelControlTintedNeutralHover: Color get() = snackbar.snackbarLabelControlTintedNeutralHover

  /** Action label on a tinted neutral snackbar, while pressed. Brand coloured, since a neutral message has no intent colour to follow; darkens with the fill so it keeps AA contrast. */
  val snackbarLabelControlTintedNeutralPressed: Color get() = snackbar.snackbarLabelControlTintedNeutralPressed

  /** Tinted fill of a subtle brand badge, the calm option for status tags beside content. Not used for dots, which are strong only. */
  val badgeBgSubtleBrand: Color get() = badge.badgeBgSubtleBrand

  /** Solid fill of a strong brand badge, used for promotional tags such as New, Deal or MMT Exclusive. Count badges default to strong; for a calmer tag use bg-subtle-brand. */
  val badgeBgStrongBrand: Color get() = badge.badgeBgStrongBrand

  /** Count or text colour on a subtle brand badge. Paired with bg-subtle-brand and holds AA contrast on it. */
  val badgeLabelSubtleBrand: Color get() = badge.badgeLabelSubtleBrand

  /** Fill of a brand dot badge, a count-free marker for new or unread content. The same colour as bg-strong-brand, kept separate so it is checked for 3 to 1 contrast against both page canvases. */
  val badgeDotBrand: Color get() = badge.badgeDotBrand

  /** Label colour of the selected tab at rest and on keyboard focus. Pairs with the brand indicator. */
  val tabLabelSelectedDefault: Color get() = tab.tabLabelSelectedDefault

  /** Label colour of the selected tab on hover. Stays text-brand, which holds AA on the hover grey. */
  val tabLabelSelectedHover: Color get() = tab.tabLabelSelectedHover

  /** Label colour of the selected tab while pressed. One step darker than text-brand, which falls below AA on the pressed grey. */
  val tabLabelSelectedPressed: Color get() = tab.tabLabelSelectedPressed

  /** Colour of the icon on the selected Primary tab, at rest and on keyboard focus. Matches label-selected-default. */
  val tabIconSelectedDefault: Color get() = tab.tabIconSelectedDefault

  /** Colour of the icon on the selected Primary tab on hover. */
  val tabIconSelectedHover: Color get() = tab.tabIconSelectedHover

  /** Colour of the icon on the selected Primary tab while pressed, darkening with the label on the pressed grey. */
  val tabIconSelectedPressed: Color get() = tab.tabIconSelectedPressed

  /** Colour of the underline under the selected tab in every enabled state. Only the selected tab draws it. */
  val tabIndicatorDefault: Color get() = tab.tabIndicatorDefault

  /** Fill of the light blue circle behind a leading icon, for a row that should stand out from its neutral neighbours. Use sparingly, at most one kind per list. */
  val listLeadingContainerBgBrand: Color get() = list.listLeadingContainerBgBrand

  /** Colour of the icon inside a brand leading circle. Pairs with leading-container-bg-brand. */
  val listLeadingContainerIconBrand: Color get() = list.listLeadingContainerIconBrand

  /** Track of a switch that is on, at rest. Also used by the Outlined backup style. Use track-on-disabled when the switch is disabled. */
  val switchTrackOnDefault: Color get() = switch.switchTrackOnDefault

  /** Track of a switch that is on, under the pointer. Web only. */
  val switchTrackOnHover: Color get() = switch.switchTrackOnHover

  /** Track of a switch that is on, while held. */
  val switchTrackOnPressed: Color get() = switch.switchTrackOnPressed

  /** Outlined backup style only, not for product use. Check glyph inside the white thumb of a switch that is on, in every enabled state. Use outlined-icon-disabled when the switch is disabled. */
  val switchOutlinedIconOn: Color get() = switch.switchOutlinedIconOn

  /** Check glyph inside the white thumb of a switch that is on, at rest and on focus. Tracks track-on-default so glyph and track read as one colour. */
  val switchIconOnDefault: Color get() = switch.switchIconOnDefault

  /** Check glyph of a switch that is on, under the pointer. Tracks track-on-hover. Web only. */
  val switchIconOnHover: Color get() = switch.switchIconOnHover

  /** Check glyph of a switch that is on, while held. Tracks track-on-pressed. */
  val switchIconOnPressed: Color get() = switch.switchIconOnPressed

  /** Neutral thumb style, under test against the Brand thumb. Brand label of the selected segment at rest and on keyboard focus. For the pressed thumb use neutral-label-selected-pressed, because this colour falls below AA on the pressed grey. For a disabled segment use label-disabled. */
  val segmentedControlNeutralLabelSelectedDefault: Color get() = segmentedControl.segmentedControlNeutralLabelSelectedDefault

  /** Neutral thumb style, under test against the Brand thumb. Brand label of the selected segment while the thumb is held. One step darker than neutral-label-selected-default so it keeps AA on the pressed grey. */
  val segmentedControlNeutralLabelSelectedPressed: Color get() = segmentedControl.segmentedControlNeutralLabelSelectedPressed

  /** Neutral thumb style, under test against the Brand thumb. Optional leading icon of the selected segment at rest and on keyboard focus. Matches neutral-label-selected-default. */
  val segmentedControlNeutralIconSelectedDefault: Color get() = segmentedControl.segmentedControlNeutralIconSelectedDefault

  /** Neutral thumb style, under test against the Brand thumb. Optional leading icon of the selected segment while the thumb is held. Matches neutral-label-selected-pressed. */
  val segmentedControlNeutralIconSelectedPressed: Color get() = segmentedControl.segmentedControlNeutralIconSelectedPressed

  /** Brand thumb style, under test against the Neutral thumb. Solid brand thumb under the selected segment at rest and on keyboard focus. Drawn without a shadow. */
  val segmentedControlBrandThumbDefault: Color get() = segmentedControl.segmentedControlBrandThumbDefault

  /** Brand thumb style, under test against the Neutral thumb. Solid brand thumb while it is held, before a tap lands or while it is dragged. */
  val segmentedControlBrandThumbPressed: Color get() = segmentedControl.segmentedControlBrandThumbPressed

  /** Tinted thumb style, under test against the Neutral and Brand thumbs. Brand-tinted thumb under the selected segment at rest and on keyboard focus. The tint barely separates from the track, so tinted-thumb-border-default draws its edge. */
  val segmentedControlTintedThumbDefault: Color get() = segmentedControl.segmentedControlTintedThumbDefault

  /** Tinted thumb style, under test against the Neutral and Brand thumbs. Brand-tinted thumb while it is held, before a tap lands or while it is dragged. */
  val segmentedControlTintedThumbPressed: Color get() = segmentedControl.segmentedControlTintedThumbPressed

  /** Tinted thumb style, under test against the Neutral and Brand thumbs. Outline of the tinted thumb at rest and on keyboard focus. Drawn inside the thumb so it does not change size, and it carries the selection against the track. */
  val segmentedControlTintedThumbBorderDefault: Color get() = segmentedControl.segmentedControlTintedThumbBorderDefault

  /** Tinted thumb style, under test against the Neutral and Brand thumbs. Outline of the tinted thumb while it is held. */
  val segmentedControlTintedThumbBorderPressed: Color get() = segmentedControl.segmentedControlTintedThumbBorderPressed

  /** Tinted thumb style, under test against the Neutral and Brand thumbs. Label on the tinted thumb at rest and on keyboard focus. For the pressed thumb use tinted-label-selected-pressed, because this colour falls below AA on the pressed tint. */
  val segmentedControlTintedLabelSelectedDefault: Color get() = segmentedControl.segmentedControlTintedLabelSelectedDefault

  /** Tinted thumb style, under test against the Neutral and Brand thumbs. Label on the tinted thumb while it is held. One step darker than tinted-label-selected-default so it keeps AA on the pressed tint. */
  val segmentedControlTintedLabelSelectedPressed: Color get() = segmentedControl.segmentedControlTintedLabelSelectedPressed

  /** Tinted thumb style, under test against the Neutral and Brand thumbs. Optional leading icon on the tinted thumb at rest and on keyboard focus. Matches tinted-label-selected-default. */
  val segmentedControlTintedIconSelectedDefault: Color get() = segmentedControl.segmentedControlTintedIconSelectedDefault

  /** Tinted thumb style, under test against the Neutral and Brand thumbs. Optional leading icon on the tinted thumb while it is held. Matches tinted-label-selected-pressed. */
  val segmentedControlTintedIconSelectedPressed: Color get() = segmentedControl.segmentedControlTintedIconSelectedPressed

  /** Trailing check on the selected row of a single-select menu, such as Sort by, at rest, on hover and with focus. It is the only mark of selection, so the label stays label-default. Use check-pressed while the row is pressed. */
  val menuCheckDefault: Color get() = menu.menuCheckDefault

  /** Trailing check on the selected row while the row is pressed. One step darker than check-default, which is too light on item-bg-pressed. */
  val menuCheckPressed: Color get() = menu.menuCheckPressed

  /** Part of the track between the start and the thumb, or between the two thumbs of a range. Stays the same while the thumb is hovered or held; the thumb and halo show the state. Use track-active-disabled when disabled. */
  val sliderTrackActive: Color get() = slider.sliderTrackActive

  /** Soft circle behind a thumb under the pointer, drawn under the track. Web only. Use halo-pressed while the thumb is held. */
  val sliderHaloHover: Color get() = slider.sliderHaloHover

  /** Soft circle behind a thumb while it is held or dragged, drawn under the track, so the touch point stays visible around a finger. Halo press only; the Grow press enlarges the thumb to thumb-size-pressed instead. Use halo-hover for the pointer. */
  val sliderHaloPressed: Color get() = slider.sliderHaloPressed

  /** Label of the primary text action, such as Next or Got it, on a Light Rich tooltip, at rest and on focus. Brand blue, so it reads as the main action beside the grey Skip. Use primary-label-light-hover and primary-label-light-pressed as the fill changes. */
  val tooltipPrimaryLabelLight: Color get() = tooltip.tooltipPrimaryLabelLight

  /** Label of the primary text action on a Light Rich tooltip under the pointer. Darkens with the control-bg-light-hover fill so it keeps AA contrast. Web only. */
  val tooltipPrimaryLabelLightHover: Color get() = tooltip.tooltipPrimaryLabelLightHover

  /** Label of the primary text action on a Light Rich tooltip while pressed. Darkens with the control-bg-light-pressed fill so it keeps AA contrast. */
  val tooltipPrimaryLabelLightPressed: Color get() = tooltip.tooltipPrimaryLabelLightPressed

  /** Fill of the primary and secondary text actions and the close button on a Light Rich tooltip under the pointer: a light brand tint, the same as a Text Button. Web only. At rest and on focus they have no fill. Use control-bg-light-pressed while pressed. */
  val tooltipControlBgLightHover: Color get() = tooltip.tooltipControlBgLightHover

  /** Fill of the primary and secondary text actions and the close button on a Light Rich tooltip while pressed, on touch and web: one brand step deeper than hover, the same as a pressed Text Button. Use control-bg-light-hover under the pointer. */
  val tooltipControlBgLightPressed: Color get() = tooltip.tooltipControlBgLightPressed

  companion object {
    val MakeMyTrip = CosmosBrand(
      id = "mmt",
      name = "MakeMyTrip",
      color = ColorTokens(
        colorSurfaceBrand = Color(0xFFEDFAFF),
        colorSurfaceBrandSecondary = Color(0xFFEDFAFF),
        colorControlBrand = Color(0xFF0088FF),
        colorControlBrandHover = Color(0xFF0868C5),
        colorControlBrandPressed = Color(0xFF0D589B),
        colorControlBrandSubtlest = Color(0xFFEDFAFF),
        colorControlBrandSubtlestHover = Color(0xFFD6F3FF),
        colorControlBrandSubtlestPressed = Color(0xFFB5EAFF),
        colorControlBrandSubtle = Color(0xFFD6F3FF),
        colorControlBrandSubtleHover = Color(0xFFB5EAFF),
        colorControlBrandInverse = Color(0xFF48BBFF),
        colorControlBrandSecondary = Color(0xFF0088FF),
        colorControlBrandSecondaryHover = Color(0xFF0868C5),
        colorControlBrandSecondaryPressed = Color(0xFF0D589B),
        colorControlBrandSecondarySubtlest = Color(0xFFEDFAFF),
        colorControlBrandSecondarySubtlestHover = Color(0xFFD6F3FF),
        colorControlBrandSecondarySubtlestPressed = Color(0xFFB5EAFF),
        colorControlBrandSecondarySubtle = Color(0xFFD6F3FF),
        colorControlBrandSecondarySubtleHover = Color(0xFFB5EAFF),
        colorControlBrandSecondaryInverse = Color(0xFF48BBFF),
        colorTextBrand = Color(0xFF0088FF),
        colorTextBrandHover = Color(0xFF0698FF),
        colorTextBrandPressed = Color(0xFF0868C5),
        colorTextBrandInverse = Color(0xFF83DFFF),
        colorTextBrandInverseHover = Color(0xFFB5EAFF),
        colorTextBrandInversePressed = Color(0xFFD6F3FF),
        colorTextBrandSecondary = Color(0xFF0088FF),
        colorTextBrandSecondaryHover = Color(0xFF0698FF),
        colorTextBrandSecondaryPressed = Color(0xFF0868C5),
        colorTextBrandSecondaryInverse = Color(0xFF83DFFF),
        colorTextBrandSecondaryInverseHover = Color(0xFFB5EAFF),
        colorTextBrandSecondaryInversePressed = Color(0xFFD6F3FF),
        colorTextOnBrandSubtlestHover = Color(0xFF0868C5),
        colorTextOnBrandSubtlestPressed = Color(0xFF0D589B),
        colorTextOnBrandSecondarySubtlestHover = Color(0xFF0868C5),
        colorTextOnBrandSecondarySubtlestPressed = Color(0xFF0D589B),
        colorBorderBrand = Color(0xFF0088FF),
        colorBorderBrandHover = Color(0xFF0698FF),
        colorBorderOnBrandSubtlestHover = Color(0xFF0868C5),
        colorBorderBrandPressed = Color(0xFF0868C5),
        colorBorderBrandInverse = Color(0xFF48BBFF),
        colorBorderBrandInverseHover = Color(0xFF83DFFF),
        colorBorderBrandInversePressed = Color(0xFFB5EAFF),
        colorBorderBrandSecondary = Color(0xFF0088FF),
        colorBorderBrandSecondaryHover = Color(0xFF0698FF),
        colorBorderOnBrandSecondarySubtlestHover = Color(0xFF0868C5),
        colorBorderBrandSecondaryPressed = Color(0xFF0868C5),
        colorBorderBrandSecondaryInverse = Color(0xFF48BBFF),
        colorBorderBrandSecondaryInverseHover = Color(0xFF83DFFF),
        colorBorderBrandSecondaryInversePressed = Color(0xFFB5EAFF),
        colorIconBrand = Color(0xFF0088FF),
        colorIconBrandHover = Color(0xFF0698FF),
        colorIconBrandPressed = Color(0xFF0868C5),
        colorIconBrandInverse = Color(0xFF48BBFF),
        colorIconBrandInverseHover = Color(0xFF83DFFF),
        colorIconBrandInversePressed = Color(0xFFB5EAFF),
        colorIconBrandSecondary = Color(0xFF0088FF),
        colorIconBrandSecondaryHover = Color(0xFF0698FF),
        colorIconBrandSecondaryPressed = Color(0xFF0868C5),
        colorIconBrandSecondaryInverse = Color(0xFF48BBFF),
        colorIconBrandSecondaryInverseHover = Color(0xFF83DFFF),
        colorIconBrandSecondaryInversePressed = Color(0xFFB5EAFF),
        colorIconOnBrandSubtlestHover = Color(0xFF0868C5),
        colorIconOnBrandSubtlestPressed = Color(0xFF0D589B),
        colorIconOnBrandSecondarySubtlestHover = Color(0xFF0868C5),
        colorIconOnBrandSecondarySubtlestPressed = Color(0xFF0D589B),
      ),
      typeface = TypefaceTokens(
        typefaceDefault = "Lato",
      ),
      weight = WeightTokens(
        weightBold = 700,
        weightHeavy = 800,
        weightButtonLabel = 800,
      ),
      headline = HeadlineTokens(
        headlineLargeHeavyFontFamily = "Lato",
        headlineLargeHeavyFontWeight = 800,
        headlineMediumHeavyFontFamily = "Lato",
        headlineMediumHeavyFontWeight = 800,
        headlineSmallHeavyFontFamily = "Lato",
        headlineSmallHeavyFontWeight = 800,
      ),
      title = TitleTokens(
        titleLargeRegularFontFamily = "Lato",
        titleLargeBoldFontFamily = "Lato",
        titleLargeBoldFontWeight = 700,
        titleLargeHeavyFontFamily = "Lato",
        titleLargeHeavyFontWeight = 800,
        titleMediumRegularFontFamily = "Lato",
        titleMediumBoldFontFamily = "Lato",
        titleMediumBoldFontWeight = 700,
        titleMediumHeavyFontFamily = "Lato",
        titleMediumHeavyFontWeight = 800,
        titleSmallRegularFontFamily = "Lato",
        titleSmallBoldFontFamily = "Lato",
        titleSmallBoldFontWeight = 700,
        titleSmallHeavyFontFamily = "Lato",
        titleSmallHeavyFontWeight = 800,
      ),
      paragraph = ParagraphTokens(
        paragraphLargeRegularFontFamily = "Lato",
        paragraphLargeBoldFontFamily = "Lato",
        paragraphLargeBoldFontWeight = 700,
        paragraphMediumRegularFontFamily = "Lato",
        paragraphMediumBoldFontFamily = "Lato",
        paragraphMediumBoldFontWeight = 700,
        paragraphSmallRegularFontFamily = "Lato",
        paragraphSmallBoldFontFamily = "Lato",
        paragraphSmallBoldFontWeight = 700,
      ),
      body = BodyTokens(
        bodyLargeRegularFontFamily = "Lato",
        bodyLargeBoldFontFamily = "Lato",
        bodyLargeBoldFontWeight = 700,
        bodyLargeHeavyFontFamily = "Lato",
        bodyLargeHeavyFontWeight = 800,
        bodyMediumRegularFontFamily = "Lato",
        bodyMediumBoldFontFamily = "Lato",
        bodyMediumBoldFontWeight = 700,
        bodyMediumHeavyFontFamily = "Lato",
        bodyMediumHeavyFontWeight = 800,
        bodySmallRegularFontFamily = "Lato",
        bodySmallBoldFontFamily = "Lato",
        bodySmallBoldFontWeight = 700,
        bodySmallHeavyFontFamily = "Lato",
        bodySmallHeavyFontWeight = 800,
      ),
      label = LabelTokens(
        labelLargeRegularFontFamily = "Lato",
        labelLargeBoldFontFamily = "Lato",
        labelLargeBoldFontWeight = 700,
        labelLargeHeavyFontFamily = "Lato",
        labelLargeHeavyFontWeight = 800,
        labelMediumRegularFontFamily = "Lato",
        labelMediumBoldFontFamily = "Lato",
        labelMediumBoldFontWeight = 700,
        labelMediumHeavyFontFamily = "Lato",
        labelMediumHeavyFontWeight = 800,
        labelSmallRegularFontFamily = "Lato",
        labelSmallBoldFontFamily = "Lato",
        labelSmallBoldFontWeight = 700,
        labelSmallHeavyFontFamily = "Lato",
        labelSmallHeavyFontWeight = 800,
      ),
      button = ButtonTokens(
        buttonBgPrimaryDefault = Color(0xFF0088FF),
        buttonBgPrimaryHover = Color(0xFF0868C5),
        buttonBgPrimaryPressed = Color(0xFF0D589B),
        buttonBgPrimaryInverseDefault = Color(0xFF0088FF),
        buttonBgPrimaryInverseHover = Color(0xFF0868C5),
        buttonBgPrimaryInversePressed = Color(0xFF0D589B),
        buttonBgSecondaryHover = Color(0xFFD6F3FF),
        buttonBgSecondaryPressed = Color(0xFFB5EAFF),
        buttonBgSecondaryInverseHover = Color(0xFF48BBFF),
        buttonBgSecondaryInversePressed = Color(0xFF48BBFF),
        buttonBgTertiaryDefault = Color(0xFFEDFAFF),
        buttonBgTertiaryHover = Color(0xFFD6F3FF),
        buttonBgTertiaryPressed = Color(0xFFB5EAFF),
        buttonBgTertiaryInverseDefault = Color(0xFF48BBFF),
        buttonBgTertiaryInverseHover = Color(0xFF48BBFF),
        buttonBgTertiaryInversePressed = Color(0xFF48BBFF),
        buttonBgTextHover = Color(0xFFEDFAFF),
        buttonBgTextPressed = Color(0xFFD6F3FF),
        buttonBgTextInverseHover = Color(0xFF48BBFF),
        buttonBgTextInversePressed = Color(0xFF48BBFF),
        buttonLabelSecondaryDefault = Color(0xFF0088FF),
        buttonLabelSecondaryHover = Color(0xFF0868C5),
        buttonLabelSecondaryPressed = Color(0xFF0D589B),
        buttonLabelSecondaryInverseDefault = Color(0xFF83DFFF),
        buttonLabelSecondaryInverseHover = Color(0xFFB5EAFF),
        buttonLabelSecondaryInversePressed = Color(0xFFD6F3FF),
        buttonLabelTertiaryDefault = Color(0xFF0088FF),
        buttonLabelTertiaryHover = Color(0xFF0868C5),
        buttonLabelTertiaryPressed = Color(0xFF0D589B),
        buttonLabelTertiaryInverseDefault = Color(0xFF83DFFF),
        buttonLabelTertiaryInverseHover = Color(0xFFB5EAFF),
        buttonLabelTertiaryInversePressed = Color(0xFFD6F3FF),
        buttonLabelTextDefault = Color(0xFF0088FF),
        buttonLabelTextHover = Color(0xFF0868C5),
        buttonLabelTextPressed = Color(0xFF0D589B),
        buttonLabelTextInverseDefault = Color(0xFF83DFFF),
        buttonLabelTextInverseHover = Color(0xFFB5EAFF),
        buttonLabelTextInversePressed = Color(0xFFD6F3FF),
        buttonBorderSecondaryDefault = Color(0xFF0088FF),
        buttonBorderSecondaryHover = Color(0xFF0698FF),
        buttonBorderSecondaryPressed = Color(0xFF0868C5),
        buttonBorderSecondaryInverseDefault = Color(0xFF48BBFF),
        buttonBorderSecondaryInverseHover = Color(0xFF83DFFF),
        buttonBorderSecondaryInversePressed = Color(0xFFB5EAFF),
        buttonFocusRing = Color(0xFF0088FF),
        buttonFocusRingInverse = Color(0xFF48BBFF),
        buttonIconSecondaryDefault = Color(0xFF0088FF),
        buttonIconSecondaryHover = Color(0xFF0868C5),
        buttonIconSecondaryPressed = Color(0xFF0D589B),
        buttonIconSecondaryInverseDefault = Color(0xFF48BBFF),
        buttonIconSecondaryInverseHover = Color(0xFF83DFFF),
        buttonIconSecondaryInversePressed = Color(0xFFB5EAFF),
        buttonIconTertiaryDefault = Color(0xFF0088FF),
        buttonIconTertiaryHover = Color(0xFF0868C5),
        buttonIconTertiaryPressed = Color(0xFF0D589B),
        buttonIconTertiaryInverseDefault = Color(0xFF48BBFF),
        buttonIconTertiaryInverseHover = Color(0xFF83DFFF),
        buttonIconTertiaryInversePressed = Color(0xFFB5EAFF),
        buttonIconTextDefault = Color(0xFF0088FF),
        buttonIconTextHover = Color(0xFF0868C5),
        buttonIconTextPressed = Color(0xFF0D589B),
        buttonIconTextInverseDefault = Color(0xFF48BBFF),
        buttonIconTextInverseHover = Color(0xFF83DFFF),
        buttonIconTextInversePressed = Color(0xFFB5EAFF),
      ),
      checkbox = CheckboxTokens(
        checkboxBgUnselectedHover = Color(0xFFEDFAFF),
        checkboxBgUnselectedPressed = Color(0xFFD6F3FF),
        checkboxBgSelectedDefault = Color(0xFF0088FF),
        checkboxBgSelectedHover = Color(0xFF0868C5),
        checkboxBgSelectedPressed = Color(0xFF0D589B),
        checkboxBorderUnselectedHover = Color(0xFF0088FF),
        checkboxBorderUnselectedPressed = Color(0xFF0868C5),
        checkboxBorderSelectedDefault = Color(0xFF0088FF),
        checkboxStateLayerSelected = Color(0xFF0088FF),
      ),
      radio = RadioTokens(
        radioBorderUnselectedHover = Color(0xFF0088FF),
        radioBorderUnselectedPressed = Color(0xFF0868C5),
        radioBorderSelectedDefault = Color(0xFF0088FF),
        radioBorderSelectedHover = Color(0xFF0698FF),
        radioBorderSelectedPressed = Color(0xFF0868C5),
        radioDotSelectedDefault = Color(0xFF0088FF),
        radioDotSelectedHover = Color(0xFF0698FF),
        radioDotSelectedPressed = Color(0xFF0868C5),
        radioBgHover = Color(0xFFEDFAFF),
        radioBgPressed = Color(0xFFD6F3FF),
        radioStateLayerSelected = Color(0xFF0088FF),
      ),
      input = InputTokens(
        inputBorderActive = Color(0xFF0088FF),
      ),
      chip = ChipTokens(
        chipBgSelectedDefault = Color(0xFFEDFAFF),
        chipBgSelectedHover = Color(0xFFD6F3FF),
        chipBgSelectedPressed = Color(0xFFB5EAFF),
        chipBorderSelectedDefault = Color(0xFF0088FF),
        chipBorderSelectedHover = Color(0xFF0868C5),
        chipBorderSelectedPressed = Color(0xFF0868C5),
        chipLabelSelectedDefault = Color(0xFF0088FF),
        chipLabelSelectedHover = Color(0xFF0868C5),
        chipLabelSelectedPressed = Color(0xFF0D589B),
        chipIconSelectedDefault = Color(0xFF0088FF),
        chipIconSelectedHover = Color(0xFF0868C5),
        chipIconSelectedPressed = Color(0xFF0D589B),
        chipRemoveBgSelectedHover = Color(0xFFB5EAFF),
        chipRemoveBgSelectedPressed = Color(0xFFB5EAFF),
      ),
      snackbar = SnackbarTokens(
        snackbarBgControlTintedNeutralHover = Color(0xFFEDFAFF),
        snackbarBgControlTintedNeutralPressed = Color(0xFFD6F3FF),
        snackbarLabelControlTintedNeutralDefault = Color(0xFF0088FF),
        snackbarLabelControlTintedNeutralHover = Color(0xFF0868C5),
        snackbarLabelControlTintedNeutralPressed = Color(0xFF0D589B),
      ),
      badge = BadgeTokens(
        badgeBgSubtleBrand = Color(0xFFEDFAFF),
        badgeBgStrongBrand = Color(0xFF0088FF),
        badgeLabelSubtleBrand = Color(0xFF0088FF),
        badgeDotBrand = Color(0xFF0088FF),
      ),
      tab = TabTokens(
        tabLabelSelectedDefault = Color(0xFF0088FF),
        tabLabelSelectedHover = Color(0xFF0088FF),
        tabLabelSelectedPressed = Color(0xFF0868C5),
        tabIconSelectedDefault = Color(0xFF0088FF),
        tabIconSelectedHover = Color(0xFF0088FF),
        tabIconSelectedPressed = Color(0xFF0868C5),
        tabIndicatorDefault = Color(0xFF0088FF),
      ),
      list = ListTokens(
        listLeadingContainerBgBrand = Color(0xFFEDFAFF),
        listLeadingContainerIconBrand = Color(0xFF0088FF),
      ),
      switch = SwitchTokens(
        switchTrackOnDefault = Color(0xFF0088FF),
        switchTrackOnHover = Color(0xFF0868C5),
        switchTrackOnPressed = Color(0xFF0D589B),
        switchOutlinedIconOn = Color(0xFF0088FF),
        switchIconOnDefault = Color(0xFF0088FF),
        switchIconOnHover = Color(0xFF0868C5),
        switchIconOnPressed = Color(0xFF0D589B),
      ),
      segmentedControl = SegmentedControlTokens(
        segmentedControlNeutralLabelSelectedDefault = Color(0xFF0088FF),
        segmentedControlNeutralLabelSelectedPressed = Color(0xFF0868C5),
        segmentedControlNeutralIconSelectedDefault = Color(0xFF0088FF),
        segmentedControlNeutralIconSelectedPressed = Color(0xFF0868C5),
        segmentedControlBrandThumbDefault = Color(0xFF0088FF),
        segmentedControlBrandThumbPressed = Color(0xFF0D589B),
        segmentedControlTintedThumbDefault = Color(0xFFEDFAFF),
        segmentedControlTintedThumbPressed = Color(0xFFB5EAFF),
        segmentedControlTintedThumbBorderDefault = Color(0xFF0088FF),
        segmentedControlTintedThumbBorderPressed = Color(0xFF0868C5),
        segmentedControlTintedLabelSelectedDefault = Color(0xFF0088FF),
        segmentedControlTintedLabelSelectedPressed = Color(0xFF0D589B),
        segmentedControlTintedIconSelectedDefault = Color(0xFF0088FF),
        segmentedControlTintedIconSelectedPressed = Color(0xFF0D589B),
      ),
      menu = MenuTokens(
        menuCheckDefault = Color(0xFF0088FF),
        menuCheckPressed = Color(0xFF0868C5),
      ),
      slider = SliderTokens(
        sliderTrackActive = Color(0xFF0088FF),
        sliderHaloHover = Color(0xFFEDFAFF),
        sliderHaloPressed = Color(0xFFD6F3FF),
      ),
      tooltip = TooltipTokens(
        tooltipPrimaryLabelLight = Color(0xFF0088FF),
        tooltipPrimaryLabelLightHover = Color(0xFF0868C5),
        tooltipPrimaryLabelLightPressed = Color(0xFF0D589B),
        tooltipControlBgLightHover = Color(0xFFEDFAFF),
        tooltipControlBgLightPressed = Color(0xFFD6F3FF),
      ),
    )

    val MyBiz = CosmosBrand(
      id = "mybiz",
      name = "myBiz",
      color = ColorTokens(
        colorSurfaceBrand = Color(0xFFFFF2ED),
        colorSurfaceBrandSecondary = Color(0xFFFFF2ED),
        colorControlBrand = Color(0xFFFF4929),
        colorControlBrandHover = Color(0xFFFE2B11),
        colorControlBrandPressed = Color(0xFFEF1107),
        colorControlBrandSubtlest = Color(0xFFFFF2ED),
        colorControlBrandSubtlestHover = Color(0xFFFFE0D4),
        colorControlBrandSubtlestPressed = Color(0xFFFFBCA8),
        colorControlBrandSubtle = Color(0xFFFFE0D4),
        colorControlBrandSubtleHover = Color(0xFFFFBCA8),
        colorControlBrandInverse = Color(0xFFFF8F71),
        colorControlBrandSecondary = Color(0xFFFF4929),
        colorControlBrandSecondaryHover = Color(0xFFFE2B11),
        colorControlBrandSecondaryPressed = Color(0xFFEF1107),
        colorControlBrandSecondarySubtlest = Color(0xFFFFF2ED),
        colorControlBrandSecondarySubtlestHover = Color(0xFFFFE0D4),
        colorControlBrandSecondarySubtlestPressed = Color(0xFFFFBCA8),
        colorControlBrandSecondarySubtle = Color(0xFFFFE0D4),
        colorControlBrandSecondarySubtleHover = Color(0xFFFFBCA8),
        colorControlBrandSecondaryInverse = Color(0xFFFF8F71),
        colorTextBrand = Color(0xFFFF4929),
        colorTextBrandHover = Color(0xFFFE2B11),
        colorTextBrandPressed = Color(0xFFEF1107),
        colorTextBrandInverse = Color(0xFFFFBCA8),
        colorTextBrandInverseHover = Color(0xFFFFE0D4),
        colorTextBrandInversePressed = Color(0xFFFFF2ED),
        colorTextBrandSecondary = Color(0xFFFF4929),
        colorTextBrandSecondaryHover = Color(0xFFFE2B11),
        colorTextBrandSecondaryPressed = Color(0xFFEF1107),
        colorTextBrandSecondaryInverse = Color(0xFFFFBCA8),
        colorTextBrandSecondaryInverseHover = Color(0xFFFFE0D4),
        colorTextBrandSecondaryInversePressed = Color(0xFFFFF2ED),
        colorTextOnBrandSubtlestHover = Color(0xFFEF1107),
        colorTextOnBrandSubtlestPressed = Color(0xFFC6080A),
        colorTextOnBrandSecondarySubtlestHover = Color(0xFFEF1107),
        colorTextOnBrandSecondarySubtlestPressed = Color(0xFFC6080A),
        colorBorderBrand = Color(0xFFFF4929),
        colorBorderBrandHover = Color(0xFFFE2B11),
        colorBorderOnBrandSubtlestHover = Color(0xFFEF1107),
        colorBorderBrandPressed = Color(0xFFEF1107),
        colorBorderBrandInverse = Color(0xFFFF8F71),
        colorBorderBrandInverseHover = Color(0xFFFFBCA8),
        colorBorderBrandInversePressed = Color(0xFFFFE0D4),
        colorBorderBrandSecondary = Color(0xFFFF4929),
        colorBorderBrandSecondaryHover = Color(0xFFFE2B11),
        colorBorderOnBrandSecondarySubtlestHover = Color(0xFFEF1107),
        colorBorderBrandSecondaryPressed = Color(0xFFEF1107),
        colorBorderBrandSecondaryInverse = Color(0xFFFF8F71),
        colorBorderBrandSecondaryInverseHover = Color(0xFFFFBCA8),
        colorBorderBrandSecondaryInversePressed = Color(0xFFFFE0D4),
        colorIconBrand = Color(0xFFFF4929),
        colorIconBrandHover = Color(0xFFFE2B11),
        colorIconBrandPressed = Color(0xFFEF1107),
        colorIconBrandInverse = Color(0xFFFF8F71),
        colorIconBrandInverseHover = Color(0xFFFFBCA8),
        colorIconBrandInversePressed = Color(0xFFFFE0D4),
        colorIconBrandSecondary = Color(0xFFFF4929),
        colorIconBrandSecondaryHover = Color(0xFFFE2B11),
        colorIconBrandSecondaryPressed = Color(0xFFEF1107),
        colorIconBrandSecondaryInverse = Color(0xFFFF8F71),
        colorIconBrandSecondaryInverseHover = Color(0xFFFFBCA8),
        colorIconBrandSecondaryInversePressed = Color(0xFFFFE0D4),
        colorIconOnBrandSubtlestHover = Color(0xFFEF1107),
        colorIconOnBrandSubtlestPressed = Color(0xFFC6080A),
        colorIconOnBrandSecondarySubtlestHover = Color(0xFFEF1107),
        colorIconOnBrandSecondarySubtlestPressed = Color(0xFFC6080A),
      ),
      typeface = TypefaceTokens(
        typefaceDefault = "Lato",
      ),
      weight = WeightTokens(
        weightBold = 700,
        weightHeavy = 800,
        weightButtonLabel = 800,
      ),
      headline = HeadlineTokens(
        headlineLargeHeavyFontFamily = "Lato",
        headlineLargeHeavyFontWeight = 800,
        headlineMediumHeavyFontFamily = "Lato",
        headlineMediumHeavyFontWeight = 800,
        headlineSmallHeavyFontFamily = "Lato",
        headlineSmallHeavyFontWeight = 800,
      ),
      title = TitleTokens(
        titleLargeRegularFontFamily = "Lato",
        titleLargeBoldFontFamily = "Lato",
        titleLargeBoldFontWeight = 700,
        titleLargeHeavyFontFamily = "Lato",
        titleLargeHeavyFontWeight = 800,
        titleMediumRegularFontFamily = "Lato",
        titleMediumBoldFontFamily = "Lato",
        titleMediumBoldFontWeight = 700,
        titleMediumHeavyFontFamily = "Lato",
        titleMediumHeavyFontWeight = 800,
        titleSmallRegularFontFamily = "Lato",
        titleSmallBoldFontFamily = "Lato",
        titleSmallBoldFontWeight = 700,
        titleSmallHeavyFontFamily = "Lato",
        titleSmallHeavyFontWeight = 800,
      ),
      paragraph = ParagraphTokens(
        paragraphLargeRegularFontFamily = "Lato",
        paragraphLargeBoldFontFamily = "Lato",
        paragraphLargeBoldFontWeight = 700,
        paragraphMediumRegularFontFamily = "Lato",
        paragraphMediumBoldFontFamily = "Lato",
        paragraphMediumBoldFontWeight = 700,
        paragraphSmallRegularFontFamily = "Lato",
        paragraphSmallBoldFontFamily = "Lato",
        paragraphSmallBoldFontWeight = 700,
      ),
      body = BodyTokens(
        bodyLargeRegularFontFamily = "Lato",
        bodyLargeBoldFontFamily = "Lato",
        bodyLargeBoldFontWeight = 700,
        bodyLargeHeavyFontFamily = "Lato",
        bodyLargeHeavyFontWeight = 800,
        bodyMediumRegularFontFamily = "Lato",
        bodyMediumBoldFontFamily = "Lato",
        bodyMediumBoldFontWeight = 700,
        bodyMediumHeavyFontFamily = "Lato",
        bodyMediumHeavyFontWeight = 800,
        bodySmallRegularFontFamily = "Lato",
        bodySmallBoldFontFamily = "Lato",
        bodySmallBoldFontWeight = 700,
        bodySmallHeavyFontFamily = "Lato",
        bodySmallHeavyFontWeight = 800,
      ),
      label = LabelTokens(
        labelLargeRegularFontFamily = "Lato",
        labelLargeBoldFontFamily = "Lato",
        labelLargeBoldFontWeight = 700,
        labelLargeHeavyFontFamily = "Lato",
        labelLargeHeavyFontWeight = 800,
        labelMediumRegularFontFamily = "Lato",
        labelMediumBoldFontFamily = "Lato",
        labelMediumBoldFontWeight = 700,
        labelMediumHeavyFontFamily = "Lato",
        labelMediumHeavyFontWeight = 800,
        labelSmallRegularFontFamily = "Lato",
        labelSmallBoldFontFamily = "Lato",
        labelSmallBoldFontWeight = 700,
        labelSmallHeavyFontFamily = "Lato",
        labelSmallHeavyFontWeight = 800,
      ),
      button = ButtonTokens(
        buttonBgPrimaryDefault = Color(0xFFFF4929),
        buttonBgPrimaryHover = Color(0xFFFE2B11),
        buttonBgPrimaryPressed = Color(0xFFEF1107),
        buttonBgPrimaryInverseDefault = Color(0xFFFF4929),
        buttonBgPrimaryInverseHover = Color(0xFFFE2B11),
        buttonBgPrimaryInversePressed = Color(0xFFEF1107),
        buttonBgSecondaryHover = Color(0xFFFFE0D4),
        buttonBgSecondaryPressed = Color(0xFFFFBCA8),
        buttonBgSecondaryInverseHover = Color(0xFFFF8F71),
        buttonBgSecondaryInversePressed = Color(0xFFFF8F71),
        buttonBgTertiaryDefault = Color(0xFFFFF2ED),
        buttonBgTertiaryHover = Color(0xFFFFE0D4),
        buttonBgTertiaryPressed = Color(0xFFFFBCA8),
        buttonBgTertiaryInverseDefault = Color(0xFFFF8F71),
        buttonBgTertiaryInverseHover = Color(0xFFFF8F71),
        buttonBgTertiaryInversePressed = Color(0xFFFF8F71),
        buttonBgTextHover = Color(0xFFFFF2ED),
        buttonBgTextPressed = Color(0xFFFFE0D4),
        buttonBgTextInverseHover = Color(0xFFFF8F71),
        buttonBgTextInversePressed = Color(0xFFFF8F71),
        buttonLabelSecondaryDefault = Color(0xFFFF4929),
        buttonLabelSecondaryHover = Color(0xFFEF1107),
        buttonLabelSecondaryPressed = Color(0xFFC6080A),
        buttonLabelSecondaryInverseDefault = Color(0xFFFFBCA8),
        buttonLabelSecondaryInverseHover = Color(0xFFFFE0D4),
        buttonLabelSecondaryInversePressed = Color(0xFFFFF2ED),
        buttonLabelTertiaryDefault = Color(0xFFFF4929),
        buttonLabelTertiaryHover = Color(0xFFEF1107),
        buttonLabelTertiaryPressed = Color(0xFFC6080A),
        buttonLabelTertiaryInverseDefault = Color(0xFFFFBCA8),
        buttonLabelTertiaryInverseHover = Color(0xFFFFE0D4),
        buttonLabelTertiaryInversePressed = Color(0xFFFFF2ED),
        buttonLabelTextDefault = Color(0xFFFF4929),
        buttonLabelTextHover = Color(0xFFEF1107),
        buttonLabelTextPressed = Color(0xFFC6080A),
        buttonLabelTextInverseDefault = Color(0xFFFFBCA8),
        buttonLabelTextInverseHover = Color(0xFFFFE0D4),
        buttonLabelTextInversePressed = Color(0xFFFFF2ED),
        buttonBorderSecondaryDefault = Color(0xFFFF4929),
        buttonBorderSecondaryHover = Color(0xFFFE2B11),
        buttonBorderSecondaryPressed = Color(0xFFEF1107),
        buttonBorderSecondaryInverseDefault = Color(0xFFFF8F71),
        buttonBorderSecondaryInverseHover = Color(0xFFFFBCA8),
        buttonBorderSecondaryInversePressed = Color(0xFFFFE0D4),
        buttonFocusRing = Color(0xFFFF4929),
        buttonFocusRingInverse = Color(0xFFFF8F71),
        buttonIconSecondaryDefault = Color(0xFFFF4929),
        buttonIconSecondaryHover = Color(0xFFEF1107),
        buttonIconSecondaryPressed = Color(0xFFC6080A),
        buttonIconSecondaryInverseDefault = Color(0xFFFF8F71),
        buttonIconSecondaryInverseHover = Color(0xFFFFBCA8),
        buttonIconSecondaryInversePressed = Color(0xFFFFE0D4),
        buttonIconTertiaryDefault = Color(0xFFFF4929),
        buttonIconTertiaryHover = Color(0xFFEF1107),
        buttonIconTertiaryPressed = Color(0xFFC6080A),
        buttonIconTertiaryInverseDefault = Color(0xFFFF8F71),
        buttonIconTertiaryInverseHover = Color(0xFFFFBCA8),
        buttonIconTertiaryInversePressed = Color(0xFFFFE0D4),
        buttonIconTextDefault = Color(0xFFFF4929),
        buttonIconTextHover = Color(0xFFEF1107),
        buttonIconTextPressed = Color(0xFFC6080A),
        buttonIconTextInverseDefault = Color(0xFFFF8F71),
        buttonIconTextInverseHover = Color(0xFFFFBCA8),
        buttonIconTextInversePressed = Color(0xFFFFE0D4),
      ),
      checkbox = CheckboxTokens(
        checkboxBgUnselectedHover = Color(0xFFFFF2ED),
        checkboxBgUnselectedPressed = Color(0xFFFFE0D4),
        checkboxBgSelectedDefault = Color(0xFFFF4929),
        checkboxBgSelectedHover = Color(0xFFFE2B11),
        checkboxBgSelectedPressed = Color(0xFFEF1107),
        checkboxBorderUnselectedHover = Color(0xFFFF4929),
        checkboxBorderUnselectedPressed = Color(0xFFEF1107),
        checkboxBorderSelectedDefault = Color(0xFFFF4929),
        checkboxStateLayerSelected = Color(0xFFFF4929),
      ),
      radio = RadioTokens(
        radioBorderUnselectedHover = Color(0xFFFF4929),
        radioBorderUnselectedPressed = Color(0xFFEF1107),
        radioBorderSelectedDefault = Color(0xFFFF4929),
        radioBorderSelectedHover = Color(0xFFFE2B11),
        radioBorderSelectedPressed = Color(0xFFEF1107),
        radioDotSelectedDefault = Color(0xFFFF4929),
        radioDotSelectedHover = Color(0xFFFE2B11),
        radioDotSelectedPressed = Color(0xFFEF1107),
        radioBgHover = Color(0xFFFFF2ED),
        radioBgPressed = Color(0xFFFFE0D4),
        radioStateLayerSelected = Color(0xFFFF4929),
      ),
      input = InputTokens(
        inputBorderActive = Color(0xFFFF4929),
      ),
      chip = ChipTokens(
        chipBgSelectedDefault = Color(0xFFFFF2ED),
        chipBgSelectedHover = Color(0xFFFFE0D4),
        chipBgSelectedPressed = Color(0xFFFFBCA8),
        chipBorderSelectedDefault = Color(0xFFFF4929),
        chipBorderSelectedHover = Color(0xFFEF1107),
        chipBorderSelectedPressed = Color(0xFFEF1107),
        chipLabelSelectedDefault = Color(0xFFFF4929),
        chipLabelSelectedHover = Color(0xFFEF1107),
        chipLabelSelectedPressed = Color(0xFFC6080A),
        chipIconSelectedDefault = Color(0xFFFF4929),
        chipIconSelectedHover = Color(0xFFEF1107),
        chipIconSelectedPressed = Color(0xFFC6080A),
        chipRemoveBgSelectedHover = Color(0xFFFFBCA8),
        chipRemoveBgSelectedPressed = Color(0xFFFFBCA8),
      ),
      snackbar = SnackbarTokens(
        snackbarBgControlTintedNeutralHover = Color(0xFFFFF2ED),
        snackbarBgControlTintedNeutralPressed = Color(0xFFFFE0D4),
        snackbarLabelControlTintedNeutralDefault = Color(0xFFFF4929),
        snackbarLabelControlTintedNeutralHover = Color(0xFFEF1107),
        snackbarLabelControlTintedNeutralPressed = Color(0xFFC6080A),
      ),
      badge = BadgeTokens(
        badgeBgSubtleBrand = Color(0xFFFFF2ED),
        badgeBgStrongBrand = Color(0xFFFF4929),
        badgeLabelSubtleBrand = Color(0xFFFF4929),
        badgeDotBrand = Color(0xFFFF4929),
      ),
      tab = TabTokens(
        tabLabelSelectedDefault = Color(0xFFFF4929),
        tabLabelSelectedHover = Color(0xFFFF4929),
        tabLabelSelectedPressed = Color(0xFFEF1107),
        tabIconSelectedDefault = Color(0xFFFF4929),
        tabIconSelectedHover = Color(0xFFFF4929),
        tabIconSelectedPressed = Color(0xFFEF1107),
        tabIndicatorDefault = Color(0xFFFF4929),
      ),
      list = ListTokens(
        listLeadingContainerBgBrand = Color(0xFFFFF2ED),
        listLeadingContainerIconBrand = Color(0xFFFF4929),
      ),
      switch = SwitchTokens(
        switchTrackOnDefault = Color(0xFFFF4929),
        switchTrackOnHover = Color(0xFFFE2B11),
        switchTrackOnPressed = Color(0xFFEF1107),
        switchOutlinedIconOn = Color(0xFFFF4929),
        switchIconOnDefault = Color(0xFFFF4929),
        switchIconOnHover = Color(0xFFEF1107),
        switchIconOnPressed = Color(0xFFC6080A),
      ),
      segmentedControl = SegmentedControlTokens(
        segmentedControlNeutralLabelSelectedDefault = Color(0xFFFF4929),
        segmentedControlNeutralLabelSelectedPressed = Color(0xFFEF1107),
        segmentedControlNeutralIconSelectedDefault = Color(0xFFFF4929),
        segmentedControlNeutralIconSelectedPressed = Color(0xFFEF1107),
        segmentedControlBrandThumbDefault = Color(0xFFFF4929),
        segmentedControlBrandThumbPressed = Color(0xFFEF1107),
        segmentedControlTintedThumbDefault = Color(0xFFFFF2ED),
        segmentedControlTintedThumbPressed = Color(0xFFFFBCA8),
        segmentedControlTintedThumbBorderDefault = Color(0xFFFF4929),
        segmentedControlTintedThumbBorderPressed = Color(0xFFEF1107),
        segmentedControlTintedLabelSelectedDefault = Color(0xFFFF4929),
        segmentedControlTintedLabelSelectedPressed = Color(0xFFC6080A),
        segmentedControlTintedIconSelectedDefault = Color(0xFFFF4929),
        segmentedControlTintedIconSelectedPressed = Color(0xFFC6080A),
      ),
      menu = MenuTokens(
        menuCheckDefault = Color(0xFFFF4929),
        menuCheckPressed = Color(0xFFEF1107),
      ),
      slider = SliderTokens(
        sliderTrackActive = Color(0xFFFF4929),
        sliderHaloHover = Color(0xFFFFF2ED),
        sliderHaloPressed = Color(0xFFFFE0D4),
      ),
      tooltip = TooltipTokens(
        tooltipPrimaryLabelLight = Color(0xFFFF4929),
        tooltipPrimaryLabelLightHover = Color(0xFFEF1107),
        tooltipPrimaryLabelLightPressed = Color(0xFFC6080A),
        tooltipControlBgLightHover = Color(0xFFFFF2ED),
        tooltipControlBgLightPressed = Color(0xFFFFE0D4),
      ),
    )

    val Goibibo = CosmosBrand(
      id = "goibibo",
      name = "Goibibo",
      color = ColorTokens(
        colorSurfaceBrand = Color(0xFFFFF7EC),
        colorSurfaceBrandSecondary = Color(0xFFFFF7EC),
        colorControlBrand = Color(0xFFF45900),
        colorControlBrandHover = Color(0xFFCC4102),
        colorControlBrandPressed = Color(0xFFA1340B),
        colorControlBrandSubtlest = Color(0xFFFFF7EC),
        colorControlBrandSubtlestHover = Color(0xFFFFEDD3),
        colorControlBrandSubtlestPressed = Color(0xFFFFD7A5),
        colorControlBrandSubtle = Color(0xFFFFEDD3),
        colorControlBrandSubtleHover = Color(0xFFFFD7A5),
        colorControlBrandInverse = Color(0xFFFF9332),
        colorControlBrandSecondary = Color(0xFFF45900),
        colorControlBrandSecondaryHover = Color(0xFFCC4102),
        colorControlBrandSecondaryPressed = Color(0xFFA1340B),
        colorControlBrandSecondarySubtlest = Color(0xFFFFF7EC),
        colorControlBrandSecondarySubtlestHover = Color(0xFFFFEDD3),
        colorControlBrandSecondarySubtlestPressed = Color(0xFFFFD7A5),
        colorControlBrandSecondarySubtle = Color(0xFFFFEDD3),
        colorControlBrandSecondarySubtleHover = Color(0xFFFFD7A5),
        colorControlBrandSecondaryInverse = Color(0xFFFF9332),
        colorTextBrand = Color(0xFFF45900),
        colorTextBrandHover = Color(0xFFCC4102),
        colorTextBrandPressed = Color(0xFFA1340B),
        colorTextBrandInverse = Color(0xFFFFBB6D),
        colorTextBrandInverseHover = Color(0xFFFFD7A5),
        colorTextBrandInversePressed = Color(0xFFFFEDD3),
        colorTextBrandSecondary = Color(0xFFF45900),
        colorTextBrandSecondaryHover = Color(0xFFCC4102),
        colorTextBrandSecondaryPressed = Color(0xFFA1340B),
        colorTextBrandSecondaryInverse = Color(0xFFFFBB6D),
        colorTextBrandSecondaryInverseHover = Color(0xFFFFD7A5),
        colorTextBrandSecondaryInversePressed = Color(0xFFFFEDD3),
        colorTextOnBrandSubtlestHover = Color(0xFFA1340B),
        colorTextOnBrandSubtlestPressed = Color(0xFF822D0C),
        colorTextOnBrandSecondarySubtlestHover = Color(0xFFA1340B),
        colorTextOnBrandSecondarySubtlestPressed = Color(0xFF822D0C),
        colorBorderBrand = Color(0xFFF45900),
        colorBorderBrandHover = Color(0xFFCC4102),
        colorBorderOnBrandSubtlestHover = Color(0xFFA1340B),
        colorBorderBrandPressed = Color(0xFFA1340B),
        colorBorderBrandInverse = Color(0xFFFF9332),
        colorBorderBrandInverseHover = Color(0xFFFFBB6D),
        colorBorderBrandInversePressed = Color(0xFFFFD7A5),
        colorBorderBrandSecondary = Color(0xFFF45900),
        colorBorderBrandSecondaryHover = Color(0xFFCC4102),
        colorBorderOnBrandSecondarySubtlestHover = Color(0xFFA1340B),
        colorBorderBrandSecondaryPressed = Color(0xFFA1340B),
        colorBorderBrandSecondaryInverse = Color(0xFFFF9332),
        colorBorderBrandSecondaryInverseHover = Color(0xFFFFBB6D),
        colorBorderBrandSecondaryInversePressed = Color(0xFFFFD7A5),
        colorIconBrand = Color(0xFFF45900),
        colorIconBrandHover = Color(0xFFCC4102),
        colorIconBrandPressed = Color(0xFFA1340B),
        colorIconBrandInverse = Color(0xFFFF9332),
        colorIconBrandInverseHover = Color(0xFFFFBB6D),
        colorIconBrandInversePressed = Color(0xFFFFD7A5),
        colorIconBrandSecondary = Color(0xFFF45900),
        colorIconBrandSecondaryHover = Color(0xFFCC4102),
        colorIconBrandSecondaryPressed = Color(0xFFA1340B),
        colorIconBrandSecondaryInverse = Color(0xFFFF9332),
        colorIconBrandSecondaryInverseHover = Color(0xFFFFBB6D),
        colorIconBrandSecondaryInversePressed = Color(0xFFFFD7A5),
        colorIconOnBrandSubtlestHover = Color(0xFFA1340B),
        colorIconOnBrandSubtlestPressed = Color(0xFF822D0C),
        colorIconOnBrandSecondarySubtlestHover = Color(0xFFA1340B),
        colorIconOnBrandSecondarySubtlestPressed = Color(0xFF822D0C),
      ),
      typeface = TypefaceTokens(
        typefaceDefault = "Rubik",
      ),
      weight = WeightTokens(
        weightBold = 600,
        weightHeavy = 700,
        weightButtonLabel = 600,
      ),
      headline = HeadlineTokens(
        headlineLargeHeavyFontFamily = "Rubik",
        headlineLargeHeavyFontWeight = 700,
        headlineMediumHeavyFontFamily = "Rubik",
        headlineMediumHeavyFontWeight = 700,
        headlineSmallHeavyFontFamily = "Rubik",
        headlineSmallHeavyFontWeight = 700,
      ),
      title = TitleTokens(
        titleLargeRegularFontFamily = "Rubik",
        titleLargeBoldFontFamily = "Rubik",
        titleLargeBoldFontWeight = 600,
        titleLargeHeavyFontFamily = "Rubik",
        titleLargeHeavyFontWeight = 700,
        titleMediumRegularFontFamily = "Rubik",
        titleMediumBoldFontFamily = "Rubik",
        titleMediumBoldFontWeight = 600,
        titleMediumHeavyFontFamily = "Rubik",
        titleMediumHeavyFontWeight = 700,
        titleSmallRegularFontFamily = "Rubik",
        titleSmallBoldFontFamily = "Rubik",
        titleSmallBoldFontWeight = 600,
        titleSmallHeavyFontFamily = "Rubik",
        titleSmallHeavyFontWeight = 700,
      ),
      paragraph = ParagraphTokens(
        paragraphLargeRegularFontFamily = "Rubik",
        paragraphLargeBoldFontFamily = "Rubik",
        paragraphLargeBoldFontWeight = 600,
        paragraphMediumRegularFontFamily = "Rubik",
        paragraphMediumBoldFontFamily = "Rubik",
        paragraphMediumBoldFontWeight = 600,
        paragraphSmallRegularFontFamily = "Rubik",
        paragraphSmallBoldFontFamily = "Rubik",
        paragraphSmallBoldFontWeight = 600,
      ),
      body = BodyTokens(
        bodyLargeRegularFontFamily = "Rubik",
        bodyLargeBoldFontFamily = "Rubik",
        bodyLargeBoldFontWeight = 600,
        bodyLargeHeavyFontFamily = "Rubik",
        bodyLargeHeavyFontWeight = 700,
        bodyMediumRegularFontFamily = "Rubik",
        bodyMediumBoldFontFamily = "Rubik",
        bodyMediumBoldFontWeight = 600,
        bodyMediumHeavyFontFamily = "Rubik",
        bodyMediumHeavyFontWeight = 700,
        bodySmallRegularFontFamily = "Rubik",
        bodySmallBoldFontFamily = "Rubik",
        bodySmallBoldFontWeight = 600,
        bodySmallHeavyFontFamily = "Rubik",
        bodySmallHeavyFontWeight = 700,
      ),
      label = LabelTokens(
        labelLargeRegularFontFamily = "Rubik",
        labelLargeBoldFontFamily = "Rubik",
        labelLargeBoldFontWeight = 600,
        labelLargeHeavyFontFamily = "Rubik",
        labelLargeHeavyFontWeight = 700,
        labelMediumRegularFontFamily = "Rubik",
        labelMediumBoldFontFamily = "Rubik",
        labelMediumBoldFontWeight = 600,
        labelMediumHeavyFontFamily = "Rubik",
        labelMediumHeavyFontWeight = 700,
        labelSmallRegularFontFamily = "Rubik",
        labelSmallBoldFontFamily = "Rubik",
        labelSmallBoldFontWeight = 600,
        labelSmallHeavyFontFamily = "Rubik",
        labelSmallHeavyFontWeight = 700,
      ),
      button = ButtonTokens(
        buttonBgPrimaryDefault = Color(0xFFF45900),
        buttonBgPrimaryHover = Color(0xFFCC4102),
        buttonBgPrimaryPressed = Color(0xFFA1340B),
        buttonBgPrimaryInverseDefault = Color(0xFFF45900),
        buttonBgPrimaryInverseHover = Color(0xFFCC4102),
        buttonBgPrimaryInversePressed = Color(0xFFA1340B),
        buttonBgSecondaryHover = Color(0xFFFFEDD3),
        buttonBgSecondaryPressed = Color(0xFFFFD7A5),
        buttonBgSecondaryInverseHover = Color(0xFFFF9332),
        buttonBgSecondaryInversePressed = Color(0xFFFF9332),
        buttonBgTertiaryDefault = Color(0xFFFFF7EC),
        buttonBgTertiaryHover = Color(0xFFFFEDD3),
        buttonBgTertiaryPressed = Color(0xFFFFD7A5),
        buttonBgTertiaryInverseDefault = Color(0xFFFF9332),
        buttonBgTertiaryInverseHover = Color(0xFFFF9332),
        buttonBgTertiaryInversePressed = Color(0xFFFF9332),
        buttonBgTextHover = Color(0xFFFFF7EC),
        buttonBgTextPressed = Color(0xFFFFEDD3),
        buttonBgTextInverseHover = Color(0xFFFF9332),
        buttonBgTextInversePressed = Color(0xFFFF9332),
        buttonLabelSecondaryDefault = Color(0xFFF45900),
        buttonLabelSecondaryHover = Color(0xFFA1340B),
        buttonLabelSecondaryPressed = Color(0xFF822D0C),
        buttonLabelSecondaryInverseDefault = Color(0xFFFFBB6D),
        buttonLabelSecondaryInverseHover = Color(0xFFFFD7A5),
        buttonLabelSecondaryInversePressed = Color(0xFFFFEDD3),
        buttonLabelTertiaryDefault = Color(0xFFF45900),
        buttonLabelTertiaryHover = Color(0xFFA1340B),
        buttonLabelTertiaryPressed = Color(0xFF822D0C),
        buttonLabelTertiaryInverseDefault = Color(0xFFFFBB6D),
        buttonLabelTertiaryInverseHover = Color(0xFFFFD7A5),
        buttonLabelTertiaryInversePressed = Color(0xFFFFEDD3),
        buttonLabelTextDefault = Color(0xFFF45900),
        buttonLabelTextHover = Color(0xFFA1340B),
        buttonLabelTextPressed = Color(0xFF822D0C),
        buttonLabelTextInverseDefault = Color(0xFFFFBB6D),
        buttonLabelTextInverseHover = Color(0xFFFFD7A5),
        buttonLabelTextInversePressed = Color(0xFFFFEDD3),
        buttonBorderSecondaryDefault = Color(0xFFF45900),
        buttonBorderSecondaryHover = Color(0xFFCC4102),
        buttonBorderSecondaryPressed = Color(0xFFA1340B),
        buttonBorderSecondaryInverseDefault = Color(0xFFFF9332),
        buttonBorderSecondaryInverseHover = Color(0xFFFFBB6D),
        buttonBorderSecondaryInversePressed = Color(0xFFFFD7A5),
        buttonFocusRing = Color(0xFFF45900),
        buttonFocusRingInverse = Color(0xFFFF9332),
        buttonIconSecondaryDefault = Color(0xFFF45900),
        buttonIconSecondaryHover = Color(0xFFA1340B),
        buttonIconSecondaryPressed = Color(0xFF822D0C),
        buttonIconSecondaryInverseDefault = Color(0xFFFF9332),
        buttonIconSecondaryInverseHover = Color(0xFFFFBB6D),
        buttonIconSecondaryInversePressed = Color(0xFFFFD7A5),
        buttonIconTertiaryDefault = Color(0xFFF45900),
        buttonIconTertiaryHover = Color(0xFFA1340B),
        buttonIconTertiaryPressed = Color(0xFF822D0C),
        buttonIconTertiaryInverseDefault = Color(0xFFFF9332),
        buttonIconTertiaryInverseHover = Color(0xFFFFBB6D),
        buttonIconTertiaryInversePressed = Color(0xFFFFD7A5),
        buttonIconTextDefault = Color(0xFFF45900),
        buttonIconTextHover = Color(0xFFA1340B),
        buttonIconTextPressed = Color(0xFF822D0C),
        buttonIconTextInverseDefault = Color(0xFFFF9332),
        buttonIconTextInverseHover = Color(0xFFFFBB6D),
        buttonIconTextInversePressed = Color(0xFFFFD7A5),
      ),
      checkbox = CheckboxTokens(
        checkboxBgUnselectedHover = Color(0xFFFFF7EC),
        checkboxBgUnselectedPressed = Color(0xFFFFEDD3),
        checkboxBgSelectedDefault = Color(0xFFF45900),
        checkboxBgSelectedHover = Color(0xFFCC4102),
        checkboxBgSelectedPressed = Color(0xFFA1340B),
        checkboxBorderUnselectedHover = Color(0xFFF45900),
        checkboxBorderUnselectedPressed = Color(0xFFA1340B),
        checkboxBorderSelectedDefault = Color(0xFFF45900),
        checkboxStateLayerSelected = Color(0xFFF45900),
      ),
      radio = RadioTokens(
        radioBorderUnselectedHover = Color(0xFFF45900),
        radioBorderUnselectedPressed = Color(0xFFA1340B),
        radioBorderSelectedDefault = Color(0xFFF45900),
        radioBorderSelectedHover = Color(0xFFCC4102),
        radioBorderSelectedPressed = Color(0xFFA1340B),
        radioDotSelectedDefault = Color(0xFFF45900),
        radioDotSelectedHover = Color(0xFFCC4102),
        radioDotSelectedPressed = Color(0xFFA1340B),
        radioBgHover = Color(0xFFFFF7EC),
        radioBgPressed = Color(0xFFFFEDD3),
        radioStateLayerSelected = Color(0xFFF45900),
      ),
      input = InputTokens(
        inputBorderActive = Color(0xFFF45900),
      ),
      chip = ChipTokens(
        chipBgSelectedDefault = Color(0xFFFFF7EC),
        chipBgSelectedHover = Color(0xFFFFEDD3),
        chipBgSelectedPressed = Color(0xFFFFD7A5),
        chipBorderSelectedDefault = Color(0xFFF45900),
        chipBorderSelectedHover = Color(0xFFA1340B),
        chipBorderSelectedPressed = Color(0xFFA1340B),
        chipLabelSelectedDefault = Color(0xFFF45900),
        chipLabelSelectedHover = Color(0xFFA1340B),
        chipLabelSelectedPressed = Color(0xFF822D0C),
        chipIconSelectedDefault = Color(0xFFF45900),
        chipIconSelectedHover = Color(0xFFA1340B),
        chipIconSelectedPressed = Color(0xFF822D0C),
        chipRemoveBgSelectedHover = Color(0xFFFFD7A5),
        chipRemoveBgSelectedPressed = Color(0xFFFFD7A5),
      ),
      snackbar = SnackbarTokens(
        snackbarBgControlTintedNeutralHover = Color(0xFFFFF7EC),
        snackbarBgControlTintedNeutralPressed = Color(0xFFFFEDD3),
        snackbarLabelControlTintedNeutralDefault = Color(0xFFF45900),
        snackbarLabelControlTintedNeutralHover = Color(0xFFA1340B),
        snackbarLabelControlTintedNeutralPressed = Color(0xFF822D0C),
      ),
      badge = BadgeTokens(
        badgeBgSubtleBrand = Color(0xFFFFF7EC),
        badgeBgStrongBrand = Color(0xFFF45900),
        badgeLabelSubtleBrand = Color(0xFFF45900),
        badgeDotBrand = Color(0xFFF45900),
      ),
      tab = TabTokens(
        tabLabelSelectedDefault = Color(0xFFF45900),
        tabLabelSelectedHover = Color(0xFFF45900),
        tabLabelSelectedPressed = Color(0xFFA1340B),
        tabIconSelectedDefault = Color(0xFFF45900),
        tabIconSelectedHover = Color(0xFFF45900),
        tabIconSelectedPressed = Color(0xFFA1340B),
        tabIndicatorDefault = Color(0xFFF45900),
      ),
      list = ListTokens(
        listLeadingContainerBgBrand = Color(0xFFFFF7EC),
        listLeadingContainerIconBrand = Color(0xFFF45900),
      ),
      switch = SwitchTokens(
        switchTrackOnDefault = Color(0xFFF45900),
        switchTrackOnHover = Color(0xFFCC4102),
        switchTrackOnPressed = Color(0xFFA1340B),
        switchOutlinedIconOn = Color(0xFFF45900),
        switchIconOnDefault = Color(0xFFF45900),
        switchIconOnHover = Color(0xFFA1340B),
        switchIconOnPressed = Color(0xFF822D0C),
      ),
      segmentedControl = SegmentedControlTokens(
        segmentedControlNeutralLabelSelectedDefault = Color(0xFFF45900),
        segmentedControlNeutralLabelSelectedPressed = Color(0xFFA1340B),
        segmentedControlNeutralIconSelectedDefault = Color(0xFFF45900),
        segmentedControlNeutralIconSelectedPressed = Color(0xFFA1340B),
        segmentedControlBrandThumbDefault = Color(0xFFF45900),
        segmentedControlBrandThumbPressed = Color(0xFFA1340B),
        segmentedControlTintedThumbDefault = Color(0xFFFFF7EC),
        segmentedControlTintedThumbPressed = Color(0xFFFFD7A5),
        segmentedControlTintedThumbBorderDefault = Color(0xFFF45900),
        segmentedControlTintedThumbBorderPressed = Color(0xFFA1340B),
        segmentedControlTintedLabelSelectedDefault = Color(0xFFF45900),
        segmentedControlTintedLabelSelectedPressed = Color(0xFF822D0C),
        segmentedControlTintedIconSelectedDefault = Color(0xFFF45900),
        segmentedControlTintedIconSelectedPressed = Color(0xFF822D0C),
      ),
      menu = MenuTokens(
        menuCheckDefault = Color(0xFFF45900),
        menuCheckPressed = Color(0xFFA1340B),
      ),
      slider = SliderTokens(
        sliderTrackActive = Color(0xFFF45900),
        sliderHaloHover = Color(0xFFFFF7EC),
        sliderHaloPressed = Color(0xFFFFEDD3),
      ),
      tooltip = TooltipTokens(
        tooltipPrimaryLabelLight = Color(0xFFF45900),
        tooltipPrimaryLabelLightHover = Color(0xFFA1340B),
        tooltipPrimaryLabelLightPressed = Color(0xFF822D0C),
        tooltipControlBgLightHover = Color(0xFFFFF7EC),
        tooltipControlBgLightPressed = Color(0xFFFFEDD3),
      ),
    )

    val all = listOf(MakeMyTrip, MyBiz, Goibibo)
  }
}

/** The brand of this part of the composition. Defaults to MakeMyTrip. */
val LocalCosmosBrand = staticCompositionLocalOf { CosmosBrand.MakeMyTrip }
