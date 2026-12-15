import {
  type BuiltinTexture,
  defineTheme,
  FlatList,
  Image,
  type NodeAction,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'oplui';

const C_WHITE = '#FFFFFF';
const C_WHITE_SOFT = '#E8EEF8';
const C_MUTED = 'rgba(176, 184, 198, 0.82)';
const C_SCRIM = 'rgba(8, 10, 16, 0.61)';
const C_GLASS = 'rgba(16, 20, 30, 0.73)';
const C_PILL_FOCUS = 'rgba(255, 255, 255, 0.19)';
const C_BORDER_SUB = 'rgba(255, 255, 255, 0.24)';
const C_BORDER_CARD = 'rgba(255, 255, 255, 0.33)';
const C_BLUE_ACCENT = '#60B2FF';

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    height: '100%',
    flexDirection: 'column',
    paddingTop: 16,
    paddingHorizontal: 28,
    paddingBottom: 14,
    gap: 8,
  },
  bgImg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    zIndex: -2,
  },
  bgScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: C_SCRIM,
    zIndex: -1,
  },
  topbar: {
    width: '100%',
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  spacer: {
    flex: 1,
    height: 1,
  },
  devList: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tab: {
    height: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 2,
    transitionMs: 140,
  },
  tabSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderBottomWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.86)',
  },
  tabFocus: {
    transform: [{ scale: 1.06 }],
    transitionMs: 180,
    backgroundColor: C_PILL_FOCUS,
    borderWidth: 1,
    borderColor: C_WHITE,
  },
  tabTxt: {
    color: C_MUTED,
    lineHeight: 18,
  },
  tabTxtHighlight: {
    color: C_WHITE,
  },
  gearBtn: {
    width: 32,
    height: 32,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
    transitionMs: 140,
  },
  gearBtnFocus: {
    transform: [{ scale: 1.1 }],
    transitionMs: 180,
    backgroundColor: C_PILL_FOCUS,
    borderWidth: 2,
    borderColor: C_WHITE,
  },
  gearIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  clock: {
    color: C_WHITE_SOFT,
    lineHeight: 18,
    paddingRight: 2,
    paddingLeft: 6,
  },
  carouselWrap: {
    width: '100%',
    height: 144,
    flexDirection: 'column',
  },
  carousel: {
    width: '100%',
    height: 144,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    gap: 10,
    padding: 4,
  },
  card: {
    width: 58,
    height: 82,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 1,
    borderRadius: 3,
    transitionMs: 180,
    backgroundColor: 'rgba(18, 22, 32, 0.63)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  cardFocus: {
    width: 64,
    height: 90,
    padding: 2,
    borderRadius: 4,
    transform: [{ scale: 1.45 }],
    transitionMs: 240,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 2,
    borderColor: C_WHITE,
  },
  coverImg: {
    width: 56,
    height: 80,
    resizeMode: 'stretch',
    borderRadius: 2,
    transitionMs: 180,
  },
  coverImgFocus: {
    width: 60,
    height: 86,
    transform: [{ scale: 1.45 }],
    borderRadius: 3,
    transitionMs: 240,
  },
  selTitleBox: {
    position: 'absolute',
    left: 108,
    top: 114,
    zIndex: 5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  selTitle: {
    color: C_WHITE,
    lineHeight: 20,
  },
  heroRow: {
    width: '100%',
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 20,
    paddingTop: 2,
    paddingBottom: 4,
  },
  heroLeft: {
    flex: 1,
    height: '100%',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    gap: 8,
    paddingRight: 8,
    paddingBottom: 6,
    paddingLeft: 4,
  },
  gameLogo: {
    width: 220,
    height: 84,
    resizeMode: 'contain',
  },
  descTxt: {
    color: C_WHITE_SOFT,
    lineHeight: 18,
  },
  scrCardImg: {
    width: 210,
    height: 140,
    resizeMode: 'contain',
    borderWidth: 1,
    borderColor: C_BORDER_CARD,
  },
  bottomBar: {
    width: '100%',
    height: 36,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  actionBtn: {
    height: 32,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 12,
    gap: 6,
    borderRadius: 4,
    transitionMs: 0,
    backgroundColor: C_GLASS,
    borderWidth: 1,
    borderColor: C_BORDER_SUB,
  },
  actionBtnFocus: {
    transform: [{ scale: 1.0 }],
    transitionMs: 0,
    backgroundColor: C_PILL_FOCUS,
    borderWidth: 2,
    borderColor: C_WHITE,
  },
  btnIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
  },
  btnIconWide: {
    width: 26,
    height: 15,
    resizeMode: 'contain',
  },
  txtHidden: {
    color: C_WHITE,
    lineHeight: 18,
    display: 'none',
    transitionMs: 140,
  },
  txtRevealFocus: {
    color: C_WHITE,
    lineHeight: 18,
    display: 'flex',
    transitionMs: 200,
  },
  txtNormal: {
    color: C_WHITE_SOFT,
    lineHeight: 18,
  },
  txtFocusStatic: {
    color: C_WHITE,
    lineHeight: 18,
    transitionMs: 0,
  },
  txtMuted: {
    color: C_MUTED,
    lineHeight: 16,
  },
  txtAccent: {
    color: C_BLUE_ACCENT,
    lineHeight: 18,
  },
  infoTop: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 18,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 4,
    backgroundColor: C_GLASS,
    borderWidth: 1,
    borderColor: C_BORDER_SUB,
  },
  infoLeft: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
  },
  infoCoverFrame: {
    width: 124,
    height: 174,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 1,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C_BORDER_CARD,
  },
  infoCover: {
    width: 122,
    height: 172,
    resizeMode: 'stretch',
    borderRadius: 2,
  },
  infoMeta: {
    flex: 1,
    flexDirection: 'column',
    gap: 4,
  },
  infoRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoScreens: {
    width: '100%',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 22,
  },
  hintPill: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 12,
    gap: 6,
    borderRadius: 4,
    backgroundColor: C_GLASS,
    borderWidth: 1,
    borderColor: C_BORDER_SUB,
  },
});

