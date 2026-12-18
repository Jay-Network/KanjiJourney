import SwiftUI
import SharedCore

// Home in the shared structure and order of the website Home (docs/DESIGN.md "Home order"):
// title, level card, My Kanji Album, the practice list, then Reference (closed). Same names, same row style;
// each platform lists the activities it has. tutoringjay:0, 2026-12-18: "give both the same structure and order".

/// "Your kanji notebook." and its two lines, as on the website.
struct HomeNotebookTitle: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Your kanji notebook.")
                .font(GlassTypography.text(30, bold: true))
                .foregroundColor(GlassColors.textPrimary)
            Text("Meet a kanji. Learn its shape.\nMake it part of your day.")
                .font(KanjiJourneyTheme.bodyLarge)
                .foregroundColor(GlassColors.textSecondary)
        }
        .padding(.top, 12)
        .padding(.bottom, 28)
        .accessibilityElement(children: .combine)
    }
}

/// The level bar of the website: ink outline, paper track, seal-red fill, square ends.
struct NotebookBar: View {
    let value: Double
    var height: CGFloat = 10

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Rectangle().fill(KanjiJourneyTheme.paper)
                Rectangle().fill(KanjiJourneyTheme.accent)
                    .frame(width: geo.size.width * min(max(value, 0), 1))
            }
        }
        .frame(height: height)
        .overlay(Rectangle().stroke(KanjiJourneyTheme.ink, lineWidth: 1))
        .accessibilityElement()
        .accessibilityValue("\(Int(min(max(value, 0), 1) * 100)) percent")
    }
}

/// One "place to go" row: title, an optional detail, an arrow, a line above.
struct NotebookRow: View {
    let title: String
    var detail: String = ""
    var detailColor: Color = GlassColors.textSecondary
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 8) {
                Text(title)
                    .font(GlassTypography.text(17, bold: true))
                    .foregroundColor(GlassColors.textPrimary)
                Spacer()
                if !detail.isEmpty {
                    Text(detail)
                        .font(KanjiJourneyTheme.bodyMedium)
                        .foregroundColor(detailColor)
                }
                Text("→")
                    .font(KanjiJourneyTheme.bodyMedium)
                    .foregroundColor(KanjiJourneyTheme.accent)
                    .accessibilityHidden(true)
            }
            .frame(minHeight: 52)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .overlay(alignment: .top) { Rectangle().fill(KanjiJourneyTheme.line).frame(height: 1) }
    }
}

/// The website's level card, with the app's J Coins as one of its rows.
struct HomeLevelCard: View {
    let state: HomeUiState
    let navigateTo: (NavRoute) -> Void

    var body: some View {
        let xp = Int(state.profile?.totalXp ?? 0)
        let streak = Int(state.profile?.currentStreak ?? 0)
        let coins = Int(state.coinBalance?.displayBalance ?? 0)
        // xpProgress is negative at level 1 (BUG-040); the bar clamps it.
        let progress = Double(state.profile?.xpProgress ?? 0)

        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text("Level \(Int(state.displayLevel))")
                    .font(GlassTypography.text(22, bold: true))
                    .foregroundColor(GlassColors.textPrimary)
                Text("· \(state.tierName)")
                    .font(GlassTypography.text(20))
                    .foregroundColor(GlassColors.textSecondary)
                Spacer()
                Text("\(xp) XP")
                    .font(KanjiJourneyTheme.bodyMedium)
                    .foregroundColor(GlassColors.textSecondary)
            }
            NotebookBar(value: progress)
                .accessibilityLabel("Level progress")
                .padding(.top, 14)
            if let next = state.nextTierName, let nextLevel = state.nextTierLevel {
                Text("Next: \(next) at Level \(Int(nextLevel))")
                    .font(KanjiJourneyTheme.bodySmall)
                    .foregroundColor(GlassColors.textSecondary)
                    .padding(.top, 8)
            }

            HStack(spacing: 0) {
                stat("\(streak)", "Days in a row")
                Rectangle().fill(KanjiJourneyTheme.line).frame(width: 1, height: 56)
                stat("\(state.collectedKanjiCount)", "Kanji collected")
            }
            .padding(.vertical, 16)
            .overlay(alignment: .top) { Rectangle().fill(KanjiJourneyTheme.line).frame(height: 1) }
            .padding(.top, 16)

            NotebookRow(title: "Progress", action: { navigateTo(.progress) })
            NotebookRow(title: "Achievements", action: { navigateTo(.achievements) })
            NotebookRow(title: "J Coins", detail: "\(coins)", detailColor: KanjiJourneyTheme.coinGold, action: { navigateTo(.shop) })
        }
        .padding(20)
        .background(KanjiJourneyTheme.card)
        .overlay(Rectangle().stroke(KanjiJourneyTheme.line, lineWidth: 1))
    }

    private func stat(_ value: String, _ label: String) -> some View {
        VStack(spacing: 4) {
            Text(value)
                .font(GlassTypography.text(28, bold: true))
                .foregroundColor(GlassColors.textPrimary)
            Text(label)
                .font(KanjiJourneyTheme.bodySmall)
                .foregroundColor(GlassColors.textSecondary)
        }
        .frame(maxWidth: .infinity)
        .accessibilityElement(children: .combine)
    }
}

