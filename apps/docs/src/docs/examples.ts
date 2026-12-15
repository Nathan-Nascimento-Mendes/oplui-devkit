export const EXAMPLES = {
  // 1. VIEW
  viewFlex: `const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    padding: 18,
    gap: 12,
    backgroundColor: '#0A0F1C',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  box: {
    width: 110,
    height: 80,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 2,
    borderColor: '#38D6FF',
  },
  boxGrow: {
    flex: 1,
    height: 80,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#172554',
    borderWidth: 1,
    borderColor: '#60A5FA',
  },
});

export default function ViewFlexDemo() {
  return (
    <View style={styles.root}>
      <View style={styles.row}>
        <View style={styles.box}><Text>110×80</Text></View>
        <View style={styles.boxGrow}><Text>flex: 1 (expands in 16:9!)</Text></View>
        <View style={styles.box}><Text>110×80</Text></View>
      </View>
    </View>
  );
}`,

  viewPositionOverflow: `const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    backgroundColor: '#0A0F1C',
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: 320,
    height: 150,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#111827',
    borderWidth: 2,
    borderColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeTL: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#0EA5E9',
  },
  badgeTR: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#8B5CF6',
  },
  badgeBL: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#10B981',
  },
  badgeBR: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F59E0B',
  },
});

export default function ViewPositionDemo() {
  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <Text>overflow: hidden + 4 corners</Text>
        <View style={styles.badgeTL}><Text>TL</Text></View>
        <View style={styles.badgeTR}><Text>TR</Text></View>
        <View style={styles.badgeBL}><Text>BL</Text></View>
        <View style={styles.badgeBR}><Text>BR</Text></View>
      </View>
    </View>
  );
}`,

  viewFocusRestore: `const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    padding: 20,
    gap: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0F1C',
  },
  row: {
    flexDirection: 'row',
    gap: 14,
  },
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  btnFocus: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: '#18446C',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.08 }],
  },
});

export default function FocusRestoreDemo() {
  return (
    <View style={styles.root}>
      <Text>Move Right in Row 1, jump Down, then jump Up — focusRestore remembers!</Text>
      <View id="topRow" style={styles.row} focusRestore>
        <Pressable initialFocus style={styles.btn} focusStyle={styles.btnFocus}>
          <Text>Item A</Text>
        </Pressable>
        <Pressable style={styles.btn} focusStyle={styles.btnFocus}>
          <Text>Item B</Text>
        </Pressable>
        <Pressable style={styles.btn} focusStyle={styles.btnFocus}>
          <Text>Item C</Text>
        </Pressable>
      </View>
      <View id="bottomRow" style={styles.row} focusRestore>
        <Pressable style={styles.btn} focusStyle={styles.btnFocus}>
          <Text>Bottom 1</Text>
        </Pressable>
        <Pressable style={styles.btn} focusStyle={styles.btnFocus}>
          <Text>Bottom 2</Text>
        </Pressable>
      </View>
    </View>
  );
}`,

  // 2. TEXT
  textSources: `const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    padding: 18,
    gap: 8,
    backgroundColor: '#0A0F1C',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#1E293B',
    color: '#38D6FF',
    width: 155,
  },
  val: {
    color: '#F8FAFC',
  },
});

export default function TextSourcesDemo() {
  return (
    <View style={styles.root}>
      <View style={styles.row}>
        <Text style={styles.tag}>STATIC</Text>
        <Text style={styles.val}>Hello PlayStation 2!</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.tag}>SELECTED_TITLE</Text>
        <Text source="SELECTED_TITLE" style={styles.val} />
      </View>
      <View style={styles.row}>
        <Text style={styles.tag}>SELECTED_ID</Text>
        <Text source="SELECTED_ID" style={styles.val} />
      </View>
      <View style={styles.row}>
        <Text style={styles.tag}>GAME_ATTR (Genre)</Text>
        <Text source="GAME_ATTR" attrKey="Genre" style={styles.val} />
      </View>
      <View style={styles.row}>
        <Text style={styles.tag}>GAME_ATTR (Size)</Text>
        <Text source="GAME_ATTR" attrKey="Size" style={styles.val} />
      </View>
      <View style={styles.row}>
        <Text style={styles.tag}>DEVICE_NAME / COUNT</Text>
        <Text source="DEVICE_NAME" style={styles.val} />
        <Text source="DEVICE_COUNT" style={styles.tag} />
      </View>
      <View style={styles.row}>
        <Text style={styles.tag}>CLOCK</Text>
        <Text source="CLOCK" style={styles.val} />
      </View>
    </View>
  );
}`,

  textStyling: `const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    padding: 20,
    gap: 12,
    backgroundColor: '#0A0F1C',
    justifyContent: 'center',
  },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#38D6FF',
    textAlign: 'center',
    color: '#38D6FF',
    fontFamily: 1,
  },
  wrapBox: {
    width: 380,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#111827',
    color: '#CBD5E1',
    lineHeight: 20,
  },
  btn: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#1E293B',
    alignItems: 'center',
  },
  btnFocus: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#0369A1',
    alignItems: 'center',
  },
  fSmall: {
    fontFamily: 0,
    color: '#94A3B8',
  },
  fBig: {
    fontFamily: 1,
    color: '#FFFFFF',
  },
});

export default function TextStyleDemo() {
  return (
    <View style={styles.root}>
      <Text style={styles.pill}>Centered Styled Text (fontFamily: 1)</Text>
      <Text numberOfLines={0} style={styles.wrapBox}>
        numberOfLines={'{0}'} wraps long game descriptions automatically inside the box width.
      </Text>
      <Pressable initialFocus style={styles.btn} focusStyle={styles.btnFocus}>
        <Text style={styles.fSmall} focusStyle={styles.fBig}>
          Focus switches bitmap fontFamily instantly (0 → 1)
        </Text>
      </Pressable>
    </View>
  );
}`,

  // 3. IMAGE
  imageSources: `const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    padding: 18,
    gap: 14,
    backgroundColor: '#0A0F1C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: 18,
    alignItems: 'center',
  },
  col: {
    alignItems: 'center',
    gap: 6,
  },
  cover: {
    width: 92,
    height: 130,
    borderRadius: 10,
    overflow: 'hidden',
    resizeMode: 'cover',
  },
  disc: {
    width: 96,
    height: 96,
    borderRadius: '50%',
    overflow: 'hidden',
    resizeMode: 'contain',
  },
  iconBox: {
    flexDirection: 'row',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    alignItems: 'center',
  },
  icon: {
    width: 22,
    height: 22,
    resizeMode: 'contain',
  },
  label: {
    color: '#94A3B8',
    fontFamily: 3,
  },
});

export default function ImageSourcesDemo() {
  return (
    <View style={styles.root}>
      <View style={styles.row}>
        <View style={styles.col}>
          <Image source="COVER" style={styles.cover} />
          <Text style={styles.label}>source="COVER"</Text>
        </View>
        <View style={styles.col}>
          <Image source="DISC" style={styles.disc} />
          <Text style={styles.label}>source="DISC" (50%)</Text>
        </View>
        <View style={styles.col}>
          <View style={styles.iconBox}>
            <Image builtin="cross" style={styles.icon} />
            <Image builtin="circle" style={styles.icon} />
            <Image builtin="square" style={styles.icon} />
            <Image builtin="triangle" style={styles.icon} />
            <Image source="DEVICE_ICON" style={styles.icon} />
          </View>
          <Text style={styles.label}>builtin + DEVICE_ICON</Text>
        </View>
      </View>
    </View>
  );
}`,

  imageResizeModes: `const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    padding: 16,
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0F1C',
  },
  col: {
    alignItems: 'center',
    gap: 6,
  },
  frame: {
    width: 112,
    height: 92,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#475569',
  },
  fullImg: {
    width: '100%',
    height: '100%',
  },
});

export default function ResizeModeDemo() {
  return (
    <View style={styles.root}>
      <View style={styles.col}>
        <View style={styles.frame}>
          <Image source="COVER" resizeMode="contain" style={styles.fullImg} />
        </View>
        <Text>contain</Text>
      </View>
      <View style={styles.col}>
        <View style={styles.frame}>
          <Image source="COVER" resizeMode="cover" style={styles.fullImg} />
        </View>
        <Text>cover</Text>
      </View>
      <View style={styles.col}>
        <View style={styles.frame}>
          <Image source="COVER" resizeMode="stretch" style={styles.fullImg} />
        </View>
        <Text>stretch</Text>
      </View>
      <View style={styles.col}>
        <View style={styles.frame}>
          <Image source="COVER" resizeMode="center" style={styles.fullImg} />
        </View>
        <Text>center</Text>
      </View>
    </View>
  );
}`,

  // 4. PRESSABLE
  touchableStates: `const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    padding: 20,
    gap: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0F1C',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  focus: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#18446C',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.08 }],
    transitionMs: 160,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  icon: {
    width: 16,
    height: 16,
  },
});

export default function PressableActionsDemo() {
  return (
    <View style={styles.root}>
      <Text>Navigate with Arrows and press × (Num2) to test actions & FOCUS_NODE:</Text>
      <View style={styles.row}>
        <Pressable
          id="playBtn"
          initialFocus
          style={styles.btn}
          focusStyle={styles.focus}
          action="RUN_GAME"
          nextFocusLeft="lock"
        >
          <Image builtin="cross" style={styles.icon} />
          <Text>Play (RUN_GAME)</Text>
        </Pressable>
        <Pressable
          id="infoBtn"
          style={styles.btn}
          focusStyle={styles.focus}
          action="OPEN_INFO"
        >
          <Image builtin="square" style={styles.icon} />
          <Text>Info</Text>
        </Pressable>
        <Pressable
          id="jumpBtn"
          style={styles.btn}
          focusStyle={styles.focus}
          action="FOCUS_NODE"
          focusTarget="playBtn"
        >
          <Text>Jump to Play</Text>
        </Pressable>
      </View>
    </View>
  );
}`,

  pressableStatePropagation: `const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    padding: 18,
    gap: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0F1C',
  },
  row: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  card: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    opacity: 0.65,
    transitionMs: 180,
  },
  cardFocus: {
    backgroundColor: '#163B5C',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.08 }],
    opacity: 1,
    transitionMs: 160,
  },
  icon: {
    width: 18,
    height: 18,
    tintColor: '#94A3B8',
  },
  iconFocus: {
    tintColor: '#38D6FF',
  },
  label: {
    display: 'none',
    color: '#94A3B8',
    transitionMs: 180,
  },
  labelFocus: {
    display: 'flex',
    color: '#FFFFFF',
    transitionMs: 180,
  },
});

export default function PressablePropagationDemo() {
  return (
    <View style={styles.root}>
      <Text>Move Left / Right to see opacity, scale, tintColor & display reveal:</Text>
      <View style={styles.row}>
        <Pressable initialFocus style={styles.card} focusStyle={styles.cardFocus} action="RUN_GAME">
          <Image builtin="cross" style={styles.icon} focusStyle={styles.iconFocus} />
          <Text style={styles.label} focusStyle={styles.labelFocus}>Launch Game</Text>
        </Pressable>
        <Pressable style={styles.card} focusStyle={styles.cardFocus} action="OPEN_INFO">
          <Image builtin="square" style={styles.icon} focusStyle={styles.iconFocus} />
          <Text style={styles.label} focusStyle={styles.labelFocus}>Game Info</Text>
        </Pressable>
        <Pressable style={styles.card} focusStyle={styles.cardFocus} action="OPEN_MENU">
          <Image builtin="start" style={styles.icon} focusStyle={styles.iconFocus} />
          <Text style={styles.label} focusStyle={styles.labelFocus}>OPL Settings</Text>
        </Pressable>
      </View>
    </View>
  );
}`,

  // 5. FLATLIST
  flatListHorizontal: `const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    padding: 18,
    gap: 12,
    backgroundColor: '#0A0F1C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  card: {
    width: 96,
    height: 136,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
    opacity: 0.72,
  },
  cardFocus: {
    width: 96,
    height: 136,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.16 }],
    opacity: 1,
    transitionMs: 180,
  },
  cover: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  title: {
    color: '#38D6FF',
    fontFamily: 1,
  },
});

export default function FlatListCarouselDemo() {
  return (
    <View style={styles.root}>
      <FlatList
        horizontal
        initialFocus
        dataSource="CURRENT_MENU"
        windowSize={5}
        style={styles.list}
      >
        <Pressable style={styles.card} focusStyle={styles.cardFocus} action="RUN_GAME">
          <Image source="COVER" style={styles.cover} />
        </Pressable>
      </FlatList>
      <Text source="SELECTED_TITLE" style={styles.title} />
    </View>
  );
}`,

  flatListVertical: `const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    padding: 16,
    flexDirection: 'row',
    gap: 18,
    backgroundColor: '#0A0F1C',
    alignItems: 'center',
  },
  list: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    gap: 6,
  },
  row: {
    width: '100%',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#1E293B',
    opacity: 0.78,
  },
  rowFocus: {
    backgroundColor: '#163B5C',
    borderWidth: 2,
    borderColor: '#38D6FF',
    opacity: 1,
  },
  rowText: {
    color: '#CBD5E1',
  },
  rowTextFocus: {
    color: '#FFFFFF',
  },
  preview: {
    width: 112,
    height: 158,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
  },
});

export default function FlatListVerticalDemo() {
  return (
    <View style={styles.root}>
      <FlatList
        initialFocus
        dataSource="CURRENT_MENU"
        scrollMode="edge"
        windowSize={5}
        style={styles.list}
      >
        <Pressable style={styles.row} focusStyle={styles.rowFocus} action="RUN_GAME">
          <Text source="GAME_TITLE" style={styles.rowText} focusStyle={styles.rowTextFocus} />
        </Pressable>
      </FlatList>
      <Image source="COVER" resizeMode="cover" style={styles.preview} />
    </View>
  );
}`,

  flatListDevicesAndGrid: `const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    padding: 16,
    gap: 12,
    backgroundColor: '#0A0F1C',
    alignItems: 'center',
  },
  tabs: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
  },
  tab: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  tabFocus: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#18446C',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.06 }],
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  tabActive: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#0F2942',
    borderWidth: 1,
    borderColor: '#38D6FF',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  tabUnrec: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#1F1B24',
    opacity: 0.45,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  grid: {
    gap: 10,
    justifyContent: 'center',
  },
  cell: {
    width: 170,
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#334155',
  },
  cellFocus: {
    width: 170,
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#18446C',
    borderWidth: 2,
    borderColor: '#38D6FF',
  },
});

export default function DevicesGridDemo() {
  return (
    <View style={styles.root}>
      <FlatList id="tabs" horizontal dataSource="DEVICES" autoSelect style={styles.tabs}>
        <Pressable
          style={styles.tab}
          focusStyle={styles.tabFocus}
          selectedStyle={styles.tabActive}
          unrecognizedStyle={styles.tabUnrec}
          skipUnrecognized
          action="SELECT_DEVICE"
        >
          <Image source="DEVICE_ICON" style={{ width: 14, height: 14 }} />
          <Text source="DEVICE_NAME" />
        </Pressable>
      </FlatList>

      <FlatList id="grid" initialFocus numColumns={3} dataSource="CURRENT_MENU" windowSize={6} style={styles.grid}>
        <Pressable style={styles.cell} focusStyle={styles.cellFocus} action="RUN_GAME">
          <Text source="GAME_TITLE" />
        </Pressable>
      </FlatList>
    </View>
  );
}`,

  // 6. FULL PLAYGROUND — MAIN SCREEN
  fullPlaygroundMain: `const styles = StyleSheet.create({
  screen: {
    width: '100%',
    height: '100%',
    padding: 18,
    gap: 12,
    backgroundColor: '#080D1A',
  },
  bg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    opacity: 0.35,
    zIndex: 0,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    zIndex: 2,
  },
  tab: {
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  tabFocus: {
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#18446C',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.06 }],
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  tabActive: {
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(24, 68, 108, 0.55)',
    borderWidth: 1,
    borderColor: '#38D6FF',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  carousel: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    zIndex: 2,
  },
  card: {
    width: 98,
    height: 140,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.35)',
    opacity: 0.78,
  },
  cardFocus: {
    width: 98,
    height: 140,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.18 }],
    opacity: 1,
    transitionMs: 180,
  },
  cover: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    zIndex: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    zIndex: 2,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
  },
  btnFocus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#18446C',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.06 }],
  },
});

export default function MainScreen() {
  return (
    <View style={styles.screen}>
      <Image source="BG" style={styles.bg} />

      <FlatList id="deviceTabs" horizontal dataSource="DEVICES" hideUnrecognized autoSelect style={styles.topRow}>
        <Pressable style={styles.tab} focusStyle={styles.tabFocus} selectedStyle={styles.tabActive} action="SELECT_DEVICE">
          <Image source="DEVICE_ICON" style={{ width: 14, height: 14 }} />
          <Text source="DEVICE_NAME" />
        </Pressable>
      </FlatList>

      <FlatList id="gamesRow" horizontal initialFocus dataSource="CURRENT_MENU" windowSize={5} style={styles.carousel}>
        <Pressable style={styles.card} focusStyle={styles.cardFocus} action="RUN_GAME">
          <Image source="COVER" style={styles.cover} />
        </Pressable>
      </FlatList>

      <View style={styles.metaRow}>
        <Text source="SELECTED_TITLE" style={{ color: '#F8FAFC', fontFamily: 1 }} />
        <Text source="GAME_ATTR" attrKey="Genre" style={{ color: '#38D6FF' }} />
        <Text source="GAME_ATTR" attrKey="Size" style={{ color: '#94A3B8' }} />
      </View>

      <View style={styles.footer} focusRestore>
        <Pressable style={styles.btn} focusStyle={styles.btnFocus} action="RUN_GAME">
          <Image builtin="cross" style={{ width: 15, height: 15 }} />
          <Text>Play</Text>
        </Pressable>
        <Pressable style={styles.btn} focusStyle={styles.btnFocus} action="OPEN_INFO">
          <Image builtin="square" style={{ width: 15, height: 15 }} />
          <Text>Info</Text>
        </Pressable>
        <Pressable style={styles.btn} focusStyle={styles.btnFocus} action="OPEN_OPTIONS">
          <Image builtin="triangle" style={{ width: 15, height: 15 }} />
          <Text>Options</Text>
        </Pressable>
      </View>
    </View>
  );
}`,

  // 7. FULL PLAYGROUND — INFO SCREEN
  fullPlaygroundInfo: `const styles = StyleSheet.create({
  screen: {
    width: '100%',
    height: '100%',
    padding: 22,
    gap: 14,
    backgroundColor: '#080D1A',
  },
  bg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    opacity: 0.28,
    zIndex: 0,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    gap: 20,
    alignItems: 'center',
    zIndex: 2,
  },
  artCol: {
    alignItems: 'center',
    gap: 10,
  },
  cover: {
    width: 132,
    height: 188,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#38D6FF',
    resizeMode: 'cover',
  },
  disc: {
    position: 'absolute',
    bottom: -6,
    right: -14,
    width: 56,
    height: 56,
    borderRadius: '50%',
    overflow: 'hidden',
  },
  infoCol: {
    flex: 1,
    gap: 8,
  },
  title: {
    color: '#F8FAFC',
    fontFamily: 1,
  },
  idBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(56, 214, 255, 0.16)',
    color: '#38D6FF',
  },
  metaRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  metaLabel: {
    color: '#94A3B8',
    width: 90,
  },
  metaVal: {
    color: '#E2E8F0',
  },
  shotsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  shot: {
    width: 148,
    height: 84,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
    resizeMode: 'cover',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    zIndex: 2,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
  },
  btnFocus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#18446C',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.06 }],
  },
});

export default function InfoScreen() {
  return (
    <View style={styles.screen}>
      <Image source="BG" style={styles.bg} />

      <View style={styles.body}>
        <View style={styles.artCol}>
          <Image source="COVER" style={styles.cover} />
          <Image source="DISC" style={styles.disc} />
        </View>

        <View style={styles.infoCol}>
          <Text source="SELECTED_TITLE" style={styles.title} />
          <View style={styles.metaRow}>
            <Text source="SELECTED_ID" style={styles.idBadge} />
            <Text source="GAME_ATTR" attrKey="Scan" style={styles.idBadge} />
            <Text source="GAME_ATTR" attrKey="Aspect" style={styles.idBadge} />
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Genre:</Text>
            <Text source="GAME_ATTR" attrKey="Genre" style={styles.metaVal} />
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Developer:</Text>
            <Text source="GAME_ATTR" attrKey="Developer" style={styles.metaVal} />
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Release:</Text>
            <Text source="GAME_ATTR" attrKey="Release" style={styles.metaVal} />
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Size:</Text>
            <Text source="GAME_ATTR" attrKey="Size" style={styles.metaVal} />
          </View>

          <View style={styles.shotsRow}>
            <Image source="SCR" style={styles.shot} />
            <Image source="SCR2" style={styles.shot} />
          </View>
        </View>
      </View>

      <View style={styles.footer} focusRestore>
        <Pressable initialFocus style={styles.btn} focusStyle={styles.btnFocus} action="RUN_GAME">
          <Image builtin="cross" style={{ width: 15, height: 15 }} />
          <Text>Play Game</Text>
        </Pressable>
        <Pressable style={styles.btn} focusStyle={styles.btnFocus} action="OPEN_OPTIONS">
          <Image builtin="triangle" style={{ width: 15, height: 15 }} />
          <Text>Game Settings</Text>
        </Pressable>
      </View>
    </View>
  );
}`,

  // 8. SAFE DIALOG / SETTINGS CONFIG (ONLY EDITABLE PARTS EXPOSED)
  safeDialogConfig: `// Layout & text positions in OPL Settings/Dialogs are intentionally locked in src/dia.c.
// Themes can only customize these safe dialog styling properties:
export default {
  textColor: '#EBF2FF',
  uiTextColor: '#96B9E1',
  selectedTextColor: '#38D6FF',
  borderColor: '#4682BE',
  bgOverlay: 'rgba(8, 14, 26, 0.82)',
  fontSlot: 0,
};`,
};
