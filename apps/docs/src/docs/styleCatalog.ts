export type StyleComponentKey = 'view' | 'text' | 'image' | 'pressable' | 'flatlist';
export type StyleGroupKey = 'layout' | 'spacing' | 'visual' | 'text' | 'motion';
export type StyleAnimKind = 'smooth' | 'instant' | 'none';

export interface StyleCatalogItem {
  prop: string;
  group: StyleGroupKey;
  type: string;
  defaultVal: string;
  animated: StyleAnimKind;
  components: StyleComponentKey[];
  desc: {
    'pt-BR': string;
    en: string;
  };
  ps2Note?: {
    'pt-BR': string;
    en: string;
  };
}

export const STYLE_CATALOG: StyleCatalogItem[] = [
  // 1. Layout & Flexbox
  {
    prop: 'flex',
    group: 'layout',
    type: 'number (>= 0)',
    defaultVal: '0',
    animated: 'none',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Fator de crescimento Flexbox (CLAY_SIZING_GROW). Use flex: 1 para preencher o espaço livre e adaptar o layout automaticamente entre 4:3 (640×480) e 16:9 (854×480).',
      en: 'Flexbox grow factor (CLAY_SIZING_GROW). Use flex: 1 to fill remaining space and adapt layouts automatically between 4:3 (640×480) and 16:9 (854×480).',
    },
  },
  {
    prop: 'width',
    group: 'layout',
    type: "number | `${number}%` | 'auto'",
    defaultVal: "'auto'",
    animated: 'smooth',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': "Largura em pixels lógicos (ex.: 140), porcentagem do pai ('0%'..'100%') ou 'auto' (ajusta ao conteúdo). Valores em px animam suavemente entre estados.",
      en: "Width in logical pixels (e.g. 140), parent percentage ('0%'..'100%'), or 'auto' (fit content). Pixel values interpolate smoothly across states.",
    },
  },
  {
    prop: 'height',
    group: 'layout',
    type: "number | `${number}%` | 'auto'",
    defaultVal: "'auto'",
    animated: 'smooth',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': "Altura em pixels lógicos (ex.: 48), porcentagem do pai ('0%'..'100%') ou 'auto'. Valores em px animam suavemente entre estados.",
      en: "Height in logical pixels (e.g. 48), parent percentage ('0%'..'100%'), or 'auto'. Pixel values interpolate smoothly across states.",
    },
  },
  {
    prop: 'flexDirection',
    group: 'layout',
    type: "'column' | 'row'",
    defaultVal: "'column'",
    animated: 'instant',
    components: ['view', 'pressable'],
    desc: {
      'pt-BR': "Direção em que os filhos são organizados: 'column' (vertical, topo para baixo) ou 'row' (horizontal, esquerda para direita). Em FlatList, use a prop horizontal.",
      en: "Direction children are laid out: 'column' (vertical, top to bottom) or 'row' (horizontal, left to right). On FlatList, use the horizontal prop instead.",
    },
  },
  {
    prop: 'justifyContent',
    group: 'layout',
    type: "'flex-start' | 'center' | 'flex-end' | 'stretch'",
    defaultVal: "'flex-start'",
    animated: 'instant',
    components: ['view', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Alinhamento no eixo principal. Em FlatList com scrollMode="anchored", define onde o item focado fica ancorado (início, centro ou fim).',
      en: 'Main-axis alignment. On FlatList with scrollMode="anchored", controls where the focused item is anchored (start, center, or end).',
    },
    ps2Note: {
      'pt-BR': "No PS2 (Clay), 'stretch' cai no fallback 'flex-start'; para esticar filhos use width/height: '100%' ou flex: 1.",
      en: "On PS2 (Clay), 'stretch' falls back to 'flex-start'; use width/height: '100%' or flex: 1 to stretch children.",
    },
  },
  {
    prop: 'alignItems',
    group: 'layout',
    type: "'flex-start' | 'center' | 'flex-end' | 'stretch'",
    defaultVal: "'stretch'",
    animated: 'instant',
    components: ['view', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Alinhamento dos filhos no eixo cruzado (horizontal quando flexDirection é column; vertical quando é row).',
      en: 'Cross-axis child alignment (horizontal when flexDirection is column; vertical when row).',
    },
    ps2Note: {
      'pt-BR': "No PS2 (Clay), 'stretch' cai no fallback 'flex-start'; defina width/height: '100%' ou flex: 1 quando precisar preencher o eixo cruzado.",
      en: "On PS2 (Clay), 'stretch' falls back to 'flex-start'; set width/height: '100%' or flex: 1 when filling the cross axis.",
    },
  },
  {
    prop: 'gap',
    group: 'layout',
    type: 'number (0..65535)',
    defaultVal: '0',
    animated: 'instant',
    components: ['view', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Espaçamento uniforme em pixels lógicos entre filhos (ou entre itens/colunas da FlatList). Preferível a margin no PS2.',
      en: 'Uniform spacing in logical pixels between children (or between FlatList items/columns). Preferred over margin on PS2.',
    },
  },

  // 2. Spacing & Positioning
  {
    prop: 'padding',
    group: 'spacing',
    type: 'number (0..65535)',
    defaultVal: '0',
    animated: 'instant',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Espaçamento interno uniforme nos 4 lados em pixels. Em Text, ativa automaticamente a caixa visual (RNTextBox).',
      en: 'Uniform inner padding on all 4 sides in pixels. On Text, automatically enables the visual box wrapper (RNTextBox).',
    },
  },
  {
    prop: 'paddingHorizontal / paddingVertical',
    group: 'spacing',
    type: 'number (0..65535)',
    defaultVal: '0',
    animated: 'instant',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Atalhos para padding esquerdo+direito (paddingHorizontal) e topo+baixo (paddingVertical). Sobrescrevem padding.',
      en: 'Shorthands for left+right (paddingHorizontal) and top+bottom (paddingVertical) padding. Override padding.',
    },
  },
  {
    prop: 'paddingTop / paddingRight / paddingBottom / paddingLeft',
    group: 'spacing',
    type: 'number (0..65535)',
    defaultVal: '0',
    animated: 'instant',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Espaçamento interno individual por lado em pixels. Têm prioridade sobre padding e paddingHorizontal/Vertical.',
      en: 'Per-side inner padding in pixels. Takes precedence over padding and paddingHorizontal/Vertical.',
    },
  },
  {
    prop: 'margin / marginHorizontal / marginVertical / marginTop / Right / Bottom / Left',
    group: 'spacing',
    type: 'number (0..65535)',
    defaultVal: '0',
    animated: 'none',
    components: ['view', 'pressable'],
    desc: {
      'pt-BR': 'Margem externa aceita pelo compilador (RNStyle) e renderizada no preview web.',
      en: 'Outer margin accepted by the compiler (RNStyle) and rendered in the web preview.',
    },
    ps2Note: {
      'pt-BR': 'Atenção: o runtime atual do PS2 (src/oplui.c) ainda não aplica margin* no Clay. Use gap no container pai ou padding para garantir resultado idêntico no console.',
      en: 'Note: the current PS2 runtime (src/oplui.c) does not apply margin* in Clay yet. Use parent gap or padding to guarantee identical results on real hardware.',
    },
  },
  {
    prop: 'position',
    group: 'spacing',
    type: "'relative' | 'absolute'",
    defaultVal: "'relative'",
    animated: 'instant',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': "'relative' segue o fluxo Flexbox normal. 'absolute' flutua o elemento ancorado a um dos 4 cantos do pai conforme top/bottom/left/right.",
      en: "'relative' follows normal Flexbox flow. 'absolute' floats the element anchored to one of the parent's 4 corners based on top/bottom/left/right.",
    },
  },
  {
    prop: 'top / left / right / bottom',
    group: 'spacing',
    type: 'number (px)',
    defaultVal: '0',
    animated: 'instant',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': "Deslocamento em pixels a partir das bordas do pai quando position: 'absolute'. O compilador escolhe o canto de ancoragem (TL, TR, BL ou BR) automaticamente.",
      en: "Pixel offset from parent edges when position: 'absolute'. The compiler automatically selects the anchor corner (TL, TR, BL, or BR).",
    },
  },
  {
    prop: 'zIndex',
    group: 'spacing',
    type: 'number (-32768..32767)',
    defaultVal: '0',
    animated: 'instant',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': "Ordem de empilhamento (camadas) para elementos com position: 'absolute'. Valores maiores ficam por cima.",
      en: "Stacking order (layers) for elements with position: 'absolute'. Higher values render on top.",
    },
  },

  // 3. Visuals, Colors & Borders
  {
    prop: 'backgroundColor',
    group: 'visual',
    type: "'#RGB' | '#RGBA' | '#RRGGBB' | '#RRGGBBAA' | 'rgb()' | 'rgba()' | 'transparent' | 'white' | 'black' | [r,g,b,a?]",
    defaultVal: "'transparent' ([0,0,0,0])",
    animated: 'instant',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Cor de fundo preenchida com aceleração de hardware GS (suporta canal alfa e cantos arredondados 9-slice). Em Text, ativa a caixa visual ao redor do texto.',
      en: 'Hardware-accelerated GS background fill (supports alpha channel and anti-aliased 9-slice rounded corners). On Text, enables the visual box behind the text.',
    },
  },
  {
    prop: 'borderColor',
    group: 'visual',
    type: "'#RGB' | '#RGBA' | '#RRGGBB' | '#RRGGBBAA' | 'rgb()' | 'rgba()' | 'transparent' | 'white' | 'black' | [r,g,b,a?]",
    defaultVal: "'transparent' ([0,0,0,0])",
    animated: 'instant',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Cor da borda (só é desenhada quando pelo menos um border*Width > 0 e alpha > 0). Em Image, a borda contorna exatamente a área útil da imagem ajustada.',
      en: 'Border color (only drawn when at least one border*Width > 0 and alpha > 0). On Image, the border hugs the fitted image bounds tightly.',
    },
  },
  {
    prop: 'borderWidth',
    group: 'visual',
    type: 'number (0..255)',
    defaultVal: '0',
    animated: 'instant',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Espessura uniforme da borda nos 4 lados em pixels (renderizada com 9-slice suave no PS2 quando combinada com borderRadius).',
      en: 'Uniform border thickness on all 4 sides in pixels (rendered with anti-aliased 9-slice on PS2 when combined with borderRadius).',
    },
  },
  {
    prop: 'borderTopWidth / borderRightWidth / borderBottomWidth / borderLeftWidth',
    group: 'visual',
    type: 'number (0..255)',
    defaultVal: '0',
    animated: 'instant',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Espessura individual de cada lado da borda em pixels. Útil para linhas divisórias ou sublinhado de abas. Sobrescrevem borderWidth.',
      en: 'Per-side border thickness in pixels. Useful for dividers or active tab underlines. Override borderWidth.',
    },
  },
  {
    prop: 'borderRadius',
    group: 'visual',
    type: "number (0..255) | `${number}%` ('0%'..'100%')",
    defaultVal: '0',
    animated: 'instant',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': "Raio de arredondamento dos cantos em px (0..255) ou porcentagem ('50%' ou '100%' cria círculos/discos perfeitos).",
      en: "Corner rounding radius in px (0..255) or percentage ('50%' or '100%' creates perfect circles/discs).",
    },
  },
  {
    prop: 'overflow',
    group: 'visual',
    type: "'visible' | 'hidden'",
    defaultVal: "'visible'",
    animated: 'instant',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': "'hidden' ativa recorte por hardware no PS2 (GS scissor clipping), cortando filhos ou imagens que ultrapassem os limites do container.",
      en: "'hidden' enables hardware clipping on PS2 (GS scissor clipping), cropping children or images that overflow the container bounds.",
    },
  },
  {
    prop: 'opacity',
    group: 'visual',
    type: 'number (0..1)',
    defaultVal: '1',
    animated: 'smooth',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Transparência de 0 (invisível) até 1 (opaco). É herdada multiplicativamente por todos os descendentes, mantém layout/foco mesmo em 0 e anima suavemente.',
      en: 'Opacity from 0 (invisible) to 1 (opaque). Multiplicatively inherited by all descendants, preserves layout and focus even at 0, and animates smoothly.',
    },
  },
  {
    prop: 'tintColor',
    group: 'visual',
    type: "'#RGB' | '#RGBA' | '#RRGGBB' | '#RRGGBBAA' | 'rgb()' | 'rgba()' | 'transparent' | 'white' | 'black' | [r,g,b,a?]",
    defaultVal: "'transparent' (sem tint)",
    animated: 'instant',
    components: ['image'],
    desc: {
      'pt-BR': 'Coloriza/modula a textura de um <Image> (ideal para recolorir ícones monocromáticos ou builtin no focusStyle). Quando omitido/transparente, usa a cor original da imagem.',
      en: 'Tints/modulates an <Image> texture (ideal for recoloring monochrome or builtin icons on focusStyle). When omitted/transparent, renders the original image colors.',
    },
  },
  {
    prop: 'resizeMode',
    group: 'visual',
    type: "'contain' | 'cover' | 'stretch' | 'center'",
    defaultVal: "'contain'",
    animated: 'instant',
    components: ['image'],
    desc: {
      'pt-BR': "Como a imagem se ajusta ao quadro: 'contain' (inteira sem cortar), 'cover' (preenche cortando excesso), 'stretch' (estica) ou 'center' (centralizada em tamanho original). Também pode ser passada como prop em <Image>.",
      en: "How the image fits inside its box: 'contain' (fit without cropping), 'cover' (fill and crop excess), 'stretch' (fill distorting aspect), or 'center' (centered unscaled). Can also be passed as a prop on <Image>.",
    },
  },

  // 4. Text
  {
    prop: 'color',
    group: 'text',
    type: "'#RGB' | '#RGBA' | '#RRGGBB' | '#RRGGBBAA' | 'rgb()' | 'rgba()' | 'transparent' | 'white' | 'black' | [r,g,b,a?]",
    defaultVal: "'#FFFFFF' ([255,255,255,255])",
    animated: 'instant',
    components: ['text'],
    desc: {
      'pt-BR': 'Cor do texto renderizado em <Text>. Pode mudar entre style, focusStyle, selectedStyle, disabledStyle e unrecognizedStyle.',
      en: 'Text foreground color in <Text>. Can change across style, focusStyle, selectedStyle, disabledStyle, and unrecognizedStyle.',
    },
  },
  {
    prop: 'fontFamily',
    group: 'text',
    type: 'number (0..15)',
    defaultVal: '0',
    animated: 'instant',
    components: ['text'],
    desc: {
      'pt-BR': 'Índice do slot de fonte bitmap configurado em config.fonts (0 = default_font, 1..15 = font1..font15 no conf_theme.cfg). Troca de tamanho é instantânea.',
      en: 'Bitmap font slot index configured in config.fonts (0 = default_font, 1..15 = font1..font15 in conf_theme.cfg). Size switching is instant.',
    },
  },
  {
    prop: 'textAlign',
    group: 'text',
    type: "'left' | 'center' | 'right'",
    defaultVal: "'left'",
    animated: 'instant',
    components: ['text'],
    desc: {
      'pt-BR': "Alinhamento horizontal do texto ('left', 'center' ou 'right'). Em caixas com largura definida, também alinha o bloco de texto internamente.",
      en: "Horizontal text alignment ('left', 'center', or 'right'). Inside fixed-width text boxes, also aligns the text block internally.",
    },
  },
  {
    prop: 'lineHeight',
    group: 'text',
    type: 'number (0..65535)',
    defaultVal: '0 (padrão OPL)',
    animated: 'instant',
    components: ['text'],
    desc: {
      'pt-BR': 'Altura da linha em pixels lógicos (útil com numberOfLines={0} em descrições longas). 0 usa a altura padrão do motor.',
      en: 'Line height in logical pixels (useful with numberOfLines={0} for multi-line descriptions). 0 uses the engine default.',
    },
  },

  // 5. Transitions & Visibility
  {
    prop: 'transform',
    group: 'motion',
    type: '[{ scale: number }]',
    defaultVal: '[{ scale: 1 }]',
    animated: 'smooth',
    components: ['view', 'text', 'image', 'pressable'],
    desc: {
      'pt-BR': 'Escala proporcional no formato React Native (ex.: [{ scale: 1.12 }] no focusStyle). Interpola suavemente no PS2. Rotate e translateX/Y ainda não são suportados.',
      en: 'Proportional scale in React Native format (e.g. [{ scale: 1.12 }] on focusStyle). Smoothly interpolated on PS2. Rotate and translateX/Y are not supported yet.',
    },
  },
  {
    prop: 'transitionMs',
    group: 'motion',
    type: 'number (-1 | 0 | 1..32767)',
    defaultVal: '-1 (herda animDurationMs)',
    animated: 'none',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': 'Duração em ms para animar scale, width/height (px), opacity e display. -1 herda config.animDurationMs, 0 desliga animação (instantâneo), >0 usa duração própria (pode diferir entre entrada e saída do foco).',
      en: 'Duration in ms for animating scale, width/height (px), opacity, and display. -1 inherits config.animDurationMs, 0 is instant, >0 sets a custom duration (can differ between focus enter and exit).',
    },
  },
  {
    prop: 'display',
    group: 'motion',
    type: "'flex' | 'none'",
    defaultVal: "'flex'",
    animated: 'smooth',
    components: ['view', 'text', 'image', 'pressable', 'flatlist'],
    desc: {
      'pt-BR': "'flex' exibe o elemento; 'none' oculta e remove do fluxo de layout (com animação suave de revelação ao alternar entre estados, como mostrar um rótulo apenas no foco).",
      en: "'flex' renders the element; 'none' hides and removes it from layout flow (with smooth reveal animation when toggling across states, such as revealing a label only on focus).",
    },
  },
];

export function getStylesForComponent(component: StyleComponentKey): StyleCatalogItem[] {
  return STYLE_CATALOG.filter((item) => item.components.includes(component));
}

export function getUnsupportedStylesForComponent(component: StyleComponentKey): string[] {
  return STYLE_CATALOG.filter((item) => !item.components.includes(component)).map((item) => item.prop);
}
