import Capacitor
import Foundation
import WidgetKit

/*
 * Widżet na ekranie głównym (wersja 1.3) — strona aplikacji.
 *
 * Aplikacja zapisuje przypięte ankiety (tytuł, stan, termin, liczby odpowiedzi) i teksty w języku
 * aplikacji w UserDefaults grupy aplikacji `group.eu.limecontrol.app`, z której czyta rozszerzenie
 * LimeControlWidget. Widżet nie łączy się z serwerem i nie zna hasła. Liczby aktualizuje aplikacja
 * (src/services/homeWidget.ts) oraz sprawdzanie odpowiedzi w tle (BackgroundCheck.swift).
 * Ten sam format czyta LimeControlWidget/LimeControlWidget.swift — zmieniaj oba pliki razem.
 */

struct WidgetSurvey: Codable {
    var profileId: String
    var profileName: String
    var sid: Int
    var title: String
    var link: String
    var active: Bool
    var expires: Double?
    var expiresLabel: String?
    var completed: Int?
    var incomplete: Int?
    var updatedAt: Double?
}

struct WidgetTexts: Codable {
    var title: String
    var empty: String
    var completed: String
    var incomplete: String
    var until: String
    var ended: String
    var inactive: String
    var updated: String
}

struct WidgetState: Codable {
    var items: [WidgetSurvey] = []
    var texts: WidgetTexts?
}

final class HomeWidgetStore {
    static let shared = HomeWidgetStore()
    static let appGroup = "group.eu.limecontrol.app"
    private static let key = "limecontrol.widget"
    private static let widgetKind = "LimeControlSurveys"

    private let lock = NSLock()
    private var defaults: UserDefaults? { UserDefaults(suiteName: Self.appGroup) }

    func load() -> WidgetState {
        lock.lock()
        defer { lock.unlock() }
        return loadUnlocked()
    }

    private func loadUnlocked() -> WidgetState {
        guard let data = defaults?.data(forKey: Self.key),
              let state = try? JSONDecoder().decode(WidgetState.self, from: data) else { return WidgetState() }
        return state
    }

    func save(_ state: WidgetState) {
        lock.lock()
        saveUnlocked(state)
        lock.unlock()
        reload()
    }

    private func saveUnlocked(_ state: WidgetState) {
        guard let data = try? JSONEncoder().encode(state) else { return }
        defaults?.set(data, forKey: Self.key)
    }

    /// Liczby ukończonych odpowiedzi z zadania w tle (niepełne zostają z ostatniego odświeżenia w aplikacji).
    func updateCompleted(profileId: String, counts: [Int: Int]) {
        guard !counts.isEmpty else { return }
        lock.lock()
        var state = loadUnlocked()
        var changed = false
        let now = Date().timeIntervalSince1970 * 1000
        for index in state.items.indices where state.items[index].profileId == profileId {
            guard let n = counts[state.items[index].sid] else { continue }
            state.items[index].completed = n
            state.items[index].updatedAt = now
            changed = true
        }
        if changed { saveUnlocked(state) }
        lock.unlock()
        if changed { reload() }
    }

    private func reload() {
        WidgetCenter.shared.reloadTimelines(ofKind: Self.widgetKind)
    }
}

/// Most JS ↔ widżet (src/services/homeWidget.ts).
@objc(HomeWidgetPlugin)
public class HomeWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "HomeWidgetPlugin"
    public let jsName = "HomeWidget"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getItems", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setItems", returnType: CAPPluginReturnPromise),
    ]

    @objc func getItems(_ call: CAPPluginCall) {
        let state = HomeWidgetStore.shared.load()
        guard let data = try? JSONEncoder().encode(state.items),
              let items = try? JSONSerialization.jsonObject(with: data) as? [Any] else {
            call.resolve(["items": []])
            return
        }
        call.resolve(["items": items])
    }

    @objc func setItems(_ call: CAPPluginCall) {
        let items = call.getArray("items") ?? []
        let texts = call.getObject("texts")
        do {
            let itemData = try JSONSerialization.data(withJSONObject: items)
            var state = WidgetState(items: try JSONDecoder().decode([WidgetSurvey].self, from: itemData))
            if let texts {
                let textData = try JSONSerialization.data(withJSONObject: texts)
                state.texts = try JSONDecoder().decode(WidgetTexts.self, from: textData)
            } else {
                state.texts = HomeWidgetStore.shared.load().texts
            }
            HomeWidgetStore.shared.save(state)
            call.resolve()
        } catch {
            call.reject("Invalid widget data")
        }
    }
}
