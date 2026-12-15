import {
  type BuiltinTexture,
  defineTheme,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'oplui';

const C_LINE = 'rgba(72, 118, 178, 0.55)';
const C_TAB_BORDER_DIM = 'rgba(92, 138, 198, 0.35)';
const C_TAB_BORDER_SEL = 'rgba(130, 185, 255, 0.72)';
const C_DOT_ACTIVE = '#5CB2FF';
const C_TEXT = '#C8D8F0';
const C_TEXT_BRIGHT = '#F2F7FF';
const C_TEXT_MUTED = '#8CA4C4';
const C_BAR_BG = 'rgba(0, 0, 0, 0.92)';

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    height: '100%',
    flexDirection: 'column',
  },
  topBar: {
    width: '100%',
    height: 46,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: C_BAR_BG,
    borderBottomWidth: 1,
    borderColor: C_LINE,
  },
  topTitle: {
    color: C_TEXT_BRIGHT,
    textAlign: 'center',
    lineHeight: 22,
  },
  body: {
    width: '100%',
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 30,
    gap: 20,
  },
  // Left column: vertical active device tabs (autoSelect, focus stays on tabs)
  tabsCol: {
    width: 210,
    height: 260,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'stretch',
    gap: 6,
  },
  tabItem: {
    width: '100%',
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
    backgroundColor: 'rgba(10, 24, 58, 0.20)',
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderColor: C_TAB_BORDER_DIM,
    transitionMs: 160,
  },
  tabItemSelected: {
    backgroundColor: 'rgba(20, 48, 108, 0.38)',
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    borderColor: C_TAB_BORDER_SEL,
  },
  tabItemFocus: {
    backgroundColor: 'rgba(34, 78, 160, 0.56)',
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    borderColor: '#88C8FF',
    transform: [{ scale: 1.03 }],
  },
  dotHidden: {
    width: 6,
    height: 6,
    backgroundColor: C_DOT_ACTIVE,
    opacity: 0,
  },
  dotVisible: {
    opacity: 1,
  },
  tabText: {
    color: C_TEXT_MUTED,
    lineHeight: 18,
  },
  tabTextActive: {
    color: C_TEXT_BRIGHT,
  },
  // Right column: vertical anchored FlatList (Up/Down browse games, Left/Right switch FlatLists)
  // Covers sit flush against each other (gap: 0), focused cover is a bright rounded square with border on the cover itself
  gamesCol: {
    flex: 1,
    height: 330,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'flex-end',
    gap: 6,
    paddingRight: 10,
  },
  gamesList: {
    width: 220,
    height: 300,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 0,
  },
  gameCard: {
    width: 136,
    height: 44,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.42,
    transitionMs: 200,
  },
  gameCardSelected: {
    width: 176,
    height: 176,
    opacity: 0.88,
  },
  gameCardFocus: {
    width: 184,
    height: 184,
    opacity: 1,
    transitionMs: 220,
  },
  gameCover: {
    width: 136,
    height: 44,
    resizeMode: 'cover',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    transitionMs: 200,
  },
  gameCoverSelected: {
    width: 176,
    height: 176,
    resizeMode: 'stretch',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(175, 212, 255, 0.72)',
  },
  gameCoverFocus: {
    width: 184,
    height: 184,
    resizeMode: 'stretch',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#D8EEFF',
    transitionMs: 220,
  },
  countRow: {
    width: 220,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingRight: 18,
  },
  countText: {
    color: C_TEXT,
    lineHeight: 18,
  },
  // Non-focusable shortcut legend bar at bottom (no L3)
  bottomBar: {
    width: '100%',
    height: 44,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    backgroundColor: C_BAR_BG,
    borderTopWidth: 1,
    borderColor: C_LINE,
  },
  hintItem: {
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  hintIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
  },
  hintIconWide: {
    width: 24,
    height: 14,
    resizeMode: 'contain',
  },
  hintText: {
    color: C_TEXT,
    lineHeight: 18,
  },
  // Info Screen
  infoBody: {
    width: '100%',
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 20,
  },
  infoCover: {
    width: 160,
    height: 160,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#D8EEFF',
    resizeMode: 'stretch',
  },
  infoMeta: {
    flex: 1,
    flexDirection: 'column',
    gap: 6,
  },
  infoLine: {
    color: C_TEXT,
    lineHeight: 18,
  },
});

