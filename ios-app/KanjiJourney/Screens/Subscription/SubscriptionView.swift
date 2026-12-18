import SwiftUI

/// What was the subscription screen. The iPad and iPhone apps have no purchases: every mode is open and no price or
/// payment link is shown (AppContainer, tutoringjay:0 2026-12-18). Kept as a plain page so old links
/// (`kanjijourney://subscription`) still land somewhere.
struct SubscriptionView: View {
    var onBack: () -> Void = {}

    var body: some View {
        ZStack {
            GlassColors.background.ignoresSafeArea()
            VStack(spacing: 12) {
                Text("Every mode is open")
                    .font(KanjiJourneyTheme.titleMedium)
                    .foregroundColor(GlassColors.textPrimary)
                Text("No purchases in this app. Play any mode you like.")
                    .font(KanjiJourneyTheme.bodyMedium)
                    .foregroundColor(GlassColors.textSecondary)
                    .multilineTextAlignment(.center)
            }
            .padding(24)
        }
        .navigationBarBackButtonHidden(true)
        .toolbar {
            ToolbarItem(placement: .navigationBarLeading) {
                Button(action: onBack) { Image(systemName: "chevron.left").accessibilityHidden(true); Text("Back") }.foregroundColor(GlassBrand.current)
            }
            ToolbarItem(placement: .principal) { Text("Modes").font(.headline).foregroundColor(GlassColors.textPrimary) }
        }
        .toolbarBackground(GlassColors.surfaceLight, for: .navigationBar)
        .toolbarBackground(.visible, for: .navigationBar)
        .toolbarColorScheme(.light, for: .navigationBar)
    }
}