/// "My Kanji Album" as on the website, carrying the app's learning path (grade, kana, radicals) as its progress.
struct HomeAlbumCard: View {
    let state: HomeUiState
    let navigateTo: (NavRoute) -> Void

    var body: some View {
        let grade = state.highestUnlockedGrade
        let gradeCollected = state.perGradeCollectedCounts[grade] ?? 0
        let gradeTotal = state.perGradeTotalCounts[grade] ?? 0

        Button(action: { navigateTo(.collection) }) {
            HStack(alignment: .top, spacing: 20) {
                VStack(alignment: .leading, spacing: 10) {
                    HStack(spacing: 8) {
                        Text("My Kanji Album")
                            .font(GlassTypography.text(22, bold: true))
                            .foregroundColor(GlassColors.textPrimary)
                        Text("→").foregroundColor(KanjiJourneyTheme.accent).accessibilityHidden(true)
                    }
                    Text("Collect, train and write your kanji.")
                        .font(KanjiJourneyTheme.bodyMedium)
                        .foregroundColor(GlassColors.textSecondary)
                    progressRow(grade == 8 ? "Grade 8+" : "Grade \(Int(grade))", detail: "\(gradeCollected) of \(gradeTotal)",
                                value: gradeTotal > 0 ? Double(gradeCollected) / Double(gradeTotal) : 0)
                    progressRow("Hiragana", value: Double(state.hiraganaProgress))
                    progressRow("Katakana", value: Double(state.katakanaProgress))
                    progressRow("Radicals", value: Double(state.radicalProgress))
                }
                Spacer(minLength: 0)
                Text("書")
                    .font(GlassTypography.kanji(40))
                    .foregroundColor(KanjiJourneyTheme.accent)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .overlay(Rectangle().stroke(KanjiJourneyTheme.accent, lineWidth: 1))
                    .accessibilityHidden(true)
            }
            .padding(.vertical, 24)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .overlay(alignment: .top) { Rectangle().fill(KanjiJourneyTheme.ink).frame(height: 1) }
        .overlay(alignment: .bottom) { Rectangle().fill(KanjiJourneyTheme.ink).frame(height: 1) }
    }

    private func progressRow(_ label: String, detail: String? = nil, value: Double) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack {
                Text(label)
                    .font(KanjiJourneyTheme.bodySmall)
                    .foregroundColor(GlassColors.textSecondary)
                Spacer()
                Text(detail ?? "\(Int(min(max(value, 0), 1) * 100))%")
                    .font(KanjiJourneyTheme.bodySmall)
                    .foregroundColor(GlassColors.textSecondary)
            }
            NotebookBar(value: value, height: 6)
                .accessibilityLabel(label)
        }
        .padding(.top, 4)
    }
}

/// The practice list: the website's rows (glyph, name, one line, arrow), the website's names where it is the same
/// activity, then what only the app has.
struct HomePracticeList: View {
    let navigateTo: (NavRoute) -> Void

    private struct Activity {
        let glyph: String
        let title: String
        let note: String
        let route: NavRoute
    }

    private let activities: [Activity] = [
        Activity(glyph: "漢", title: "Kanji Quiz", note: "Practice readings and meanings.", route: .recognition),
        Activity(glyph: "語", title: "Vocabulary", note: "Find a word and its reading.", route: .vocabulary),
        Activity(glyph: "部", title: "Radicals", note: "Learn the parts kanji are built from.", route: .radicalRecognition),
        Activity(glyph: "組", title: "Radical Builder", note: "Build kanji from their parts.", route: .radicalBuilder),
        Activity(glyph: "筆", title: "Writing", note: "Write kanji stroke by stroke.", route: .writing),
        Activity(glyph: "あ", title: "Hiragana", note: "Read the hiragana.", route: .kanaRecognition(kanaType: "HIRAGANA")),
        Activity(glyph: "ア", title: "Katakana", note: "Read the katakana.", route: .kanaRecognition(kanaType: "KATAKANA")),
        Activity(glyph: "見", title: "Camera", note: "Find kanji around you.", route: .camera),
        Activity(glyph: "試", title: "Test Mode", note: "Quiz yourself on grades, JLPT, kana or radicals.", route: .testMode),
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(activities.indices, id: \.self) { index in
                let activity = activities[index]
                Button(action: { navigateTo(activity.route) }) {
                    HStack(spacing: 20) {
                        Text(activity.glyph)
                            .font(GlassTypography.kanji(30))
                            .foregroundColor(GlassColors.textPrimary)
                            .frame(width: 40)
                            .accessibilityHidden(true)
                        VStack(alignment: .leading, spacing: 4) {
                            Text(activity.title)
                                .font(GlassTypography.text(17, bold: true))
                                .foregroundColor(GlassColors.textPrimary)
                            Text(activity.note)
                                .font(KanjiJourneyTheme.bodySmall)
                                .foregroundColor(GlassColors.textSecondary)
                        }
                        Spacer()
                        Text("→")
                            .foregroundColor(GlassColors.textSecondary)
                            .accessibilityHidden(true)
                    }
                    .padding(.vertical, 18)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .overlay(alignment: .bottom) { Rectangle().fill(KanjiJourneyTheme.line).frame(height: 1) }
                .accessibilityElement(children: .combine)
                .accessibilityAddTraits(.isButton)
            }
        }
    }
}
