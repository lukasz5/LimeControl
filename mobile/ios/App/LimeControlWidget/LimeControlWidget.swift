import SwiftUI
import WidgetKit

/*
 * Widżet LimeControl na ekranie głównym: do 4 przypiętych ankiet z liczbą odpowiedzi.
 *
 * Czyta wyłącznie dane zapisane przez aplikację w UserDefaults grupy `group.eu.limecontrol.app`
 * (format: App/HomeWidget.swift — zmieniaj oba pliki razem). Nie łączy się z siecią i nie zna haseł.
 * Teksty pochodzą z aplikacji (język wybrany w aplikacji); przed pierwszym uruchomieniem aplikacji
 * widżet używa tekstów z Localizable.strings rozszerzenia (język systemu).
 */

private let appGroup = "group.eu.limecontrol.app"
private let storeKey = "limecontrol.widget"
private let brand = Color(red: 0x15 / 255, green: 0x80 / 255, blue: 0x3D / 255)

struct Survey: Codable, Identifiable {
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

    var id: String { "\(profileId):\(sid)" }
    var url: URL? { URL(string: link) }
}

struct Texts: Codable {
    var title: String
    var empty: String
    var completed: String
    var incomplete: String
    var until: String
    var ended: String
    var inactive: String
    var updated: String

    static var fallback: Texts {
        Texts(
            title: NSLocalizedString("widget.title", comment: ""),
            empty: NSLocalizedString("widget.empty", comment: ""),
            completed: NSLocalizedString("widget.completed", comment: ""),
            incomplete: NSLocalizedString("widget.incomplete", comment: ""),
            until: NSLocalizedString("widget.until", comment: ""),
            ended: NSLocalizedString("widget.ended", comment: ""),
            inactive: NSLocalizedString("widget.inactive", comment: ""),
            updated: NSLocalizedString("widget.updated", comment: "")
        )
    }
}

struct Stored: Codable {
    var items: [Survey]
    var texts: Texts?
}

struct SurveysEntry: TimelineEntry {
    let date: Date
    let items: [Survey]
    let texts: Texts
}

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> SurveysEntry {
        SurveysEntry(date: Date(), items: [Self.sample], texts: .fallback)
    }

    func getSnapshot(in context: Context, completion: @escaping (SurveysEntry) -> Void) {
        let entry = load()
        // Galeria widżetów: przykład zamiast pustego widżetu, gdy nic nie jest przypięte.
        completion(context.isPreview && entry.items.isEmpty ? placeholder(in: context) : entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<SurveysEntry>) -> Void) {
        let entry = load()
        // Nowy wpis, gdy minie termin którejś ankiety („do …” → „zakończona”); liczby odświeża aplikacja.
        let now = Date()
        let nextExpiry = entry.items
            .compactMap { $0.expires.map { Date(timeIntervalSince1970: $0 / 1000) } }
            .filter { $0 > now }
            .min()
        completion(Timeline(entries: [entry], policy: nextExpiry.map { .after($0) } ?? .never))
    }

    private func load() -> SurveysEntry {
        let defaults = UserDefaults(suiteName: appGroup)
        guard let data = defaults?.data(forKey: storeKey),
              let stored = try? JSONDecoder().decode(Stored.self, from: data) else {
            return SurveysEntry(date: Date(), items: [], texts: .fallback)
        }
        return SurveysEntry(date: Date(), items: Array(stored.items.prefix(4)), texts: stored.texts ?? .fallback)
    }

    static let sample = Survey(
        profileId: "sample", profileName: "LimeControl", sid: 123456, title: "NPS Q4",
        link: "limecontrol://open", active: true, expires: nil, expiresLabel: nil,
        completed: 128, incomplete: 14, updatedAt: Date().timeIntervalSince1970 * 1000
    )
}

private func fill(_ template: String, _ value: String) -> String {
    template.replacingOccurrences(of: "{0}", with: value)
}

private func status(_ survey: Survey, _ texts: Texts, now: Date) -> String? {
    if !survey.active { return texts.inactive }
    if let expires = survey.expires, Date(timeIntervalSince1970: expires / 1000) <= now { return texts.ended }
    if let label = survey.expiresLabel { return fill(texts.until, label) }
    return nil
}

