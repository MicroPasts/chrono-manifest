export type BuiltinChronoLocale =
  | 'en'
  | 'fr'
  | 'de'
  | 'es'
  | 'it'
  | 'cy'
  | 'ar'
  | 'nl'
  | 'pt'
  | 'el';

export type ChronoLocale = BuiltinChronoLocale | (string & {});

export type ChronoDirection = 'ltr' | 'rtl';

export interface ChronoLocaleInfo {
  code: string;
  label: string;
  nativeLabel: string;
  dir: ChronoDirection;
}

export interface ChronoMessages {
  // HeaderBar
  'header.recordsCount': string;
  'header.activeModality': string;
  'header.switchToLight': string;
  'header.switchToDark': string;
  'header.light': string;
  'header.dark': string;
  'header.ingestData': string;
  'header.ingestShort': string;
  'header.ingestTooltip': string;
  'header.exportJson': string;
  'header.exportTooltip': string;
  'header.provenance': string;
  'header.provenanceFull': string;
  'header.provenanceTooltip': string;
  'header.language': string;
  'header.selectLanguage': string;

  // App / Workspace
  'app.loadingDataset': string;
  'app.dismissError': string;
  'app.mobileStageTab': string;
  'app.mobileMapTab': string;
  'app.emptyTitle': string;
  'app.emptyDescription': string;
  'app.emptyAction': string;
  'app.noFilteredRecords': string;
  'app.showAllRecords': string;
  'app.switchedLocale': string;

  // SlidingTimeline
  'timeline.prevRecord': string;
  'timeline.nextRecord': string;
  'timeline.playTour': string;
  'timeline.pauseTour': string;
  'timeline.filterAll': string;
  'timeline.filterIiif': string;
  'timeline.filter3d': string;
  'timeline.filterLinkedArt': string;
  'timeline.filterAv': string;
  'timeline.filterMap': string;
  'timeline.zoomOut': string;
  'timeline.zoomIn': string;
  'timeline.resetZoom': string;
  'timeline.trackLabel': string;
  'timeline.clusterBadge': string;
  'timeline.selectedAnnouncement': string;

  // SpatialMap
  'map.basemapDark': string;
  'map.basemapPositron': string;
  'map.basemapLiberty': string;
  'map.pitch25d': string;
  'map.pitchFlat': string;
  'map.fitTrajectory': string;
  'map.enterFullscreen': string;
  'map.exitFullscreen': string;
  'map.noCoordinates': string;

  // ProvenanceDrawer
  'drawer.title': string;
  'drawer.close': string;
  'drawer.rights': string;
  'drawer.attribution': string;
  'drawer.source': string;
  'drawer.location': string;
  'drawer.provenanceTimeline': string;
  'drawer.openLinkedArtGraph': string;
  'drawer.noItemSelected': string;

  // IngestionModal
  'ingest.title': string;
  'ingest.close': string;
  'ingest.tabPresets': string;
  'ingest.tabPaste': string;
  'ingest.tabUrl': string;
  'ingest.tabFile': string;
  'ingest.tabAddItem': string;
  'ingest.modeReplace': string;
  'ingest.modeAppend': string;
  'ingest.submit': string;
  'ingest.cancel': string;
  'ingest.fetchUrl': string;
  'ingest.addItem': string;

  // Stage / Generic
  'stage.openExternal': string;
  'stage.loading': string;
  'stage.summary': string;
  'stage.graph': string;
  'stage.provenance': string;
}

export type ChronoMessageKey = keyof ChronoMessages;

export type ChronoTranslateFn = (
  key: ChronoMessageKey,
  params?: Record<string, string | number>,
) => string;