function FooterLegend(props: { label: string; icon: BuiltinTexture; wide?: boolean }) {
  return (
    <View style={styles.hintPill}>
      <Image source="THEME" builtin={props.icon} style={props.wide ? styles.btnIconWide : styles.btnIcon} />
      <Text style={styles.txtNormal}>{props.label}</Text>
    </View>
  );
}

function MetaRow(props: { label: string; attrKey: string; suffix?: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.txtMuted}>{props.label}</Text>
      <Text source="GAME_ATTR" attrKey={props.attrKey} style={styles.txtNormal} />
      {props.suffix ? <Text style={styles.txtMuted}>{props.suffix}</Text> : null}
    </View>
  );
}

function MainScreen() {
  return (
    <View style={styles.screen}>
      <Image source="BG" style={styles.bgImg} />
      <View style={styles.bgScrim} />

      <View style={styles.topbar}>
        <FlatList
          id="deviceTabs"
          horizontal
          dataSource="DEVICES"
          autoSelect
          hideDisabled
          hideUnrecognized
          style={styles.devList}
        >
          <Pressable
            style={styles.tab}
            selectedStyle={styles.tabSelected}
            focusStyle={styles.tabFocus}
            action="SELECT_DEVICE"
          >
            <Text
              source="DEVICE_NAME"
              style={styles.tabTxt}
              selectedStyle={styles.tabTxtHighlight}
              focusStyle={styles.tabTxtHighlight}
            />
          </Pressable>
        </FlatList>

        <View style={styles.spacer} />

        <Pressable
          style={styles.gearBtn}
          focusStyle={styles.gearBtnFocus}
          action="OPEN_MENU"
          nextFocusDown="gamesCarousel"
        >
          <Image source="THEME" image="gear.png" style={styles.gearIcon} />
        </Pressable>

        <Text source="CLOCK" style={styles.clock} />
      </View>

      <View style={styles.carouselWrap}>
        <FlatList
          id="gamesCarousel"
          horizontal
          initialFocus
          windowSize={9}
          dataSource="CURRENT_MENU"
          style={styles.carousel}
          nextFocusUp="deviceTabs"
        >
          <Pressable style={styles.card} focusStyle={styles.cardFocus} action="RUN_GAME">
            <Image source="COVER" style={styles.coverImg} focusStyle={styles.coverImgFocus} />
          </Pressable>
        </FlatList>

        <View style={styles.selTitleBox}>
          <Text source="SELECTED_TITLE" style={styles.selTitle} />
        </View>
      </View>

      <View style={styles.heroRow}>
        <View style={styles.heroLeft}>
          <Image source="LOGO" style={styles.gameLogo} />
          <Text source="GAME_ATTR" attrKey="Description" numberOfLines={0} style={styles.descTxt} />
        </View>
        <Image source="SCR" style={styles.scrCardImg} />
      </View>

      <View style={styles.bottomBar}>
        <FooterLegend label="Play" icon="cross" />
        <FooterLegend label="Details" icon="square" />
        <FooterLegend label="Options" icon="triangle" />
        <FooterLegend label="Refresh" icon="select" wide />
      </View>
    </View>
  );
}

