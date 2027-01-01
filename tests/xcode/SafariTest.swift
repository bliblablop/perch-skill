import XCTest

/// Opens the test pages in the real Safari of the simulator. The pages measure themselves and report to server.py.
final class SafariTest: XCTestCase {
    let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")

    func open(_ path: String, wait: TimeInterval = 4) {
        XCUIDevice.shared.system.open(URL(string: "http://127.0.0.1:8123/" + path)!)
        _ = safari.wait(for: .runningForeground, timeout: 20)
        for name in ["Continue", "Not Now", "Close"] where safari.buttons[name].exists { safari.buttons[name].tap() }
        Thread.sleep(forTimeInterval: wait)
    }

    func picture(_ name: String) {
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }

    func testAll() {
        open("facts.html", wait: 8)
        picture("facts")
        open("facts.html?cover")
        for query in ["size=13", "size=16", "size=16&follow"] {
            open("focus.html?" + query)
            let field = safari.webViews.textFields.firstMatch
            if field.waitForExistence(timeout: 10) { field.tap() }
            Thread.sleep(forTimeInterval: 4)
            picture("focus-" + query)
        }
        for page in ["before", "after"] {
            open("seed.html?\(page).html")
            picture(page)
            let field = safari.webViews.textFields.firstMatch
            if field.waitForExistence(timeout: 10) { field.tap() }
            Thread.sleep(forTimeInterval: 3)
            picture(page + "-typing")
        }
        open("offline/?first", wait: 6)
        open("switch-off", wait: 2)
        open("offline/?off", wait: 6)
        picture("offline")
    }
}
