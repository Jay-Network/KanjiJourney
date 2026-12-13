import SwiftUI

/// Text view that forces Japanese locale for correct CJK glyph rendering.
/// Without this, iOS may render kanji using Chinese font variants.
struct KanjiText: View {
    let text: String
    /// nil = the font set around this view, e.g. `KanjiText(text:).font(.system(size: 96))`.
    /// The old default `.body` was applied inside and beat that outer font, so the flashcard
    /// front's 96 pt kanji drew at body size (BUGS.md BUG-026).
    var font: Font?
    var fontWeight: Font.Weight?
    var color: Color?
    var alignment: TextAlignment?

    var body: some View {
        styledText
            .fontWeight(fontWeight)
            .foregroundColor(color)
            .multilineTextAlignment(alignment ?? .leading)
            .environment(\.locale, Locale(identifier: "ja"))
    }

    private var styledText: Text {
        if let font { return Text(text).font(font) }
        return Text(text)
    }
}
