package com.makemytrip.cosmos.tokens

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import org.junit.Assert.assertEquals
import org.junit.Test

class CosmosTokensTest {
    @Test fun typographyDisablesOnlyCommonAndDiscretionaryLigatures() {
        val style = TextStyle(fontFeatureSettings = CosmosTypography.fontFeatureSettings)
        assertEquals("\"liga\" 0, \"dlig\" 0", style.fontFeatureSettings)
    }

    @Test fun brandsLoadAndExposeTheirTokens() {
        // Compilation alone can produce descriptors too wide for the JVM to load.
        assertEquals(CosmosTokens.colorControlBrand, CosmosBrand.MakeMyTrip.colorControlBrand)
        val base = CosmosBrand.MyBiz
        val custom = base.copy(color = base.color.copy(colorControlBrand = CosmosTokens.colorControlBrand))
        assertEquals(CosmosTokens.colorControlBrand, custom.colorControlBrand)
        for (brand in CosmosBrand.all) {
            val fill: Color = brand.colorControlBrand
            assertEquals(fill, brand.copy().colorControlBrand)
        }
    }
}
