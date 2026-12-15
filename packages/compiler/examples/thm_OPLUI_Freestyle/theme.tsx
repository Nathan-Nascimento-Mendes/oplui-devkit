import {
  type BuiltinTexture,
  type DataSource,
  defineTheme,
  FlatList,
  Image,
  type NodeAction,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'oplui';

const C_GOLD = '#FFB830';
const C_GOLD_SOFT = 'rgba(235, 160, 52, 0.84)';
const C_WHITE = '#FAF6EE';
const C_MUTED = '#B6AC9E';
const C_GLASS = 'rgba(16, 14, 22, 0.78)';
const C_CHIP_BG = 'rgba(24, 21, 32, 0.84)';
const C_CHIP_SEL = 'rgba(56, 40, 18, 0.90)';
const C_CHIP_FOC = 'rgba(78, 52, 16, 0.96)';
const C_BORDER = 'rgba(110, 96, 78, 0.59)';

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    height: '100%',
    flexDirection: 'column',
    paddingTop: 18,
    paddingHorizontal: 26,
    paddingBottom: 16,
    gap: 10,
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
    backgroundColor: 'rgba(12, 10, 16, 0.75)',
    zIndex: -1,
  },
  topbar: {
    width: '100%',
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  spacer: {
    flex: 1,
    height: 1,
  },
  devList: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tab: {
    height: 34,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    gap: 6,
    borderRadius: 6,
    transitionMs: 140,
    backgroundColor: C_CHIP_BG,
    borderWidth: 1,
    borderColor: C_BORDER,
  },
  tabSelected: {
    backgroundColor: C_CHIP_SEL,
    borderWidth: 2,
    borderColor: C_GOLD_SOFT,
  },
  tabFocus: {
    paddingRight: 14,
    paddingLeft: 12,
    gap: 7,
    transform: [{ scale: 1.1 }],
    transitionMs: 300,
    backgroundColor: C_CHIP_FOC,
    borderWidth: 2,
    borderColor: C_GOLD,
  },
  tabDisabled: {
    backgroundColor: 'rgba(72, 20, 24, 0.86)',
    borderWidth: 2,
    borderColor: 'rgba(220, 60, 68, 0.86)',
  },
  tabUnrecognized: {
    backgroundColor: 'rgba(48, 48, 52, 0.88)',
    borderWidth: 2,
    borderColor: 'rgba(225, 55, 65, 0.94)',
  },
  slashHidden: {
    display: 'none',
    transitionMs: 0,
  },
  slashShow: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    resizeMode: 'stretch',
    display: 'flex',
    zIndex: 2,
    transitionMs: 0,
  },
  devIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  devIconRed: {
    tintColor: '#EB5A5F',
  },
  devIconGray: {
    tintColor: '#8C8C8C',
    opacity: 0.63,
  },
  actionBtn: {
    height: 34,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 6,
    borderRadius: 6,
    transitionMs: 0,
    backgroundColor: C_CHIP_BG,
    borderWidth: 1,
    borderColor: C_BORDER,
  },
  actionBtnFocus: {
    transform: [{ scale: 1.0 }],
    transitionMs: 0,
    backgroundColor: C_CHIP_FOC,
    borderWidth: 2,
    borderColor: C_GOLD,
  },
  btnIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
  },
  btnIconWide: {
    width: 28,
    height: 16,
    resizeMode: 'contain',
  },
  txtNormal: {
    color: C_WHITE,
    lineHeight: 18,
  },
  txtFocus: {
    color: C_GOLD,
    lineHeight: 18,
    transitionMs: 260,
  },
  txtFocusStatic: {
    color: C_GOLD,
    lineHeight: 18,
    transitionMs: 0,
  },
  txtMuted: {
    color: C_MUTED,
    lineHeight: 16,
  },
  txtWrap: {
    color: C_WHITE,
    lineHeight: 18,
  },
  txtHidden: {
    color: C_GOLD,
    display: 'none',
    transitionMs: 140,
  },
  txtRevealSelected: {
    color: C_GOLD_SOFT,
    display: 'flex',
    lineHeight: 18,
    transitionMs: 220,
  },
  txtRevealFocus: {
    color: C_GOLD,
    display: 'flex',
    lineHeight: 18,
    transitionMs: 260,
  },
  clock: {
    color: C_MUTED,
    lineHeight: 16,
    paddingRight: 10,
    paddingLeft: 4,
  },
  carousel: {
    width: '100%',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  card: {
    width: 106,
    height: 150,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 1,
    borderRadius: 8,
    transitionMs: 200,
    borderWidth: 1,
    borderColor: 'rgba(160, 145, 125, 0.27)',
  },
  cardFocus: {
    width: 109,
    height: 153,
    padding: 3,
    borderRadius: 10,
    transform: [{ scale: 1.3 }],
    transitionMs: 360,
    borderWidth: 3,
    borderColor: C_GOLD,
  },
  coverImg: {
    width: 104,
    height: 148,
    resizeMode: 'stretch',
    borderRadius: 7,
    transitionMs: 200,
  },
  coverImgFocus: {
    transform: [{ scale: 1.3 }],
    transitionMs: 360,
  },
  titleBar: {
    width: '100%',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    backgroundColor: C_GLASS,
    borderWidth: 1,
    borderColor: C_BORDER,
  },
  bottomBar: {
    width: '100%',
    height: 40,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  infoTop: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 18,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    backgroundColor: C_GLASS,
    borderWidth: 1,
    borderColor: C_BORDER,
  },
  infoLeft: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
  },
  infoCoverFrame: {
    width: 126,
    height: 178,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C_GOLD_SOFT,
  },
  infoCover: {
    width: 124,
    height: 176,
    resizeMode: 'stretch',
    borderRadius: 7,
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
  scrBox: {
    width: 210,
    height: 140,
    resizeMode: 'contain',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: C_BORDER,
  },
  hintPill: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 12,
    gap: 6,
    borderRadius: 6,
    backgroundColor: C_CHIP_BG,
    borderWidth: 1,
    borderColor: C_BORDER,
  },
});