function FooterLegend(props: { label: string; icon: BuiltinTexture; wide?: boolean }) {
  return (
    <View style={styles.hintItem}>
      <Image source="THEME" builtin={props.icon} style={props.wide ? styles.hintIconWide : styles.hintIcon} />
      <Text style={styles.hintText}>{props.label}</Text>
    </View>
  );
}

function MainScreen() {
  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <Text source="SELECTED_TITLE" style={styles.topTitle} />
      </View>

      <View style={styles.body}>
        <FlatList
          id="deviceTabs"
          dataSource="DEVICES"
          autoSelect
          hideDisabled
          hideUnrecognized
          style={styles.tabsCol}
          nextFocusRight="gamesList"
        >
          <Pressable
            style={styles.tabItem}
            selectedStyle={styles.tabItemSelected}
            focusStyle={styles.tabItemFocus}
            action="SELECT_DEVICE"
          >
            <View style={styles.dotHidden} selectedStyle={styles.dotVisible} focusStyle={styles.dotVisible} />
            <Text
              source="DEVICE_NAME"
              style={styles.tabText}
              selectedStyle={styles.tabTextActive}
              focusStyle={styles.tabTextActive}
            />
          </Pressable>
        </FlatList>

        <View style={styles.gamesCol}>
          <FlatList
            id="gamesList"
            scrollMode="anchored"
            initialFocus
            windowSize={7}
            dataSource="CURRENT_MENU"
            style={styles.gamesList}
            nextFocusLeft="deviceTabs"
          >
            <Pressable
              style={styles.gameCard}
              selectedStyle={styles.gameCardSelected}
              focusStyle={styles.gameCardFocus}
              action="RUN_GAME"
            >
              <Image
                source="COVER"
                builtin="cover"
                style={styles.gameCover}
                selectedStyle={styles.gameCoverSelected}
                focusStyle={styles.gameCoverFocus}
              />
            </Pressable>
          </FlatList>

          <View style={styles.countRow}>
            <Text source="DEVICE_COUNT" style={styles.countText} />
          </View>
        </View>
      </View>

      <View style={styles.bottomBar}>
        <FooterLegend label="Menu" icon="start" wide />
        <FooterLegend label="Run" icon="cross" />
        <FooterLegend label="Info" icon="square" />
        <FooterLegend label="Options" icon="triangle" />
        <FooterLegend label="Refresh" icon="select" wide />
      </View>
    </View>
  );
}

function InfoScreen() {
  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <Text source="SELECTED_TITLE" style={styles.topTitle} />
      </View>

      <View style={styles.infoBody}>
        <Image source="COVER" builtin="cover" style={styles.infoCover} />
        <View style={styles.infoMeta}>
          <Text source="SELECTED_ID" style={styles.infoLine} />
          <Text source="GAME_ATTR" attrKey="Genre" style={styles.infoLine} />
          <Text source="GAME_ATTR" attrKey="Developer" style={styles.infoLine} />
          <Text source="GAME_ATTR" attrKey="Release" style={styles.infoLine} />
          <Text source="GAME_ATTR" attrKey="Description" numberOfLines={0} style={styles.infoLine} />
        </View>
      </View>

      <View style={styles.bottomBar}>
        <FooterLegend label="Run" icon="cross" />
        <FooterLegend label="Back" icon="circle" />
      </View>
    </View>
  );
}

export default defineTheme({
  config: {
    name: 'OPL-UI RiptStyle v5',
    navMode: 'vertical',
    animDurationMs: 220,
    shortcuts: {
      START: 'OPEN_MENU',
      SQUARE: 'OPEN_INFO',
      TRIANGLE: 'OPEN_OPTIONS',
      SELECT: 'REFRESH',
      L1: 'DEVICE_PREV',
      R1: 'DEVICE_NEXT',
    },
    screenShortcuts: {
      info: {
        CIRCLE: 'BACK',
        SELECT: 'NONE',
      },
    },
  },
  screens: {
    main: MainScreen,
    info: InfoScreen,
  },
});