private func updatedLine(_ items: [Survey], _ texts: Texts) -> String? {
    guard let newest = items.compactMap(\.updatedAt).max() else { return nil }
    let date = Date(timeIntervalSince1970: newest / 1000)
    let formatter = DateFormatter()
    if Calendar.current.isDateInToday(date) {
        formatter.timeStyle = .short
    } else {
        formatter.setLocalizedDateFormatFromTemplate("dMMM HH:mm")
    }
    return fill(texts.updated, formatter.string(from: date))
}

private func count(_ value: Int?) -> String {
    value.map { $0.formatted() } ?? "—"
}

struct EmptyView: View {
    let texts: Texts
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Label(texts.title, systemImage: "chart.bar.fill")
                .font(.caption.weight(.semibold))
                .foregroundStyle(brand)
            Text(texts.empty)
                .font(.caption)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

struct SmallView: View {
    let entry: SurveysEntry
    var body: some View {
        if let survey = entry.items.first {
            VStack(alignment: .leading, spacing: 2) {
                Text(survey.title)
                    .font(.caption.weight(.semibold))
                    .lineLimit(2)
                Spacer(minLength: 0)
                Text(count(survey.completed))
                    .font(.system(size: 34, weight: .bold, design: .rounded))
                    .foregroundStyle(brand)
                    .minimumScaleFactor(0.5)
                    .lineLimit(1)
                Text(entry.texts.completed)
                    .font(.caption2)
                    .foregroundStyle(.secondary)
                if let line = status(survey, entry.texts, now: entry.date) ?? updatedLine([survey], entry.texts) {
                    Text(line)
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .widgetURL(survey.url)
        } else {
            EmptyView(texts: entry.texts)
        }
    }
}

struct Row: View {
    let survey: Survey
    let texts: Texts
    let now: Date
    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 8) {
            VStack(alignment: .leading, spacing: 1) {
                Text(survey.title)
                    .font(.caption.weight(.semibold))
                    .lineLimit(1)
                if let line = status(survey, texts, now: now) {
                    Text(line)
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                }
            }
            Spacer(minLength: 4)
            VStack(alignment: .trailing, spacing: 1) {
                Text(count(survey.completed))
                    .font(.system(.body, design: .rounded).weight(.bold))
                    .foregroundStyle(brand)
                if let incomplete = survey.incomplete {
                    Text("+\(incomplete.formatted()) \(texts.incomplete)")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                }
            }
        }
    }
}

struct MediumView: View {
    let entry: SurveysEntry
    var body: some View {
        if entry.items.isEmpty {
            EmptyView(texts: entry.texts)
        } else {
            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Label(entry.texts.title, systemImage: "chart.bar.fill")
                        .font(.caption2.weight(.semibold))
                        .foregroundStyle(brand)
                    Spacer()
                    if let line = updatedLine(entry.items, entry.texts) {
                        Text(line)
                            .font(.caption2)
                            .foregroundStyle(.secondary)
                            .lineLimit(1)
                    }
                }
                ForEach(entry.items) { survey in
                    if let url = survey.url {
                        Link(destination: url) { Row(survey: survey, texts: entry.texts, now: entry.date) }
                    } else {
                        Row(survey: survey, texts: entry.texts, now: entry.date)
                    }
                }
                Spacer(minLength: 0)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        }
    }
}

struct LimeControlWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: SurveysEntry

    var body: some View {
        let content = Group {
            if family == .systemSmall {
                SmallView(entry: entry)
            } else {
                MediumView(entry: entry)
            }
        }
        if #available(iOSApplicationExtension 17.0, *) {
            content.containerBackground(.fill.tertiary, for: .widget)
        } else {
            content.padding()
        }
    }
}

@main
struct LimeControlWidget: Widget {
    // Ta sama nazwa w App/HomeWidget.swift (reloadTimelines).
    let kind = "LimeControlSurveys"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            LimeControlWidgetView(entry: entry)
        }
        .configurationDisplayName(NSLocalizedString("widget.name", comment: ""))
        .description(NSLocalizedString("widget.description", comment: ""))
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
