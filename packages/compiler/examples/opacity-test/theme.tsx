import { defineTheme, Image, Pressable, StyleSheet, Text, View } from 'oplui';

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    height: '100%',
    padding: 20,
    gap: 14,
    flexDirection: 'column',
    justifyContent: 'center',
    backgroundColor: '#101827',
  },
  title: {
    color: '#FFFFFF',
    lineHeight: 24,
    textAlign: 'center',
  },
  subtitle: {
    color: '#9BB0CC',
    lineHeight: 18,
    textAlign: 'center',
  },
  samples: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  sample: {
    flex: 1,
    gap: 8,
    padding: 10,
    borderRadius: 6,
    backgroundColor: '#202C40',
  },
  label: {
    color: '#FFFFFF',
    lineHeight: 20,
    textAlign: 'center',
  },
  checker: {
    width: '100%',
    height: 112,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
    backgroundColor: '#AAB8CC',
  },
  redFull: {
    width: '74%',
    height: 68,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#FF4050',
    opacity: 1,
  },
  redHalf: {
    width: '74%',
    height: 68,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#FF4050',
    opacity: 0.5,
  },
  redZero: {
    width: '74%',
    height: 68,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#FF4050',
    opacity: 0,
  },
  nestedHalf: {
    width: '80%',
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
    backgroundColor: '#2266FF',
    opacity: 0.5,
  },
  childText: {
    color: '#FFFFFF',
    lineHeight: 18,
    textAlign: 'center',
  },
  icon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  interactiveRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
  },
  focusBtn: {
    height: 44,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#4A6382',
    backgroundColor: '#24344D',
    opacity: 0.45,
    transitionMs: 220,
  },
  focusBtnFocused: {
    borderColor: '#38D6FF',
    backgroundColor: '#18446C',
    opacity: 1,
    transform: [{ scale: 1.06 }],
  },
  ghostBtn: {
    height: 44,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#38D6FF',
    backgroundColor: '#18446C',
    opacity: 0,
    transitionMs: 220,
  },
  ghostBtnFocused: {
    opacity: 1,
  },
});

function OpacityTestScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Teste de Opacidade (OPL-UI v5)</Text>
      <Text style={styles.subtitle}>Use Esquerda/Direita nos botões abaixo para testar fade e foco com opacity: 0</Text>

      <View style={styles.samples}>
        <View style={styles.sample}>
          <Text style={styles.label}>opacity: 1</Text>
          <View style={styles.checker}>
            <View style={styles.redFull}>
              <Image source="THEME" builtin="cross" style={styles.icon} />
              <Text style={styles.childText}>100%</Text>
            </View>
          </View>
        </View>

        <View style={styles.sample}>
          <Text style={styles.label}>pai 0.5 (herança)</Text>
          <View style={styles.checker}>
            <View style={styles.redHalf}>
              <View style={styles.nestedHalf}>
                <Text style={styles.childText}>0.25</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.sample}>
          <Text style={styles.label}>opacity: 0 (invisível)</Text>
          <View style={styles.checker}>
            <View style={styles.redZero}>
              <Image source="THEME" builtin="cross" style={styles.icon} />
              <Text style={styles.childText}>0%</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.interactiveRow}>
        <Pressable initialFocus style={styles.focusBtn} focusStyle={styles.focusBtnFocused} action="OPEN_MENU">
          <Image source="THEME" builtin="start" style={styles.icon} />
          <Text style={styles.childText}>0.45 → 1.0 (Menu)</Text>
        </Pressable>
        <Pressable style={styles.ghostBtn} focusStyle={styles.ghostBtnFocused} action="NONE">
          <Image source="THEME" builtin="cross" style={styles.icon} />
          <Text style={styles.childText}>0.0 → 1.0 (Fantasma)</Text>
        </Pressable>
        <Pressable style={styles.focusBtn} focusStyle={styles.focusBtnFocused} action="REFRESH">
          <Image source="THEME" builtin="select" style={styles.icon} />
          <Text style={styles.childText}>0.45 → 1.0 (Refresh)</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default defineTheme({
  config: {
    name: 'OPL-UI Opacity Test v5',
    animDurationMs: 220,
    shortcuts: {
      START: 'OPEN_MENU',
      SELECT: 'REFRESH',
    },
  },
  screens: {
    main: OpacityTestScreen,
  },
});
