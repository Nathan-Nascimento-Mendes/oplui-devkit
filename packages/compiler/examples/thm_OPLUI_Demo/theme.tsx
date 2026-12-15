import {
  type BuiltinTexture,
  type DataSource,
  defineTheme,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'oplui';

const C_CYAN = '#38D6FF';
const C_WHITE = '#F5F8FF';
const C_MUTED = '#A5B9D2';
const C_PILL_BG = 'rgba(20, 30, 48, 0.82)';
const C_PILL_FOCUS = 'rgba(24, 68, 108, 0.94)';
const C_GLASS = 'rgba(12, 18, 30, 0.76)';
const C_BORDER_SUB = 'rgba(70, 95, 130, 0.67)';

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    height: '100%',
    flexDirection: 'column',
    paddingTop: 20,
    paddingHorizontal: 28,
    paddingBottom: 18,
    gap: 14,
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
    backgroundColor: 'rgba(10, 14, 24, 0.71)',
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
  pill: {
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 6,
    borderRadius: 5,
    backgroundColor: C_PILL_BG,
    borderWidth: 1,
    borderColor: C_BORDER_SUB,
  },
  pillSelected: {
    backgroundColor: 'rgba(22, 48, 76, 0.90)',
    borderWidth: 2,
    borderColor: 'rgba(56, 170, 220, 0.82)',
  },
  pillFocus: {
    transform: [{ scale: 1.05 }],
    backgroundColor: C_PILL_FOCUS,
    borderWidth: 2,
    borderColor: C_CYAN,
  },
  pillDisabled: {
    opacity: 0.47,
    backgroundColor: 'rgba(16, 20, 30, 0.63)',
    borderColor: 'rgba(50, 60, 80, 0.47)',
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
  txtHidden: {
    color: C_WHITE,
    lineHeight: 18,
    display: 'none',
    transitionMs: 140,
  },
  txtRevealFocus: {
    color: C_CYAN,
    lineHeight: 18,
    display: 'flex',
    transitionMs: 220,
  },
  txtRevealSelected: {
    color: '#78E6FF',
    lineHeight: 18,
    display: 'flex',
    transitionMs: 220,
  },
  txtNormal: {
    color: C_WHITE,
    lineHeight: 18,
  },
  txtSelected: {
    color: '#78E6FF',
  },
  txtFocus: {
    color: C_CYAN,
  },
  txtDisabled: {
    color: 'rgba(110, 125, 145, 0.78)',
  },
  txtMuted: {
    color: C_MUTED,
    lineHeight: 16,
  },
  clock: {
    color: C_MUTED,
    lineHeight: 16,
    paddingRight: 12,
    paddingLeft: 4,
  },
  txtWrap: {
    color: C_WHITE,
    lineHeight: 18,
  },
  hero: {
    width: '100%',
    flexDirection: 'column',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 4,
    borderRadius: 6,
    backgroundColor: C_GLASS,
    borderWidth: 1,
    borderColor: C_BORDER_SUB,
  },
  carousel: {
    width: '100%',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  card: {
    width: 112,
    height: 158,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
    borderRadius: 8,
    backgroundColor: 'rgba(16, 24, 38, 0.80)',
    borderWidth: 1,
    borderColor: C_BORDER_SUB,
  },
  cardFocus: {
    transform: [{ scale: 1.12 }],
    backgroundColor: 'rgba(20, 48, 82, 0.94)',
    borderWidth: 2,
    borderColor: C_CYAN,
  },
  coverImg: {
    width: 104,
    height: 148,
    resizeMode: 'stretch',
    borderRadius: 6,
  },
  coverImgFocus: {
    transform: [{ scale: 1.12 }],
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
    borderColor: C_BORDER_SUB,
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
    borderColor: C_CYAN,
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
    borderColor: C_BORDER_SUB,
  },
});

function DeviceTab(props: { label: string; dataSource: DataSource; icon: string; wide?: boolean }) {
  return (
    <Pressable
      style={styles.pill}
      selectedStyle={styles.pillSelected}
      focusStyle={styles.pillFocus}
      disabledStyle={styles.pillDisabled}
      autoSelect
      hideDisabled
      hideUnrecognized
      action="SELECT_DEVICE"
      dataSource={props.dataSource}
    >
      <Image source="THEME" image={props.icon} style={props.wide ? styles.btnIconWide : styles.btnIcon} />
      <Text
        style={styles.txtHidden}
        selectedStyle={styles.txtRevealSelected}
        focusStyle={styles.txtRevealFocus}
        disabledStyle={styles.txtHidden}
      >
        {props.label}
      </Text>
    </Pressable>
  );
}

function FooterLegend(props: { label: string; icon: BuiltinTexture; wide?: boolean }) {
  return (
    <View style={styles.pill}>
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
        <View id="deviceTabs" style={styles.devList} focusRestore>
          <DeviceTab label="BDM" dataSource="BDM" icon="usb.png" />
          <DeviceTab label="ETH" dataSource="ETH" icon="eth.png" />
          <DeviceTab label="HDD" dataSource="HDD" icon="hdd.png" />
          <DeviceTab label="Apps" dataSource="APPS" icon="app.png" />
        </View>

        <View style={styles.spacer} />

        <Pressable style={styles.pill} focusStyle={styles.pillFocus} action="OPEN_MENU">
          <Image source="THEME" builtin="start" style={styles.btnIconWide} />
          <Text style={styles.txtHidden} focusStyle={styles.txtRevealFocus}>
            Settings
          </Text>
        </Pressable>

        <Text source="CLOCK" style={styles.clock} />
      </View>

      <View style={styles.hero}>
        <Text source="SELECTED_TITLE" style={styles.txtFocus} />
        <Text source="SELECTED_ID" style={styles.txtMuted} />
      </View>

      <FlatList
        id="gamesCarousel"
        horizontal
        initialFocus
        windowSize={6}
        dataSource="CURRENT_MENU"
        style={styles.carousel}
        nextFocusUp="deviceTabs"
      >
        <Pressable style={styles.card} focusStyle={styles.cardFocus} action="RUN_GAME">
          <Image source="COVER" style={styles.coverImg} focusStyle={styles.coverImgFocus} />
        </Pressable>
      </FlatList>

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
        <View style={styles.pill}>
          <Image source="THEME" builtin="cross" style={styles.btnIcon} />
          <Text style={styles.txtNormal}>Run</Text>
        </View>
        <View style={styles.pill}>
          <Image source="THEME" builtin="circle" style={styles.btnIcon} />
          <Text style={styles.txtNormal}>Back</Text>
        </View>
      </View>
    </View>
  );
}

export default defineTheme({
  config: {
    name: 'OPL-UI Demo v5',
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
