import SwiftUI

/// Bottom tab navigation matching Android's MainScaffold.kt.
/// Four tabs: Main (Home), Study, Play (Games), Collect (Collection).
struct MainTabView: View {
    @EnvironmentObject var container: AppContainer
    let navigateTo: (NavRoute) -> Void

    @State private var selectedTab: BottomTab = .main

    init(navigateTo: @escaping (NavRoute) -> Void) {
        self.navigateTo = navigateTo
        // Bottom tabs (docs/DESIGN.md "Bottom tabs"): card background, line on top, selected = accent.
        let tabBarAppearance = UITabBarAppearance()
        tabBarAppearance.configureWithOpaqueBackground()
        tabBarAppearance.backgroundColor = UIColor(KanjiJourneyTheme.card)
        tabBarAppearance.shadowColor = UIColor(KanjiJourneyTheme.line)
        let muted = UIColor(KanjiJourneyTheme.muted)
        let accent = UIColor(KanjiJourneyTheme.accent)
        for layout in [tabBarAppearance.stackedLayoutAppearance, tabBarAppearance.inlineLayoutAppearance,
                       tabBarAppearance.compactInlineLayoutAppearance] {
            layout.normal.iconColor = muted
            layout.normal.titleTextAttributes = [.foregroundColor: muted]
            layout.selected.iconColor = accent
            layout.selected.titleTextAttributes = [.foregroundColor: accent]
        }
        UITabBar.appearance().standardAppearance = tabBarAppearance
        UITabBar.appearance().scrollEdgeAppearance = tabBarAppearance
    }

    var body: some View {
        TabView(selection: $selectedTab) {
            // Tab 1: Main (Home)
            HomeView(navigateTo: navigateTo)
                .tabItem {
                    Image(systemName: "house.fill")
                    Text("Main")
                }
                .tag(BottomTab.main)

            // Tab 2: Study
            StudyTabView(navigateTo: navigateTo)
                .tabItem {
                    Image(systemName: "pencil.line")
                    Text("Study")
                }
                .tag(BottomTab.study)

            // Tab 3: Play (Games)
            GamesTabView(navigateTo: navigateTo)
                .tabItem {
                    Image(systemName: "play.fill")
                    Text("Play")
                }
                .tag(BottomTab.play)

            // Tab 4: Collect
            CollectionHubView(navigateTo: navigateTo)
                .tabItem {
                    Image(systemName: "star.fill")
                    Text("Collect")
                }
                .tag(BottomTab.collect)
        }
        .accentColor(GlassBrand.current)
        // Top bar on the TabView, not on each tab: a .toolbar inside a tab does not reach the
        // navigation bar on iPad (seen on the Home gear/J buttons, jworks-mac:90 2026-10-15).
        .mainTabToolbar()
    }
}

/// Bottom tab enum matching Android's BottomNavItem.
enum BottomTab: String, CaseIterable {
    case main
    case study
    case play
    case collect
}
