import SwiftUI

/// Feedback entry point in the top bar of the four main tabs (Main, Study, Play, Collect).
/// Matches Android's top-bar IconButton on Home, Games, Study and Collection.
/// Android renders no floating button, so iOS does not either (see FeedbackDialog.swift).
struct FeedbackToolbarButton: View {
    @EnvironmentObject var feedbackViewModel: FeedbackViewModel

    var body: some View {
        Button {
            feedbackViewModel.openDialog()
        } label: {
            Image(systemName: "envelope.fill").accessibilityHidden(true)
                .foregroundColor(GlassColors.textPrimary)
        }
        .accessibilityLabel("Send feedback")
    }
}

/// Version and Update at the right end of the header (fleet rule, docs/DESIGN.md "Header"): `v1.4.132  ⟳ Update`.
/// iOS ships through TestFlight, so Update opens the TestFlight app, which lists a newer build.
struct HeaderVersionUpdate: View {
    @Environment(\.openURL) private var openURL

    var body: some View {
        HStack(spacing: 8) {
            Text("v\(ForceUpgradeChecker.currentAppVersion)")
                .font(GlassTypography.labelMedium)
                .foregroundColor(GlassColors.textSecondary)
                .accessibilityLabel("Version \(ForceUpgradeChecker.currentAppVersion)")
            Button {
                if let url = URL(string: "itms-beta://") { openURL(url) }
            } label: {
                Text("⟳ Update")
                    .font(GlassTypography.labelMedium)
                    .foregroundColor(GlassBrand.current)
                    .padding(.horizontal, 10)
                    .frame(minHeight: 44)
                    .overlay(RoundedRectangle(cornerRadius: 4).stroke(KanjiJourneyTheme.line, lineWidth: 1).frame(height: 32))
            }
            .accessibilityLabel("Update the app")
        }
    }
}

extension View {
    /// Top bar for a main tab: the feedback entry point, then the version and Update at the right end.
    func mainTabToolbar() -> some View {
        self
            .toolbar {
                ToolbarItemGroup(placement: .navigationBarTrailing) {
                    FeedbackToolbarButton()
                    HeaderVersionUpdate()
                }
            }
            .toolbarBackground(GlassColors.surfaceLight, for: .navigationBar)
            .toolbarBackground(.visible, for: .navigationBar)
            .toolbarColorScheme(.light, for: .navigationBar)
    }
}
