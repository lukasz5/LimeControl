import BackgroundTasks
import Capacitor
import Foundation
import Security
import UIKit
import UserNotifications

/*
 * Sprawdzanie nowych odpowiedzi w tle (wersja 1.3).
 *
 * Kilka razy dziennie system uruchamia zadanie BGAppRefreshTask: dla każdego profilu, w którym użytkownik
 * włączył tę funkcję, zadanie loguje się do LimeSurvey (get_session_key), pobiera liczbę ukończonych
 * odpowiedzi aktywnych ankiet (get_summary) i — jeśli przybyło odpowiedzi — pokazuje powiadomienie.
 *
 * Hasło do zadania w tle jest w pęku kluczy z atrybutem AfterFirstUnlockThisDeviceOnly: bez biometrii,
 * dostępne po pierwszym odblokowaniu telefonu, nie trafia do kopii zapasowej ani na inne urządzenia.
 * Lista ankiet, ostatnie liczby odpowiedzi i stan są w UserDefaults (bez hasła). Nic nie wychodzi poza
 * urządzenie i serwer LimeSurvey użytkownika.
 */

/// Kontroler mostu Capacitor, który rejestruje wtyczki tej aplikacji (tworzy go SceneDelegate).
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(BackgroundCheckPlugin())
        bridge?.registerPluginInstance(HomeWidgetPlugin())
    }
}

struct BackgroundSurvey: Codable {
    var sid: Int
    var title: String
    var link: String
    var count: Int?
}

struct BackgroundProfile: Codable {
    var profileId: String
    var profileName: String
    var rpcEndpoint: String
    var username: String
    var authPlugin: String
    var link: String
    var surveys: [BackgroundSurvey]
    var lastCheckAt: Double?
    /// "auth" (złe hasło — sprawdzanie wstrzymane), "network", "server".
    var lastError: String?
    var paused: Bool
}

/// Szablony tekstów w języku interfejsu: {0}, {1}, {2} jak w funkcji t() aplikacji.
struct BackgroundTexts: Codable {
    var title: String
    var bodyOne: String
    var bodyMany: String
}

struct BackgroundState: Codable {
    var profiles: [String: BackgroundProfile] = [:]
    var texts: BackgroundTexts?
}

enum BackgroundKeychain {
    static let service = "eu.limecontrol.app/background"

    static func save(_ account: String, _ password: String) -> Bool {
        delete(account)
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account,
            kSecValueData as String: Data(password.utf8),
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
        ]
        return SecItemAdd(query as CFDictionary, nil) == errSecSuccess
    }

    static func read(_ account: String) -> String? {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account,
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne,
        ]
        var item: CFTypeRef?
        guard SecItemCopyMatching(query as CFDictionary, &item) == errSecSuccess, let data = item as? Data else {
            return nil
        }
        return String(data: data, encoding: .utf8)
    }

    static func delete(_ account: String) {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account,
        ]
        SecItemDelete(query as CFDictionary)
    }
}

enum BackgroundRpcError: Error {
    case auth
    case network
    case server
}

final class BackgroundCheck {
    static let shared = BackgroundCheck()
    static let taskId = "eu.limecontrol.app.responses"
    /// Najwcześniejszy odstęp między sprawdzeniami; faktyczny termin wybiera system.
    static let interval: TimeInterval = 3 * 60 * 60
    static let maxSurveys = 20

    private let storageKey = "limecontrol.backgroundCheck"
    private let lock = NSLock()
    private let session: URLSession = {
        let config = URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest = 20
        config.timeoutIntervalForResource = 25
        return URLSession(configuration: config)
    }()

    // MARK: stan

    func load() -> BackgroundState {
        lock.lock()
        defer { lock.unlock() }
        return loadUnlocked()
    }

    private func loadUnlocked() -> BackgroundState {
        guard let data = UserDefaults.standard.data(forKey: storageKey),
              let state = try? JSONDecoder().decode(BackgroundState.self, from: data) else {
            return BackgroundState()
        }
        return state
    }

    @discardableResult
    func mutate<T>(_ change: (inout BackgroundState) -> T) -> T {
        lock.lock()
        defer { lock.unlock() }
        var state = loadUnlocked()
        let result = change(&state)
        if let data = try? JSONEncoder().encode(state) {
            UserDefaults.standard.set(data, forKey: storageKey)
        }
        return result
    }

    // MARK: harmonogram

