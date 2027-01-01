import XCTest

/// Opens the test pages in the real Safari of the simulator. The pages measure themselves and report to server.py.
final class SafariTest: XCTestCase {
    let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")

    func open(_ path: String, wait: TimeInterval = 4) {
        XCUIDevice.shared.system.open(URL(string: "http://127.0.0.1:8123/" + path)!)
        _ = safari.wait(for: .runningForeground, timeout: 20)
        Thread.sleep(forTimeInterval: wait)
    }

    /// Taps the first text field of the page until the keyboard is there.
    func tapField() {
        let field = safari.webViews.textFields.firstMatch
        for _ in 0..<3 {
            guard field.waitForExistence(timeout: 15) else { continue }
            field.coordinate(withNormalizedOffset: CGVector(dx: 0.3, dy: 0.5)).tap()
            if safari.keyboards.firstMatch.waitForExistence(timeout: 6) { break }
        }
        Thread.sleep(forTimeInterval: 4)
    }

    func picture(_ name: String) {
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }

    func testAll() {
        open("offline/?warmup", wait: 20)
        picture("start")
        open("facts.html", wait: 8)
        picture("facts")
        open("facts.html?cover")
        for query in ["size=13", "size=16", "size=16&follow"] {
            open("focus.html?" + query)
            tapField()
            picture("focus-" + query)
        }
        for page in ["before", "after"] {
            open("seed.html?\(page).html")
            picture(page)
            tapField()
            picture(page + "-typing")
        }
        open("check.html?before.html", wait: 6)
        open("check.html?after.html", wait: 6)
        open("offline/?first", wait: 6)
        open("switch-off", wait: 2)
        open("offline/?off", wait: 6)
        picture("offline")
        XCUIDevice.shared.orientation = .landscapeLeft
        open("facts.html?landscape")
        open("facts.html?cover&landscape")
        picture("landscape")
        XCUIDevice.shared.orientation = .portrait
    }
}
