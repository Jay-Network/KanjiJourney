import XCTest

/// Runs only in the manual simulator workflow. The URL is opened by simctl before this test.
final class SimulatorImportUITests: XCTestCase {
    override func setUpWithError() throws {
        continueAfterFailure = false
    }

    private func capture(_ name: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }

    func testImportAndStudy() throws {
        let input = try XCTUnwrap(ProcessInfo.processInfo.environment["IMPORT_KANJI"],
                                 "BLOCKER: missing dispatch input in test runner")
        let literals = Set(input.split(separator: ",").map(String.init))
        XCTAssertFalse(literals.isEmpty)
        let app = XCUIApplication()
        XCTAssertNotEqual(app.state, .notRunning, "BLOCKER: app stopped after simctl opened the import URL")

        // simctl openurl leaves iOS's "Open in "KanjiJourney"?" dialog on screen. Answer it here:
        // otherwise XCTest's automatic interruption handling taps Cancel at the first app tap and
        // the link never reaches the app (screen recording of run 49031097387, BUGS.md BUG-025).
        let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        let openLink = springboard.buttons["Open"]
        if openLink.waitForExistence(timeout: 15) {
            openLink.tap()
        }
        app.activate()

        let unlock = app.buttons["Unlock All Modes"]
        XCTAssertTrue(unlock.waitForExistence(timeout: 30), "BLOCKER: app did not reach Unlock All Modes")
        if !unlock.isHittable { app.swipeUp() }
        unlock.tap()

        let guest = app.buttons["Try as Guest"]
        XCTAssertTrue(guest.waitForExistence(timeout: 45), "BLOCKER: guest path unavailable after app initialization")
        for _ in 0..<6 {
            if guest.isHittable { break }
            app.swipeUp()
        }
        XCTAssertTrue(guest.isHittable, "BLOCKER: Try as Guest cannot be reached; no sign-in attempted")
        guest.tap()

        let alert = app.alerts["KanjiJourney"]
        XCTAssertTrue(alert.waitForExistence(timeout: 45), "BLOCKER: import result alert did not appear")
        capture("import-result")
        let message = alert.staticTexts.allElementsBoundByIndex.map(\.label).joined(separator: " ")
        func count(_ suffix: String) throws -> Int {
            let regex = try NSRegularExpression(pattern: "(\\d+) " + NSRegularExpression.escapedPattern(for: suffix))
            guard let match = regex.firstMatch(in: message, range: NSRange(message.startIndex..., in: message)),
                  let range = Range(match.range(at: 1), in: message) else { return 0 }
            return Int(message[range]) ?? 0
        }
        let imported = try count("kanji added to study deck")
        let known = try count("already studying")
        let missing = try count("not found")
        XCTAssertEqual(imported + known + missing, literals.count, "Import counts do not cover dispatch input")
        XCTAssertGreaterThan(imported, 0, "No new cards imported into the fresh simulator")
        let counts = XCTAttachment(string: "input=\(literals.count) imported=\(imported) already_studying=\(known) not_found=\(missing)")
        counts.name = "import-counts"
        counts.lifetime = .keepAlways
        add(counts)
        alert.buttons["Dismiss deep link result"].tap()

        if app.staticTexts["Japanese Placement Test"].waitForExistence(timeout: 5) {
            app.buttons["Back"].firstMatch.tap()
        }
        // Two "Collect" buttons exist (run 49038008991: "Multiple matching elements"); tap the visible one.
        let collectButtons = app.buttons.matching(identifier: "Collect")
        XCTAssertTrue(collectButtons.firstMatch.waitForExistence(timeout: 10), "BLOCKER: main tabs not available after guest entry")
        let collect = try XCTUnwrap(collectButtons.allElementsBoundByIndex.first(where: { $0.isHittable }),
                                    "BLOCKER: no tappable Collect tab")
        collect.tap()
        let flashcards = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Flashcards")).firstMatch
        XCTAssertTrue(flashcards.waitForExistence(timeout: 15), "BLOCKER: Flashcards deck entry missing")
        flashcards.tap()
        let study = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Study (")).firstMatch
        XCTAssertTrue(study.waitForExistence(timeout: 30), "BLOCKER: imported deck has no study button")
        capture("flashcard-deck")
        study.tap()
        let card = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Tap to reveal")).firstMatch
        XCTAssertTrue(card.waitForExistence(timeout: 30), "BLOCKER: deck study round did not load")
        XCTAssertTrue(literals.contains { card.label.contains($0) }, "Study card is not from the dispatched kanji")
        capture("study-round")
        card.tap()
        XCTAssertTrue(app.buttons["Good"].waitForExistence(timeout: 10), "BLOCKER: study card did not reveal grading controls")
        capture("study-revealed")
    }
}