    func register() {
        BGTaskScheduler.shared.register(forTaskWithIdentifier: Self.taskId, using: nil) { task in
            guard let refresh = task as? BGAppRefreshTask else {
                task.setTaskCompleted(success: false)
                return
            }
            self.handle(refresh)
        }
    }

    func schedule() {
        let active = load().profiles.values.contains { !$0.paused }
        guard active else {
            BGTaskScheduler.shared.cancel(taskRequestWithIdentifier: Self.taskId)
            return
        }
        let request = BGAppRefreshTaskRequest(identifier: Self.taskId)
        request.earliestBeginDate = Date(timeIntervalSinceNow: Self.interval)
        // Symulator nie obsługuje BGTaskScheduler — wtedy submit zwraca błąd i nic się nie dzieje.
        try? BGTaskScheduler.shared.submit(request)
    }

    private func handle(_ task: BGAppRefreshTask) {
        schedule()
        let work = Task {
            await self.checkAll(notify: true)
            task.setTaskCompleted(success: !Task.isCancelled)
        }
        task.expirationHandler = { work.cancel() }
    }

    // MARK: sprawdzanie

    func checkAll(notify: Bool) async {
        for id in load().profiles.keys.sorted() {
            if Task.isCancelled { return }
            _ = await check(profileId: id, notify: notify)
        }
    }

    /// Sprawdza jeden profil; zwraca jego stan po sprawdzeniu (nil, gdy profilu nie ma).
    func check(profileId: String, notify: Bool) async -> BackgroundProfile? {
        guard let profile = load().profiles[profileId] else { return nil }
        if profile.paused { return profile }
        guard let password = BackgroundKeychain.read(profileId) else {
            return finish(profileId, error: "auth", counts: [:])
        }

        var counts: [Int: Int] = [:]
        do {
            let keyValue = try await rpc(profile.rpcEndpoint, "get_session_key", [profile.username, password, profile.authPlugin])
            guard let key = keyValue as? String, !key.isEmpty else { throw BackgroundRpcError.auth }
            defer {
                let endpoint = profile.rpcEndpoint
                Task { _ = try? await self.rpc(endpoint, "release_session_key", [key]) }
            }
            for survey in profile.surveys.prefix(Self.maxSurveys) {
                try Task.checkCancellation()
                let value = try await rpc(profile.rpcEndpoint, "get_summary", [key, survey.sid, "completed_responses"])
                // Nieaktywna ankieta zwraca {"status": …} zamiast liczby — pomijamy ją.
                if let n = intValue(value) { counts[survey.sid] = n }
            }
        } catch BackgroundRpcError.auth {
            return finish(profileId, error: "auth", counts: [:])
        } catch BackgroundRpcError.server {
            return finish(profileId, error: "server", counts: counts)
        } catch {
            return finish(profileId, error: "network", counts: counts)
        }

        var gains: [(BackgroundSurvey, Int)] = []
        let updated = mutate { state -> BackgroundProfile? in
            guard var current = state.profiles[profileId] else { return nil }
            for index in current.surveys.indices {
                let sid = current.surveys[index].sid
                guard let n = counts[sid] else { continue }
                if let old = current.surveys[index].count, n > old {
                    gains.append((current.surveys[index], n - old))
                }
                current.surveys[index].count = n
            }
            current.lastCheckAt = Date().timeIntervalSince1970 * 1000
            current.lastError = nil
            state.profiles[profileId] = current
            return current
        }
        // Przypięte do widżetu ankiety tego profilu dostają nowe liczby ukończonych odpowiedzi.
        HomeWidgetStore.shared.updateCompleted(profileId: profileId, counts: counts)
        if notify, let updated, !gains.isEmpty {
            await post(profile: updated, gains: gains, texts: load().texts)
        }
        return updated
    }

    private func finish(_ profileId: String, error: String, counts: [Int: Int]) -> BackgroundProfile? {
        mutate { state -> BackgroundProfile? in
            guard var current = state.profiles[profileId] else { return nil }
            current.lastCheckAt = Date().timeIntervalSince1970 * 1000
            current.lastError = error
            // Złe hasło: kolejne próby mogłyby zablokować konto (ochrona przed zgadywaniem hasła
            // w LimeSurvey), więc sprawdzanie czeka, aż użytkownik włączy je ponownie w aplikacji.
            if error == "auth" { current.paused = true }
            state.profiles[profileId] = current
            return current
        }
    }