function InfoScreen() {
  return (
    <View style={styles.screen}>
      <Image source="BG" style={styles.bgImg} />
      <View style={styles.bgScrim} />

      <View style={styles.infoTop}>
        <View style={styles.infoLeft}>
          <View style={styles.infoCoverFrame}>
            <Image source="COVER" style={styles.infoCover} />
          </View>
          <Text source="SELECTED_ID" style={styles.txtMuted} />
        </View>

        <View style={styles.infoMeta}>
          <Text source="SELECTED_TITLE" style={styles.txtAccent} />
          <MetaRow label="Genre:" attrKey="Genre" />
          <MetaRow label="Release:" attrKey="Release" />
          <MetaRow label="Developer:" attrKey="Developer" />
          <MetaRow label="Size:" attrKey="#Size" suffix="MiB" />
          <Text style={styles.txtMuted}>Description:</Text>
          <Text source="GAME_ATTR" attrKey="Description" numberOfLines={0} style={styles.descTxt} />
        </View>
      </View>

      <View style={styles.infoScreens}>
        <Image source="SCR" style={styles.scrCardImg} />
        <Image source="SCR2" style={styles.scrCardImg} />
      </View>

      <View style={styles.bottomBar}>
        <View style={styles.hintPill}>
          <Image source="THEME" builtin="cross" style={styles.btnIcon} />
          <Text style={styles.txtNormal}>Run</Text>
        </View>
        <View style={styles.hintPill}>
          <Image source="THEME" builtin="circle" style={styles.btnIcon} />
          <Text style={styles.txtNormal}>Back</Text>
        </View>
      </View>
    </View>
  );
}

export default defineTheme({
  config: {
    name: 'OPL-UI PS5 v5',
    navMode: 'horizontal',
    gridColumns: 4,
    animDurationMs: 240,
    dialog: {
      textColor: '#F5F8FF',
      uiTextColor: '#AFBACB',
      selectedTextColor: '#52A8FF',
      borderColor: 'rgba(110, 145, 195, 0.86)',
      bgOverlay: 'rgba(10, 13, 22, 0.84)',
    },
    shortcuts: {
      SQUARE: 'OPEN_INFO',
      TRIANGLE: 'OPEN_OPTIONS',
      START: 'OPEN_MENU',
      SELECT: 'REFRESH',
      L1: 'DEVICE_PREV',
      R1: 'DEVICE_NEXT',
    },
  },
  screens: {
    main: MainScreen,
    info: InfoScreen,
  },
});
