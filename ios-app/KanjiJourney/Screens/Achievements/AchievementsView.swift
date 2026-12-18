import SwiftUI
import SharedCore

/// Achievements screen. Mirrors Android's AchievementsScreen.kt.
/// Summary card, categorized achievement list with progress.
struct AchievementsView: View {
    @EnvironmentObject var container: AppContainer
    @StateObject private var viewModel = AchievementsViewModel()
    var onBack: () -> Void = {}

    var body: some View {
        ZStack {
            GlassColors.background.ignoresSafeArea()

            if viewModel.isLoading {
                VStack(spacing: 16) {
                    ProgressView()
                    Text("Loading achievements...").font(KanjiJourneyTheme.bodyLarge)
                }
            } else {
                ScrollView {
                    VStack(spacing: 16) {
                        // Summary card
                        summaryCard

                        // Achievement categories
                        ForEach(viewModel.categories) { category in
                            VStack(alignment: .leading, spacing: 8) {
                                Text(category.name)
                                    .font(KanjiJourneyTheme.titleLarge)
                                    .fontWeight(.bold)
                                    .padding(.top, 8)

                                ForEach(category.achievements) { achievement in
                                    achievementCard(achievement)
                                }
                            }
                        }
                    }
                    .padding(16)
                }
            }
        }
        .navigationBarBackButtonHidden(true)
        .toolbar {
            ToolbarItem(placement: .navigationBarLeading) {
                Button(action: onBack) {
                    Image(systemName: "chevron.left").accessibilityHidden(true); Text("Back")
                }.foregroundColor(GlassBrand.current)
            }
            ToolbarItem(placement: .principal) {
                Text("Achievements").font(.headline).foregroundColor(GlassColors.textPrimary)
            }
            ToolbarItem(placement: .navigationBarTrailing) {
                Button(action: { viewModel.refresh(container: container) }) {
                    Image(systemName: "arrow.clockwise").accessibilityHidden(true)
                }.foregroundColor(GlassColors.textPrimary)
                .accessibilityLabel("Refresh")
            }
        }
        .toolbarBackground(GlassColors.surfaceLight, for: .navigationBar)
        .toolbarBackground(.visible, for: .navigationBar)
        .toolbarColorScheme(.light, for: .navigationBar)
        .task { viewModel.load(container: container) }
    }

    // MARK: - Summary

    private var summaryCard: some View {
        VStack(spacing: 8) {
            Image(systemName: "trophy.fill").accessibilityHidden(true)
                .font(.system(size: 48))
                .foregroundColor(KanjiJourneyTheme.xpGold)

            Text("\(viewModel.unlockedCount) / \(viewModel.totalAchievements)")
                .font(KanjiJourneyTheme.headlineMedium)
                .fontWeight(.bold)

            Text("Achievements Unlocked")
                .font(KanjiJourneyTheme.bodyMedium)

            if viewModel.totalAchievements > 0 {
                ProgressView(value: Float(viewModel.unlockedCount), total: Float(viewModel.totalAchievements))
                    .tint(KanjiJourneyTheme.primary)
                let pct = Int(Float(viewModel.unlockedCount) / Float(viewModel.totalAchievements) * 100)
                Text("\(pct)% Complete")
                    .font(KanjiJourneyTheme.bodySmall)
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity)
        .glassCard(borderColor: GlassBrand.current.opacity(0.55), borderWidth: 1.5)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(viewModel.unlockedCount) of \(viewModel.totalAchievements) achievements unlocked")
    }

    // MARK: - Achievement Card

    private func achievementCard(_ achievement: AchievementDefinition) -> some View {
        let isUnlocked = achievement.isUnlocked

        return HStack(spacing: 16) {
            Text(isUnlocked ? achievement.icon : "\u{1F512}")
                .font(.system(size: 36))
                .frame(width: 56, height: 56)
                .accessibilityHidden(true)

            VStack(alignment: .leading, spacing: 4) {
                Text(achievement.title)
                    .font(KanjiJourneyTheme.titleMedium)
                    .fontWeight(.bold)
                    .foregroundColor(isUnlocked ? KanjiJourneyTheme.onSurface : KanjiJourneyTheme.onSurfaceVariant.opacity(0.6))

                Text(achievement.description)
                    .font(KanjiJourneyTheme.bodySmall)
                    .foregroundColor(isUnlocked ? KanjiJourneyTheme.onSurface : KanjiJourneyTheme.onSurfaceVariant.opacity(0.6))

                if !isUnlocked {
                    ProgressView(value: achievement.progressPercent / 100)
                        .accessibilityHidden(true)
                        .tint(KanjiJourneyTheme.primary)
                    Text("\(achievement.progress) / \(achievement.target)")
                        .accessibilityLabel("Locked, \(achievement.progress) of \(achievement.target)")
                        .font(KanjiJourneyTheme.labelSmall)
                        .foregroundColor(KanjiJourneyTheme.onSurfaceVariant.opacity(0.6))
                } else {
                    let dateStr: String = {
                        guard let ts = achievement.unlockedAt else { return "" }
                        let fmt = DateFormatter(); fmt.dateFormat = "MMM dd, yyyy"
                        return fmt.string(from: Date(timeIntervalSince1970: Double(ts)))
                    }()
                    Text("\u{2713} Unlocked \(dateStr)")
                        .font(KanjiJourneyTheme.labelSmall)
                        .fontWeight(.bold)
                        .foregroundColor(KanjiJourneyTheme.primary)
                }
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .glassCard(borderColor: isUnlocked ? KanjiJourneyTheme.secondary.opacity(0.55) : GlassColors.border)
        .opacity(isUnlocked ? 1 : 0.72)
        .accessibilityElement(children: .combine)
    }
}
