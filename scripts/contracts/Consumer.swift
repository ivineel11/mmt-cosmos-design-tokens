import SwiftUI

struct TokenConsumer: View {
    @Environment(\.cosmosBrand) private var brand

    var body: some View {
        Text("Cosmos")
            .font(.custom(CosmosTokens.bodyMediumRegularFontFamily, size: CosmosTokens.bodyMediumRegularFontSize))
            .lineHeight(CosmosTokens.bodyMediumRegularLineHeight,
                        fontName: CosmosTokens.bodyMediumRegularFontFamily,
                        fontSize: CosmosTokens.bodyMediumRegularFontSize)
            .foregroundColor(brand.colorBgFillBrand)
            .environment(\.cosmosBrand, .myBiz)
    }
}
