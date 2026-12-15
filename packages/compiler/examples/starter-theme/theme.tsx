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

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    height: '100%',
    flexDirection: 'column',
    paddingTop: 20,
    paddingBottom: 18,
    paddingHorizontal: 28,
    gap: 14,
    backgroundColor: '#0A0F1C',
  },
  bgArt: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    opacity: 0.35,
    zIndex: -10,
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  tab: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(20, 30, 48, 0.82)',
  },
  tabFocus: {
    backgroundColor: 'rgba(24, 68, 108, 0.95)',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.06 }],
  },
  tabSelected: {
    backgroundColor: 'rgba(24, 68, 108, 0.55)',
    borderWidth: 1,
    borderColor: '#38D6FF',
  },
  tabText: {
    color: '#A5B9D2',
    fontFamily: 0,
  },
  tabTextFocus: {
    color: '#F5F8FF',
    fontFamily: 0,
  },
  gamesRow: {
    width: '100%',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  card: {
    width: 112,
    height: 158,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: 'rgba(12, 18, 30, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(70, 95, 130, 0.65)',
  },
  cardFocus: {
    backgroundColor: 'rgba(20, 35, 58, 0.92)',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.18 }],
    transitionMs: 180,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  footer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
  },
  selectedTitle: {
    color: '#F5F8FF',
    textAlign: 'center',
    fontFamily: 0,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: 'rgba(20, 30, 48, 0.85)',
  },
  actionBtnFocus: {
    backgroundColor: '#18446C',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.06 }],
  },
  btnIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
  },
});

function ActionButton(props: { icon: BuiltinTexture; label: string; action: 'RUN_GAME' | 'OPEN_INFO' | 'OPEN_OPTIONS' }) {
  return (
    <Pressable style={styles.actionBtn} focusStyle={styles.actionBtnFocus} action={props.action}>
      <Image source="THEME" builtin={props.icon} style={styles.btnIcon} />
      <Text style={styles.tabText} focusStyle={styles.tabTextFocus}>
        {props.label}
      </Text>
    </Pressable>
  );
}

function MainScreen() {
  return (
    <View style={styles.screen}>
      <Image source="BG" style={styles.bgArt} />

      <FlatList
        id="deviceTabs"
        horizontal
        dataSource="DEVICES"
        hideDisabled
        autoSelect
        style={styles.header}
      >
        <Pressable
          style={styles.tab}
          focusStyle={styles.tabFocus}
          selectedStyle={styles.tabSelected}
          action="SELECT_DEVICE"
        >
          <Text source="DEVICE_NAME" style={styles.tabText} focusStyle={styles.tabTextFocus} />
        </Pressable>
      </FlatList>

      <FlatList
        id="gamesList"
        horizontal
        initialFocus
        dataSource="CURRENT_MENU"
        windowSize={7}
        style={styles.gamesRow}
      >
        <Pressable style={styles.card} focusStyle={styles.cardFocus} action="RUN_GAME">
          <Image source="COVER" builtin="cover" resizeMode="cover" style={styles.cover} />
        </Pressable>
      </FlatList>

      <Text source="SELECTED_TITLE" style={styles.selectedTitle} />

      <View style={styles.footer} focusRestore>
        <ActionButton icon="cross" label="Play" action="RUN_GAME" />
        <ActionButton icon="square" label="Info" action="OPEN_INFO" />
        <ActionButton icon="triangle" label="Options" action="OPEN_OPTIONS" />
      </View>
    </View>
  );
}

export default defineTheme({
  config: {
    name: 'Starter OPL-UI Theme',
    navMode: 'horizontal',
    gridColumns: 4,
    animDurationMs: 200,
    dialog: {
      textColor: '#EBF2FF',
      uiTextColor: '#96B9E1',
      selectedTextColor: '#38D6FF',
      borderColor: '#4682BE',
      bgOverlay: 'rgba(8, 14, 26, 0.78)',
    },
  },
  screens: {
    main: MainScreen,
  },
});
