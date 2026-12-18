import SwiftUI

// MARK: - Brand colors (per-app, used sparingly: borders, icon tints)

enum GlassBrand {
    static let kanjiJourney = Color(hex: 0xB53B2D)   // seal red, the one accent (docs/DESIGN.md)
    static let kanjiLens    = Color(hex: 0x0D9488)   // teal
    static let eigoQuest    = Color(hex: 0x4A90D9)   // blue
    static let eigoLens     = Color(hex: 0x4F46E5)   // indigo

    /// Current app brand color
    static let current = kanjiJourney
}

// MARK: - Paper-and-ink palette (docs/DESIGN.md; the old "glass" names stay so every screen follows)

enum GlassColors {
    static let background    = KanjiJourneyTheme.paper
    static let surfaceLight  = KanjiJourneyTheme.card
    static let surfaceDark   = KanjiJourneyTheme.paper

    static let border        = KanjiJourneyTheme.line
    static let borderHover   = KanjiJourneyTheme.muted

    static let textPrimary   = KanjiJourneyTheme.ink
    static let textSecondary = KanjiJourneyTheme.muted
    static let textMuted     = KanjiJourneyTheme.muted

    /// Card background: flat card colour (no gradients, no shadows)
    static let cardGradient = LinearGradient(
        colors: [KanjiJourneyTheme.card, KanjiJourneyTheme.card],
        startPoint: .top,
        endPoint: .bottom
    )

    /// Disabled or coming-soon cards: flat wash
    static let cardDisabledGradient = LinearGradient(
        colors: [KanjiJourneyTheme.wash, KanjiJourneyTheme.wash],
        startPoint: .top,
        endPoint: .bottom
    )
}

// MARK: - Typography: Zen Kaku Gothic New for text, Klee One for kanji (docs/DESIGN.md "Type")

enum GlassTypography {
    // Register the bundled fonts: call once at app startup, before any font below is read
    static func registerFonts() {
        let fontNames = ["ZenKakuGothicNew-Regular", "ZenKakuGothicNew-Bold", "KleeOne-Regular"]
        for name in fontNames {
            guard let url = Bundle.main.url(forResource: name, withExtension: "ttf") else { continue }
            CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
        }
    }

    /// Text in Zen Kaku Gothic New (regular or bold); the system font if it is not bundled
    static func text(_ size: CGFloat, bold: Bool = false) -> Font {
        let name = bold ? "ZenKakuGothicNew-Bold" : "ZenKakuGothicNew-Regular"
        if UIFont(name: name, size: size) != nil {
            return .custom(name, size: size)
        }
        return .system(size: size, weight: bold ? .bold : .regular)
    }

    /// A kanji shown as the thing to learn, in Klee One (handwritten look)
    static func kanji(_ size: CGFloat) -> Font {
        if UIFont(name: "KleeOne-Regular", size: size) != nil {
            return .custom("KleeOne-Regular", size: size)
        }
        return .system(size: size, weight: .regular, design: .serif)
    }

    private static func dmSans(_ size: CGFloat, weight: Font.Weight) -> Font {
        text(size, bold: weight == .medium || weight == .semibold || weight == .bold || weight == .heavy)
    }

    // Display
    static let displayLarge  = dmSans(57, weight: .light)
    static let displayMedium = dmSans(45, weight: .light)
    static let displaySmall  = dmSans(36, weight: .light)

    // Headline
    static let headlineLarge  = dmSans(32, weight: .regular)
    static let headlineMedium = dmSans(28, weight: .medium)
    static let headlineSmall  = dmSans(24, weight: .medium)

    // Title
    static let titleLarge  = dmSans(22, weight: .medium)
    static let titleMedium = dmSans(16, weight: .medium)
    static let titleSmall  = dmSans(14, weight: .medium)

    // Body
    static let bodyLarge  = dmSans(16, weight: .regular)
    static let bodyMedium = dmSans(14, weight: .regular)
    static let bodySmall  = dmSans(12, weight: .regular)

    // Label
    static let labelLarge  = dmSans(14, weight: .medium)
    static let labelMedium = dmSans(12, weight: .medium)
    static let labelSmall  = dmSans(11, weight: .medium)
}

// MARK: - Reusable glass components

/// Frosted-glass card with gradient background and brand-tinted border.
struct GlassCard<Content: View>: View {
    var cornerRadius: CGFloat = 4
    var borderColor: Color = GlassColors.border
    var borderWidth: CGFloat = 1
    let content: () -> Content