    private func rpc(_ endpoint: String, _ method: String, _ params: [Any]) async throws -> Any? {
        guard let url = URL(string: endpoint) else { throw BackgroundRpcError.server }
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        let body: [String: Any] = ["jsonrpc": "2.0", "method": method, "params": params, "id": Int.random(in: 1...100_000)]
        request.httpBody = try JSONSerialization.data(withJSONObject: body)

        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await session.data(for: request)
        } catch {
            if error is CancellationError { throw error }
            throw BackgroundRpcError.network
        }
        guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
            throw BackgroundRpcError.server
        }
        guard let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else {
            throw BackgroundRpcError.server
        }
        if let error = json["error"], !(error is NSNull) {
            throw BackgroundRpcError.server
        }
        let result = json["result"]
        if method == "get_session_key", let status = (result as? [String: Any])?["status"] as? String {
            // LimeSurvey zwraca {"status": "Invalid user name or password"} przy złym haśle.
            throw status.range(of: "password", options: .caseInsensitive) != nil ? BackgroundRpcError.auth : BackgroundRpcError.server
        }
        return result
    }

    private func intValue(_ value: Any?) -> Int? {
        if let number = value as? NSNumber, !(value is Bool) { return number.intValue }
        if let text = value as? String { return Int(text.trimmingCharacters(in: .whitespaces)) }
        return nil
    }

    // MARK: powiadomienie

    private func post(profile: BackgroundProfile, gains: [(BackgroundSurvey, Int)], texts: BackgroundTexts?) async {
        let texts = texts ?? BackgroundTexts(
            title: "{0}",
            bodyOne: "Nowe odpowiedzi w ankiecie „{0}”: +{1}.",
            bodyMany: "Nowe odpowiedzi: +{0} w {1} ankietach ({2})."
        )
        let content = UNMutableNotificationContent()
        content.title = format(texts.title, [profile.profileName])
        let total = gains.reduce(0) { $0 + $1.1 }
        var extra: [String: Any] = [
            "source": "limecontrol-survey-reminder",
            "kind": "responses",
            "profileId": profile.profileId,
        ]
        if gains.count == 1 {
            content.body = format(texts.bodyOne, [gains[0].0.title, String(gains[0].1)])
            extra["sid"] = gains[0].0.sid
            extra["link"] = gains[0].0.link
        } else {
            let names = gains.map { $0.0.title }.joined(separator: ", ")
            content.body = format(texts.bodyMany, [String(total), String(gains.count), names])
            extra["link"] = profile.link
        }
        content.sound = .default
        // Klucz "cap_extra" odczytuje wtyczka LocalNotifications — dotknięcie otwiera link jak przy przypomnieniach.
        content.userInfo = ["cap_extra": extra]
        let request = UNNotificationRequest(identifier: String(Self.notificationId(profile.profileId)), content: content, trigger: nil)
        try? await UNUserNotificationCenter.current().add(request)
    }

    private func format(_ template: String, _ args: [String]) -> String {
        var text = template
        for (index, arg) in args.enumerated() {
            text = text.replacingOccurrences(of: "{\(index)}", with: arg)
        }
        return text
    }

    /// Stały identyfikator powiadomienia profilu (nowe powiadomienie zastępuje poprzednie).
    static func notificationId(_ profileId: String) -> Int {
        var hash: UInt32 = 5381
        for byte in profileId.utf8 { hash = (hash &* 33) &+ UInt32(byte) }
        return 1_900_000_000 + Int(hash % 100_000_000)
    }
}

