(function (wp) {
  'use strict';

  var el = wp.element.createElement;
  var Fragment = wp.element.Fragment;
  var registerBlockType = wp.blocks.registerBlockType;
  var InspectorControls = wp.blockEditor.InspectorControls;
  var useBlockProps = wp.blockEditor.useBlockProps;
  var PanelBody = wp.components.PanelBody;
  var TextControl = wp.components.TextControl;
  var SelectControl = wp.components.SelectControl;
  var ToggleControl = wp.components.ToggleControl;

  var PRESET_OPTIONS = [
    { label: 'Ancient Egypt (3150 BCE – 2025)', value: 'ancient-egypt' },
    { label: 'British Museum History (1753 – 2017)', value: 'british-museum' },
    { label: 'Historic England (1882 – 2026)', value: 'historic-england' },
    { label: 'Museum 3D, IIIF & PAS Atlas', value: 'museum-atlas' },
    { label: 'Roman World — Nomisma.org', value: 'roman-nomisma' },
    { label: 'Early Monasteries (Linked Places)', value: 'early-monasteries' },
    { label: 'None (Use Custom URL)', value: '' },
  ];

  var ACCENT_OPTIONS = [
    { label: 'Indigo (Default)', value: 'indigo' },
    { label: 'Emerald', value: 'emerald' },
    { label: 'Amber', value: 'amber' },
    { label: 'Rose', value: 'rose' },
    { label: 'Sky', value: 'sky' },
    { label: 'Violet', value: 'violet' },
    { label: 'Teal', value: 'teal' },
    { label: 'Slate', value: 'slate' },
  ];

  var FILTER_OPTIONS = [
    { label: 'All Modalities', value: 'all' },
    { label: 'IIIF Manifests', value: 'iiif' },
    { label: '3D GLB Models', value: '3d' },
    { label: 'Linked Art (CIDOC-CRM)', value: 'linked-art' },
    { label: 'Audio / Video', value: 'av' },
    { label: 'Map / CSV Records', value: 'map' },
  ];

  registerBlockType('chrono-manifest/viewer', {
    title: 'ChronoManifest Viewer',
    description:
      'Synchronized IIIF, 3D GLB, Linked Art, AV, and MapLibre spatio-temporal archival viewer.',
    icon: 'clock',
    category: 'embed',
    keywords: ['timeline', 'iiif', '3d', 'map', 'linked art', 'heritage', 'museum'],
    supports: {
      align: ['wide', 'full'],
      html: false,
    },
    attributes: {
      mode: { type: 'string', default: 'web-component' },
      url: { type: 'string', default: '' },
      preset: { type: 'string', default: 'ancient-egypt' },
      format: { type: 'string', default: 'auto' },
      title: { type: 'string', default: '' },
      subtitle: { type: 'string', default: '' },
      theme: { type: 'string', default: 'light' },
      accent: { type: 'string', default: 'indigo' },
      height: { type: 'string', default: '680px' },
      item: { type: 'string', default: '' },
      filter: { type: 'string', default: 'all' },
      disableIngest: { type: 'boolean', default: true },
      showExport: { type: 'boolean', default: true },
      showThemeToggle: { type: 'boolean', default: true },
      drawerOpen: { type: 'boolean', default: false },
      fontSans: { type: 'string', default: '' },
      radius: { type: 'string', default: '' },
    },

    edit: function (props) {
      var attrs = props.attributes;
      var setAttributes = props.setAttributes;
      var blockProps = useBlockProps({ className: 'chrono-manifest-wp-editor-card' });

      var sourceLabel = attrs.url
        ? attrs.url
        : attrs.preset
          ? 'Preset: ' + attrs.preset
          : 'No data source selected';

      return el(
        Fragment,
        null,
        el(
          InspectorControls,
          null,
          el(
            PanelBody,
            { title: 'Data Source', initialOpen: true },
            el(SelectControl, {
              label: 'Embed Mode',
              value: attrs.mode,
              options: [
                { label: 'Shadow DOM Web Component (Recommended)', value: 'web-component' },
                { label: 'Responsive Iframe (Hosted Viewer)', value: 'iframe' },
              ],
              onChange: function (value) {
                setAttributes({ mode: value });
              },
            }),
            el(TextControl, {
              label: 'Dataset URL (JSON, IIIF, Linked Art, GeoJSON, CSV)',
              value: attrs.url,
              placeholder: 'https://example.org/wp-content/uploads/timeline.json',
              help: 'Overrides the preset below when provided. Must allow CORS for Web Component mode.',
              onChange: function (value) {
                setAttributes({ url: value });
              },
            }),
            el(SelectControl, {
              label: 'Built-in Heritage Preset',
              value: attrs.preset,
              options: PRESET_OPTIONS,
              onChange: function (value) {
                setAttributes({ preset: value });
              },
            }),
            el(TextControl, {
              label: 'Custom Title (Optional)',
              value: attrs.title,
              onChange: function (value) {
                setAttributes({ title: value });
              },
            }),
            el(TextControl, {
              label: 'Custom Subtitle (Optional)',
              value: attrs.subtitle,
              onChange: function (value) {
                setAttributes({ subtitle: value });
              },
            }),
            el(TextControl, {
              label: 'Initial Item ID (Optional)',
              value: attrs.item,
              onChange: function (value) {
                setAttributes({ item: value });
              },
            }),
            el(SelectControl, {
              label: 'Initial Media Filter',
              value: attrs.filter,
              options: FILTER_OPTIONS,
              onChange: function (value) {
                setAttributes({ filter: value });
              },
            })
          ),
          el(
            PanelBody,
            { title: 'Appearance & Controls', initialOpen: false },
            el(SelectControl, {
              label: 'Color Theme',
              value: attrs.theme,
              options: [
                { label: 'Light', value: 'light' },
                { label: 'Dark', value: 'dark' },
              ],
              onChange: function (value) {
                setAttributes({ theme: value });
              },
            }),
            el(SelectControl, {
              label: 'Accent Preset',
              value: ACCENT_OPTIONS.some(function (o) {
                return o.value === attrs.accent;
              })
                ? attrs.accent
                : 'indigo',
              options: ACCENT_OPTIONS,
              onChange: function (value) {
                setAttributes({ accent: value });
              },
            }),
            el(TextControl, {
              label: 'Custom Accent Hex (Optional)',
              value: attrs.accent,
              help: 'Enter a preset name or CSS hex color such as #8b1e3f.',
              onChange: function (value) {
                setAttributes({ accent: value });
              },
            }),
            el(TextControl, {
              label: 'Viewer Height',
              value: attrs.height,
              help: 'CSS length (e.g. 680px, 75vh). Minimum 540px recommended.',
              onChange: function (value) {
                setAttributes({ height: value });
              },
            }),
            el(ToggleControl, {
              label: 'Disable "Ingest Data" UI (Read-only mode)',
              checked: attrs.disableIngest,
              onChange: function (value) {
                setAttributes({ disableIngest: value });
              },
            }),
            el(ToggleControl, {
              label: 'Show "Export JSON" Button',
              checked: attrs.showExport,
              onChange: function (value) {
                setAttributes({ showExport: value });
              },
            }),
            el(ToggleControl, {
              label: 'Show Light/Dark Theme Toggle',
              checked: attrs.showThemeToggle,
              onChange: function (value) {
                setAttributes({ showThemeToggle: value });
              },
            }),
            el(ToggleControl, {
              label: 'Open Manifest & Provenance Drawer on Load',
              checked: attrs.drawerOpen,
              onChange: function (value) {
                setAttributes({ drawerOpen: value });
              },
            })
          )
        ),
        el(
          'div',
          blockProps,
          el(
            'div',
            { className: 'chrono-manifest-wp-editor-header' },
            el('strong', null, attrs.title || 'ChronoManifest Archival Viewer'),
            el(
              'span',
              { className: 'chrono-manifest-wp-editor-badge' },
              attrs.mode === 'iframe' ? 'Iframe Embed' : 'Shadow DOM Web Component'
            )
          ),
          el('p', { className: 'chrono-manifest-wp-editor-source' }, sourceLabel),
          el(
            'div',
            { className: 'chrono-manifest-wp-editor-meta' },
            el('span', null, 'Theme: ' + attrs.theme),
            el('span', null, 'Accent: ' + attrs.accent),
            el('span', null, 'Height: ' + attrs.height),
            el('span', null, attrs.disableIngest ? 'Read-Only' : 'Interactive Ingest')
          ),
          el(
            'p',
            { className: 'chrono-manifest-wp-editor-hint' },
            'Preview the post or page on the frontend to interact with the live MapLibre, IIIF, 3D GLB, and Linked Art stages.'
          )
        )
      );
    },

    save: function () {
      // Dynamic block rendered server-side in chrono-manifest-wp.php
      return null;
    },
  });
})(window.wp);
