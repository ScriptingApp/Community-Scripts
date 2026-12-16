import {
  NavigationStack,
  Script,
  Tab,
  TabView,
  createContext,
  useContext,
  useObservable,
} from "scripting"
import { player } from "../class/player"
import { PlayerStateProvider } from "../class/player_state"
import { ACCENT } from "../class/theme"
import { MiniPlayer } from "./components/mini_player"
import { DiscoverView } from "./discover"
import { LibraryView } from "./library"
import { PlayerView } from "./player"
import { SearchView } from "./search"
import { SettingView } from "./settings"

const MiniPlayerContext = createContext<Observable<boolean>>()

function MiniPlayerProvider({ children }: { children: JSX.Element }) {
  const isPresented = useObservable<boolean>(false)
  return <MiniPlayerContext.Provider value={isPresented}>{children}</MiniPlayerContext.Provider>
}

function MiniPlayerAccessory() {
  const isPresented = useContext(MiniPlayerContext)
  return <MiniPlayer onTap={() => isPresented.setValue(true)} />
}

export function HomePage() {
  return (
    <PlayerStateProvider>
      <MiniPlayerProvider>
        <MainView />
      </MiniPlayerProvider>
    </PlayerStateProvider>
  )
}

function MainView() {
  const isPresented = useContext(MiniPlayerContext)
  const selection = useObservable<number>(0)
  const dismiss = () => {
    const state = player.getState()
    if ((state === "playing" || state === "loading") && Script.supportsMinimization()) {
      Script.minimize()
      return
    }
    // Paused/idle/error means no active playback. Exit the script runtime so it
    // does not remain resident after the user taps the top-left X.
    Script.exit()
  }

  return (
    <TabView
      selection={selection}
      tint={ACCENT}
      tabViewStyle="sidebarAdaptable"
      tabBarMinimizeBehavior="onScrollDown"
      tabViewBottomAccessory={<MiniPlayerAccessory />}
      onAppear={() => {
        // Re-align queue/current track if Home tab wrote a newer session, and
        // drop local audio if that surface still holds the playback lease.
        try {
          player.hydrateFromStorage()
          player.syncPlaybackLease()
        } catch {
          // best-effort
        }
      }}
      sheet={{
        isPresented: isPresented,
        content: <PlayerView />,
      }}
    >
      <Tab title="浏览" systemImage="square.grid.2x2" value={0}>
        <NavigationStack>
          <DiscoverView onExit={dismiss} />
        </NavigationStack>
      </Tab>

      <Tab title="资料库" systemImage="music.note.square.stack" value={1}>
        <NavigationStack>
          <LibraryView navigationTitle="资料库" onExit={dismiss} />
        </NavigationStack>
      </Tab>

      <Tab title="搜索" systemImage="magnifyingglass" role="search" value={2}>
        <NavigationStack>
          <SearchView onExit={dismiss} />
        </NavigationStack>
      </Tab>

      <Tab title="设置" systemImage="gear" value={3}>
        <SettingView onExit={dismiss} />
      </Tab>
    </TabView>
  )
}
