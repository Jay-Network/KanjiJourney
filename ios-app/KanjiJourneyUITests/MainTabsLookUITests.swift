import XCTest

/// Runs only in the manual "iPad screens" workflow: opens the app as a guest and keeps a picture of each main tab,
/// for the one-look comparison with the website and Android (docs/DESIGN.md).
final class MainTabsLookUITests: XCTestCase {
    override func setUpWithError() throws {
        continueAfterFailure = false
    }

    private func capture(_ name: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }

    private func tapTab(_ app: XCUIApplication, _ label: String) throws {
        // The tab bar and a Home card can both carry a label (run 49038008991); tap the visible one.
        let buttons = app.buttons.matching(identifier: label)
        XCTAssertTrue(buttons.firstMatch.waitForExistence(timeout: 10), "BLOCKER: no \(label) tab")
        let tab = try XCTUnwrap(buttons.allElementsBoundByIndex.last(where: { $0.isHittable }), "BLOCKER: \(label) tab not tappable")
        tab.tap()
        sleep(2)
    }

    func testCaptureMainTabs() throws {
        let app = XCUIApplication()
        app.launch()

        let unlock = app.buttons["Unlock All Modes"]
        if unlock.waitForExistence(timeout: 30) {
            capture("0-start")
            if !unlock.isHittable { app.swipeUp() }
            unlock.tap()
        }
        let guest = app.buttons["Try as Guest"]
        if guest.waitForExistence(timeout: 45) {
            capture("0-sign-in")
            for _ in 0..<6 {
                if guest.isHittable { break }
                app.swipeUp()
            }
            guest.tap()
        }
        if app.staticTexts["Japanese Placement Test"].waitForExistence(timeout: 8) {
            capture("0-placement")
            app.buttons["Back"].firstMatch.tap()
        }

        XCTAssertTrue(app.buttons.matching(identifier: "Main").firstMatch.waitForExistence(timeout: 20),
                      "BLOCKER: main tabs not available after guest entry")
        sleep(2)
        capture("1-main")
        app.swipeUp()
        sleep(1)
        capture("1-main-scrolled")

        try tapTab(app, "Study")
        capture("2-study")
        try tapTab(app, "Play")
        capture("3-play")
        try tapTab(app, "Collect")
        capture("4-collect")

        // The app icon on the home screen (the approved 旅路 icon, jworks:81 dlg-4deb5478).
        XCUIDevice.shared.press(.home)
        sleep(3)
        capture("5-home-screen")
    }
}
