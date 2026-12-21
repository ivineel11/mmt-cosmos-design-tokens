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
        assertEquals(CosmosTokens.colorBgFillBrand, CosmosBrand.MakeMyTrip.colorBgFillBrand)
        val base = CosmosBrand.MyBiz
        val custom = base.copy(color = base.color.copy(colorBgFillBrand = CosmosTokens.colorBgFillBrand))
        assertEquals(CosmosTokens.colorBgFillBrand, custom.colorBgFillBrand)
        for (brand in CosmosBrand.all) {
            val fill: Color = brand.colorBgFillBrand
            assertEquals(fill, brand.copy().colorBgFillBrand)
        }
    }
}