    init(
        cornerRadius: CGFloat = 4,
        borderColor: Color = GlassColors.border,
        borderWidth: CGFloat = 1,
        @ViewBuilder content: @escaping () -> Content
    ) {
        self.cornerRadius = cornerRadius
        self.borderColor = borderColor
        self.borderWidth = borderWidth
        self.content = content
    }

    var body: some View {
        content()
            .background(GlassColors.cardGradient)
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius))
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius)
                    .stroke(borderColor, lineWidth: borderWidth)
            )
    }
}

private struct GlassCardModifier: ViewModifier {
    let cornerRadius: CGFloat
    let borderColor: Color
    let borderWidth: CGFloat

    func body(content: Content) -> some View {
        content
            .background(GlassColors.cardGradient)
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius))
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius)
                    .stroke(borderColor, lineWidth: borderWidth)
            )
    }
}

extension View {
    func glassCard(
        cornerRadius: CGFloat = 4,
        borderColor: Color = GlassColors.border,
        borderWidth: CGFloat = 1
    ) -> some View {
        modifier(
            GlassCardModifier(
                cornerRadius: cornerRadius,
                borderColor: borderColor,
                borderWidth: borderWidth
            )
        )
    }
}

/// Selectable chip with glass styling.
struct GlassChip<Content: View>: View {
    let selected: Bool
    var selectedColor: Color = GlassBrand.current
    let content: () -> Content

    init(
        selected: Bool,
        selectedColor: Color = GlassBrand.current,
        @ViewBuilder content: @escaping () -> Content
    ) {
        self.selected = selected
        self.selectedColor = selectedColor
        self.content = content
    }

    var body: some View {
        let bg = selected ? selectedColor.opacity(0.14) : KanjiJourneyTheme.card
        let border = selected ? selectedColor : KanjiJourneyTheme.line

        content()
            .padding(.horizontal, 10)
            .padding(.vertical, 5)
            .background(bg)
            .clipShape(RoundedRectangle(cornerRadius: 4))
            .overlay(
                RoundedRectangle(cornerRadius: 4)
                    .stroke(border, lineWidth: 1)
            )
    }
}

/// Top bar: card background, 1 px line below, no gradient or glow (docs/DESIGN.md "Header").
struct GlassTopBar<Title: View, Actions: View, NavIcon: View>: View {
    let title: () -> Title
    let actions: () -> Actions
    let navigationIcon: () -> NavIcon

    init(
        @ViewBuilder title: @escaping () -> Title,
        @ViewBuilder actions: @escaping () -> Actions = { EmptyView() },
        @ViewBuilder navigationIcon: @escaping () -> NavIcon = { EmptyView() }
    ) {
        self.title = title
        self.actions = actions
        self.navigationIcon = navigationIcon
    }

    var body: some View {
        HStack(spacing: 4) {
            navigationIcon()
            title()
                .frame(maxWidth: .infinity, alignment: .leading)
            actions()
        }
        .frame(height: 56)
        .padding(.horizontal, 8)
        .background(KanjiJourneyTheme.card)
        .overlay(alignment: .bottom) {
            Rectangle()
                .fill(KanjiJourneyTheme.line)
                .frame(height: 1)
        }
    }
}

/// Bottom navigation bar: card background, 1 px line on top (docs/DESIGN.md "Bottom tabs").
struct GlassNavigationBar<Content: View>: View {
    let content: () -> Content

    init(@ViewBuilder content: @escaping () -> Content) {
        self.content = content
    }

    var body: some View {
        VStack(spacing: 0) {
            Rectangle()
                .fill(KanjiJourneyTheme.line)
                .frame(height: 1)

            HStack {
                content()
            }
            .frame(height: 64)
            .frame(maxWidth: .infinity)
            .padding(.horizontal, 8)
        }
        .background(KanjiJourneyTheme.card)
    }
}

/// Alternating section backgrounds for visual rhythm.
struct GlassSection<Content: View>: View {
    var variant: Bool = false
    let content: () -> Content

    init(variant: Bool = false, @ViewBuilder content: @escaping () -> Content) {
        self.variant = variant
        self.content = content
    }

    var body: some View {
        content()
            .frame(maxWidth: .infinity)
            .background(variant ? GlassColors.surfaceDark : GlassColors.surfaceLight)
            .overlay(alignment: .top) {
                Rectangle()
                    .fill(KanjiJourneyTheme.line)
                    .frame(height: 1)
            }
    }
}

// MARK: - Utility

/// Brand-tinted border color with adjustable opacity.
func glassBorderColor(_ color: Color = KanjiJourneyTheme.line, alpha: Double = 1) -> Color {
    color.opacity(alpha)
}
