export interface PropDocRow {
  prop: string;
  type: string;
  defaultVal: string;
  desc: string;
}

export interface StyleGroupDoc {
  title: string;
  rows: Array<{ prop: string; type: string; desc: string }>;
}

export interface OverviewPillar {
  title: string;
  body: string;
}

export interface LocaleMessages {
  code: string;
  label: string;
  ui: {
    subtitle: string;
    sidebarNote: string;
    languageLabel: string;
    themeLabel: string;
    themeSystem: string;
    themeLight: string;
    themeDark: string;
    menuOpen: string;
    menuClose: string;
    showCode: string;
    hideCode: string;
    copyCode: string;
    copied: string;
    reset: string;
    resetCode: string;
    liveEditable: string;
    padHint: string;
    tableProp: string;
    tableType: string;
    tableDefault: string;
    tableDesc: string;
    tableStyleProp: string;
    tableAllowed: string;
    tableAnim: string;
    animSmooth: string;
    animInstant: string;
    animNone: string;
    propsHeading: string;
    stylesHeading: string;
    stylesSubtitle: string;
    unsupportedStylesLabel: string;
    examplesHeading: string;
    previewDisclaimerShort: string;
    prevPage: string;
    nextPage: string;
  };
  nav: {
    overview: string;
    view: string;
    text: string;
    image: string;
    pressable: string;
    flatlist: string;
    styles: string;
    constants: string;
    playground: string;
  };
  overview: {
    title: string;
    lead: string;
    wipTitle: string;
    wipBody: string;
    visionTitle: string;
    visionBody: string;
    pillars: OverviewPillar[];
    quickStartTitle: string;
    quickStartLead: string;
    quickStartCliTitle: string;
    quickStartThemeTitle: string;
    allowsTitle: string;
    allows: string[];
    limitsTitle: string;
    limits: string[];
  };
  sections: {
    view: {
      title: string;
      lead: string;
      whenToUseTitle: string;
      whenToUseBody: string;
      props: PropDocRow[];
      ex1Title: string;
      ex1Desc: string;
      ex2Title: string;
      ex3Title: string;
      ex3Desc: string;
    };
    text: {
      title: string;
      lead: string;
      bitmapNoteTitle: string;
      bitmapNoteBody: string;
      boxNoteTitle: string;
      boxNoteBody: string;
      props: PropDocRow[];
      ex1Title: string;
      ex2Title: string;
    };
    image: {
      title: string;
      lead: string;
      pngNoteTitle: string;
      pngNoteBody: string;
      deviceIconNoteTitle: string;
      deviceIconNoteBody: string;
      props: PropDocRow[];
      ex1Title: string;
      ex2Title: string;
    };
    pressable: {
      title: string;
      lead: string;
      stateNoteTitle: string;
      stateNoteBody: string;
      props: PropDocRow[];
      ex1Title: string;
      ex1Desc: string;
      ex2Title: string;
      ex2Desc: string;
    };
    flatlist: {
      title: string;
      lead: string;
      axisNoteTitle: string;
      axisNoteBody: string;
      props: PropDocRow[];
      ex1Title: string;
      ex2Title: string;
      ex2Desc: string;
      ex3Title: string;
      ex3Desc: string;
    };
    styles: {
      title: string;
      lead: string;
      colorNoteTitle: string;
      colorNoteBody: string;
      ps2DiffNoteTitle: string;
      ps2DiffNoteBody: string;
      groupTitles: {
        layout: string;
        spacing: string;
        visual: string;
        text: string;
        motion: string;
      };
    };
    constants: {
      title: string;
      lead: string;
      tableConstant: string;
      tableWhere: string;
      groups: StyleGroupDoc[];
    };
    playground: {
      title: string;
      lead: string;
      tabMain: string;
      tabInfo: string;
      tabDialog: string;
      exTitle: string;
      infoTitle: string;
      dialogTitle: string;
      dialogDesc: string;
      dialogLockedHint: string;
    };
  };
}