function DeviceTab(props: { label: string; dataSource: DataSource; icon: BuiltinTexture; wide?: boolean }) {
  return (
    <Pressable
      style={styles.tab}
      selectedStyle={styles.tabSelected}
      focusStyle={styles.tabFocus}
      disabledStyle={styles.tabDisabled}
      unrecognizedStyle={styles.tabUnrecognized}
      skipDisabled
      skipUnrecognized
      action="SELECT_DEVICE"
      dataSource={props.dataSource}
    >
      <Image
        source="THEME"
        builtin={props.icon}
        style={props.wide ? styles.btnIconWide : styles.devIcon}
        disabledStyle={props.wide ? undefined : styles.devIconRed}
        unrecognizedStyle={props.wide ? undefined : styles.devIconGray}
      />
      <Text style={styles.txtHidden} selectedStyle={styles.txtRevealSelected} focusStyle={styles.txtRevealFocus}>
        {props.label}
      </Text>
      <Image
        source="THEME"
        image="slash_red.png"
        style={styles.slashHidden}
        unrecognizedStyle={styles.slashShow}
      />
    </Pressable>
  );
}

function FooterLegend(props: { label: string; icon: BuiltinTexture; wide?: boolean }) {
  return (
    <View style={styles.hintPill}>
      <Image source="THEME" builtin={props.icon} style={props.wide ? styles.btnIconWide : styles.btnIcon} />
      <Text style={styles.txtNormal}>{props.label}</Text>
    </View>
  );
}

function ActionButton(props: {
  id?: string;
  label: string;
  action: NodeAction;
  icon: BuiltinTexture;
  wide?: boolean;
  nextFocusLeft?: string;
  nextFocusRight?: string;
}) {
  return (
    <Pressable
      id={props.id}
      style={styles.actionBtn}
      focusStyle={styles.actionBtnFocus}
      action={props.action}
      nextFocusLeft={props.nextFocusLeft}
      nextFocusRight={props.nextFocusRight}
    >
      <Image source="THEME" builtin={props.icon} style={props.wide ? styles.btnIconWide : styles.btnIcon} />
      <Text style={styles.txtHidden} focusStyle={styles.txtRevealFocus}>
        {props.label}
      </Text>
    </Pressable>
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
        <View id="deviceTabs" style={styles.devList} focusRestore>
          <DeviceTab label="BDM" dataSource="BDM" icon="Device_1" />
          <DeviceTab label="ETH" dataSource="ETH" icon="Device_5" />
          <DeviceTab label="HDD" dataSource="HDD" icon="Device_6" />
          <DeviceTab label="Apps" dataSource="APPS" icon="APPS" wide />
        </View>

        <View style={styles.spacer} />

        <ActionButton label="Settings" action="OPEN_MENU" icon="start" wide />
        <Text source="CLOCK" style={styles.clock} />
      </View>

      <FlatList
        id="gamesCarousel"
        horizontal
        initialFocus
        windowSize={7}
        dataSource="CURRENT_MENU"
        style={styles.carousel}
        nextFocusUp="deviceTabs"
      >
        <Pressable style={styles.card} focusStyle={styles.cardFocus} action="RUN_GAME">
          <Image source="COVER" style={styles.coverImg} focusStyle={styles.coverImgFocus} />
        </Pressable>
      </FlatList>

      <View style={styles.titleBar}>
        <Text source="SELECTED_TITLE" style={styles.txtFocus} />
        <Text source="SELECTED_ID" style={styles.txtMuted} />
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
          <Text source="SELECTED_TITLE" style={styles.txtFocus} />
          <MetaRow label="Genre:" attrKey="Genre" />
          <MetaRow label="Release:" attrKey="Release" />
          <MetaRow label="Developer:" attrKey="Developer" />
          <MetaRow label="Size:" attrKey="#Size" suffix="MiB" />
          <Text style={styles.txtMuted}>Description:</Text>
          <Text source="GAME_ATTR" attrKey="Description" numberOfLines={0} style={styles.txtWrap} />
        </View>
      </View>

      <View style={styles.infoScreens}>
        <Image source="SCR" style={styles.scrBox} />
        <Image source="SCR2" style={styles.scrBox} />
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
    name: 'OPL-UI Freestyle v5',
    navMode: 'horizontal',
    gridColumns: 4,
    animDurationMs: 300,
    dialog: {
      textColor: '#FAF6EE',
      uiTextColor: '#BEB2A0',
      selectedTextColor: '#FFB830',
      borderColor: '#B48234',
      bgOverlay: 'rgba(14, 12, 18, 0.82)',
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