@objc(BackgroundCheckPlugin)
public class BackgroundCheckPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BackgroundCheckPlugin"
    public let jsName = "BackgroundCheck"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "enable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "disable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "checkNow", returnType: CAPPluginReturnPromise),
    ]

    private let check = BackgroundCheck.shared

    @objc func enable(_ call: CAPPluginCall) {
        guard let profileId = call.getString("profileId"), !profileId.isEmpty,
              let password = call.getString("password"), !password.isEmpty,
              let rpcEndpoint = call.getString("rpcEndpoint"),
              let username = call.getString("username") else {
            call.reject("Missing profile data")
            return
        }
        guard BackgroundKeychain.save(profileId, password) else {
            call.reject("Keychain write failed")
            return
        }
        let surveys = parseSurveys(call)
        check.mutate { state in
            let previous = state.profiles[profileId]
            state.profiles[profileId] = BackgroundProfile(
                profileId: profileId,
                profileName: call.getString("profileName") ?? profileId,
                rpcEndpoint: rpcEndpoint,
                username: username,
                authPlugin: call.getString("authPlugin") ?? "Authdb",
                link: call.getString("link") ?? "limecontrol://open",
                surveys: merge(surveys, previous?.surveys ?? []),
                lastCheckAt: previous?.lastCheckAt,
                lastError: nil,
                paused: false
            )
            if let texts = parseTexts(call) { state.texts = texts }
        }
        check.schedule()
        call.resolve(statusObject(profileId))
    }

    @objc func disable(_ call: CAPPluginCall) {
        guard let profileId = call.getString("profileId") else {
            call.reject("Missing profileId")
            return
        }
        BackgroundKeychain.delete(profileId)
        check.mutate { state in state.profiles[profileId] = nil }
        check.schedule()
        call.resolve(statusObject(profileId))
    }

    @objc func update(_ call: CAPPluginCall) {
        guard let profileId = call.getString("profileId") else {
            call.reject("Missing profileId")
            return
        }
        let surveys = parseSurveys(call)
        check.mutate { state in
            guard var profile = state.profiles[profileId] else { return }
            if call.getArray("surveys") != nil { profile.surveys = merge(surveys, profile.surveys) }
            if let name = call.getString("profileName") { profile.profileName = name }
            if let link = call.getString("link") { profile.link = link }
            state.profiles[profileId] = profile
            if let texts = parseTexts(call) { state.texts = texts }
        }
        check.schedule()
        call.resolve(statusObject(profileId))
    }

    @objc func status(_ call: CAPPluginCall) {
        call.resolve(statusObject(call.getString("profileId") ?? ""))
    }

    @objc func checkNow(_ call: CAPPluginCall) {
        guard let profileId = call.getString("profileId") else {
            call.reject("Missing profileId")
            return
        }
        let notify = call.getBool("notify") ?? false
        Task {
            _ = await check.check(profileId: profileId, notify: notify)
            call.resolve(statusObject(profileId))
        }
    }

    private func statusObject(_ profileId: String) -> JSObject {
        guard let profile = check.load().profiles[profileId] else { return ["enabled": false] }
        var result: JSObject = [
            "enabled": true,
            "paused": profile.paused,
            "surveys": profile.surveys.count,
        ]
        if let at = profile.lastCheckAt { result["lastCheckAt"] = at }
        if let error = profile.lastError { result["lastError"] = error }
        return result
    }

    private func parseSurveys(_ call: CAPPluginCall) -> [BackgroundSurvey] {
        let items = call.getArray("surveys", JSObject.self) ?? []
        return items.compactMap { item in
            guard let sid = (item["sid"] as? NSNumber)?.intValue ?? Int(item["sid"] as? String ?? "") else { return nil }
            return BackgroundSurvey(
                sid: sid,
                title: item["title"] as? String ?? "#\(sid)",
                link: item["link"] as? String ?? "limecontrol://open",
                count: nil
            )
        }
    }

    private func parseTexts(_ call: CAPPluginCall) -> BackgroundTexts? {
        guard let texts = call.getObject("texts"),
              let title = texts["title"] as? String,
              let bodyOne = texts["bodyOne"] as? String,
              let bodyMany = texts["bodyMany"] as? String else { return nil }
        return BackgroundTexts(title: title, bodyOne: bodyOne, bodyMany: bodyMany)
    }

    /// Nowa lista ankiet z zachowaniem ostatnich liczb odpowiedzi (bez tego każda lista dawałaby „nowe” odpowiedzi).
    private func merge(_ fresh: [BackgroundSurvey], _ old: [BackgroundSurvey]) -> [BackgroundSurvey] {
        let counts = Dictionary(old.map { ($0.sid, $0.count) }, uniquingKeysWith: { first, _ in first })
        return fresh.map { survey in
            var copy = survey
            copy.count = counts[survey.sid] ?? nil
            return copy
        }
    }
}

#if DEBUG
/// Tylko build Debug: symulator nie uruchamia BGTaskScheduler, więc sprawdzenie w tle wywołuje się z lldb:
/// `expr -l objc -- (void)[LCBackgroundCheckDebug runNow]` (mobile/README.md, „Sprawdzanie w tle”).
@objc(LCBackgroundCheckDebug)
final class BackgroundCheckDebug: NSObject {
    @objc static func runNow() {
        Task { await BackgroundCheck.shared.checkAll(notify: true) }
    }
}
#endif
