import SwiftUI

struct TokenConsumer: View {
    @Environment(\.cosmosBrand) private var brand

    var body: some View {
        Text("Cosmos")
            .font(Font((UIFont(name: CosmosTokens.bodyMediumRegularFontFamily,
                               size: CosmosTokens.bodyMediumRegularFontSize)
                        ?? .systemFont(ofSize: CosmosTokens.bodyMediumRegularFontSize)).cosmosTypography()))
            .lineHeight(CosmosTokens.bodyMediumRegularLineHeight,
                        fontName: CosmosTokens.bodyMediumRegularFontFamily,
                        fontSize: CosmosTokens.bodyMediumRegularFontSize)
            .foregroundColor(brand.colorControlBrand)
            .environment(\.cosmosBrand, .myBiz)
    }
}
