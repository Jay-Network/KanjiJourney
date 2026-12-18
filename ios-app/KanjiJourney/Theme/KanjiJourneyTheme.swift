import SwiftUI
import UIKit

/// Design tokens from docs/DESIGN.md ("one look on phone, iPad and web"): paper and ink, seal red as the one accent.
/// The names stay from the old Material3 set so every screen picks up the new look; the values are the shared tokens.
enum KanjiJourneyTheme {
    /// True on iPhone, false on iPad
    static let isPhone = UIDevice.current.userInterfaceIdiom == .phone

    // MARK: - Shared tokens (docs/DESIGN.md "Colours")
    static let paper = Color(hex: 0xF7F4EC)               // page background
    static let card = Color(hex: 0xFFFDF7)                // cards, sheets, the header
    static let ink = Color(hex: 0x292D29)                 // main text, icons
    static let muted = Color(hex: 0x696B61)               // secondary text
    static let line = Color(hex: 0xD5D0C3)                // borders, dividers (1 px)
    static let wash = Color(hex: 0xEEE9DE)                // pressed state, progress track
    static let accent = Color(hex: 0xB53B2D)              // primary buttons, progress fill, selected tab, links
    static let accentDeep = Color(hex: 0x8F2D23)          // pressed primary, text on wash
    static let gold = Color(hex: 0xB8860B)                // J Coins only
    static let right = Color(hex: 0x2E7D4F)               // right answer, always with a mark
    static let wrong = Color(hex: 0xB53B2D)               // wrong answer, always with a mark

    // MARK: - Roles (old names, new values)
    static let primary = accent
    static let primaryDark = accentDeep
    static let onPrimary = card

    static let secondary = ink
    static let secondaryDark = ink
    static let onSecondary = card

    static let tertiary = right                           // was gold; every use marks something right or done
    static let tertiaryDark = right
    static let onTertiary = card

    static let background = paper
    static let backgroundDark = paper
    static let onBackground = ink

    static let surface = card
    static let surfaceDark = paper
    static let surfaceVariant = wash
    static let onSurface = ink
    static let onSurfaceVariant = muted

    // MARK: - Container colors
    static let primaryContainer = wash
    static let onPrimaryContainer = accentDeep
    static let secondaryContainer = wash
    static let onSecondaryContainer = ink

    // MARK: - Status
    static let success = right
    static let error = wrong

    // MARK: - XP / Gold / Coins
    static let xpGold = accent                            // XP uses the accent (progress fill); gold is for J Coins only
    static let coinGold = gold

    // MARK: - Tier colors
    static let tierBronze = Color(hex: 0xCD7F32)
    static let tierSilver = Color(hex: 0xC0C0C0)
    static let tierGold = Color(hex: 0xFFD700)
    static let tierPlatinum = Color(hex: 0xE5E4E2)
    static let tierDiamond = Color(hex: 0xB9F2FF)

    // MARK: - Rarity colors (collection)
    static let rarityCommon = Color(hex: 0x9E9E9E)
    static let rarityUncommon = Color(hex: 0x4CAF50)
    static let rarityRare = Color(hex: 0x2196F3)
    static let rarityEpic = Color(hex: 0x9C27B0)
    static let rarityLegendary = Color(hex: 0xFFD700)

    // MARK: - Grade mastery colors
    static let masteryBeginning = Color(hex: 0x9E9E9E)
    static let masteryDeveloping = Color(hex: 0x42A5F5)
    static let masteryProficient = Color(hex: 0x66BB6A)
    static let masteryAdvanced = Color(hex: 0xFFD54F)

    // MARK: - Typography (Zen Kaku Gothic New; kanji to learn in Klee One)
    static let headlineLarge = GlassTypography.text(36, bold: true)
    static let headlineMedium = GlassTypography.text(32, bold: true)
    static let headlineSmall = GlassTypography.text(28, bold: true)
    static let titleLarge = GlassTypography.text(28, bold: true)
    static let titleMedium = GlassTypography.text(22, bold: true)
    static let titleSmall = GlassTypography.text(18, bold: true)
    static let bodyLarge = GlassTypography.text(17)
    static let bodyMedium = GlassTypography.text(16)
    static let bodySmall = GlassTypography.text(13)
    static let labelLarge = GlassTypography.text(15, bold: true)
    static let labelMedium = GlassTypography.text(13, bold: true)
    static let labelSmall = GlassTypography.text(12, bold: true)

    // Kanji display, scaled for iPad vs iPhone
    static var kanjiDisplay: Font { GlassTypography.kanji(isPhone ? 64 : 96) }
    static var kanjiLarge: Font { GlassTypography.kanji(isPhone ? 48 : 72) }
    static var kanjiMedium: Font { GlassTypography.kanji(isPhone ? 36 : 48) }
    static var kanjiSmall: Font { GlassTypography.kanji(isPhone ? 24 : 32) }
    static var kanjiGrid: Font { GlassTypography.kanji(isPhone ? 28 : 36) }

    // MARK: - Spacing
    static let spacingXS: CGFloat = 4
    static let spacingS: CGFloat = 8
    static let spacingM: CGFloat = 16
    static let spacingL: CGFloat = 24
    static let spacingXL: CGFloat = 32

    // MARK: - Corner radius (cards and buttons are 4, docs/DESIGN.md "Parts")
    static let radiusS: CGFloat = 4
    static let radiusM: CGFloat = 4
    static let radiusL: CGFloat = 4
    static let radiusXL: CGFloat = 8
}

extension Color {
    init(hex: UInt, alpha: Double = 1.0) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255.0,
            green: Double((hex >> 8) & 0xFF) / 255.0,
            blue: Double(hex & 0xFF) / 255.0,
            opacity: alpha
        )
    }
}
