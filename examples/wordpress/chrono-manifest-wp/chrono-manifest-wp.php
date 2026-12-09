<?php
/**
 * Plugin Name:       ChronoManifest Spatio-Temporal Archival Viewer
 * Plugin URI:        https://github.com/MicroPasts/chrono-manifest
 * Description:       Embed synchronized IIIF, 3D GLB, Linked Art, AV, and MapLibre spatio-temporal timelines in WordPress via a Gutenberg block or [chrono_manifest] shortcode.
 * Version:           1.0.0
 * Requires at least: 6.2
 * Requires PHP:      7.4
 * Author:            Daniel Pett
 * Author URI:        https://github.com/MicroPasts/chrono-manifest
 * License:           MPL-2.0
 * License URI:       https://www.mozilla.org/en-US/MPL/2.0/
 * Text Domain:       chrono-manifest
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Chrono_Manifest_WP' ) ) :

final class Chrono_Manifest_WP {

	const VERSION     = '1.0.0';
	const OPTION_KEY  = 'chrono_manifest_wp_settings';
	const MODULE_ID   = '@micropasts/chrono-manifest-web-component';

	/**
	 * Built-in presets mapped to their standalone example files on the hosted viewer.
	 *
	 * @var array<string, string>
	 */
	const PRESET_FILES = array(
		'ancient-egypt'     => 'examples/ancient-egypt-heritage.chronomanifest.json',
		'british-museum'    => 'examples/british-museum-history.chronomanifest.json',
		'historic-england'  => 'examples/historic-england-heritage.chronomanifest.json',
		'museum-atlas'      => 'examples/museum-pas-atlas.chronomanifest.json',
		'roman-nomisma'     => 'examples/roman-nomisma-world.chronomanifest.json',
		'early-monasteries' => 'examples/early-monasteries-linkedplaces.geojson',
	);

	/**
	 * Allowed accent preset names (custom hex colors are also accepted).
	 *
	 * @var string[]
	 */
	const ALLOWED_ACCENTS = array(
		'indigo',
		'emerald',
		'amber',
		'rose',
		'sky',
		'violet',
		'teal',
		'slate',
	);

	/**
	 * Allowed media-type filter values.
	 *
	 * @var string[]
	 */
	const ALLOWED_FILTERS = array(
		'all',
		'iiif',
		'3d',
		'av',
		'map',
		'linked-art',
	);

	/**
	 * Allowed format hints.
	 *
	 * @var string[]
	 */
	const ALLOWED_FORMATS = array(
		'auto',
		'iiif',
		'linked-art',
		'linked-places',
		'csv',
		'json',
	);

	/**
	 * Whether the current page needs the Shadow DOM Web Component ES module.
	 *
	 * @var bool
	 */
	private $needs_web_component = false;

	/**
	 * Singleton instance.
	 *
	 * @var self|null
	 */
	private static $instance = null;

	public static function instance(): self {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	private function __construct() {
		add_action( 'init', array( $this, 'register_shortcode_and_block' ) );
		add_action( 'admin_menu', array( $this, 'register_settings_page' ) );
		add_action( 'admin_init', array( $this, 'register_settings' ) );
		add_filter( 'script_loader_tag', array( $this, 'add_module_type_attribute' ), 10, 3 );
		add_filter( 'upload_mimes', array( $this, 'maybe_allow_heritage_mimes' ) );
	}

	/**
	 * Returns merged plugin settings with safe defaults.
	 *
	 * @return array<string, mixed>
	 */
	public function get_settings(): array {
		$defaults = array(
			'viewer_base_url'   => 'https://micropasts.github.io/chrono-manifest/',
			'web_component_url' => 'https://esm.sh/@micropasts/chrono-manifest/web-component',
			'default_mode'      => 'web-component',
			'default_theme'     => 'light',
			'default_accent'    => 'indigo',
			'allow_json_upload' => false,
		);

		$saved = get_option( self::OPTION_KEY, array() );
		if ( ! is_array( $saved ) ) {
			$saved = array();
		}

		return wp_parse_args( $saved, $defaults );
	}

	/**
	 * Registers the [chrono_manifest] shortcode and the chrono-manifest/viewer Gutenberg block.
	 */
	public function register_shortcode_and_block(): void {
		add_shortcode( 'chrono_manifest', array( $this, 'render_shortcode' ) );

		$plugin_url = plugin_dir_url( __FILE__ );

		wp_register_script(
			'chrono-manifest-wp-block',
			$plugin_url . 'assets/block.js',
			array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-i18n' ),
			self::VERSION,
			true
		);

		wp_register_style(
			'chrono-manifest-wp-editor',
			$plugin_url . 'assets/editor.css',
			array( 'wp-edit-blocks' ),
			self::VERSION
		);

		$settings = $this->get_settings();

		register_block_type(
			'chrono-manifest/viewer',
			array(
				'api_version'     => 2,
				'editor_script'   => 'chrono-manifest-wp-block',
				'editor_style'    => 'chrono-manifest-wp-editor',
				'render_callback' => array( $this, 'render_viewer' ),
				'attributes'      => array(
					'mode'            => array( 'type' => 'string', 'default' => $settings['default_mode'] ),
					'url'             => array( 'type' => 'string', 'default' => '' ),
					'preset'          => array( 'type' => 'string', 'default' => 'ancient-egypt' ),
					'format'          => array( 'type' => 'string', 'default' => 'auto' ),
					'title'           => array( 'type' => 'string', 'default' => '' ),
					'subtitle'        => array( 'type' => 'string', 'default' => '' ),
					'theme'           => array( 'type' => 'string', 'default' => $settings['default_theme'] ),
					'accent'          => array( 'type' => 'string', 'default' => $settings['default_accent'] ),
					'height'          => array( 'type' => 'string', 'default' => '680px' ),
					'item'            => array( 'type' => 'string', 'default' => '' ),
					'filter'          => array( 'type' => 'string', 'default' => 'all' ),
					'disableIngest'   => array( 'type' => 'boolean', 'default' => true ),
					'showExport'      => array( 'type' => 'boolean', 'default' => true ),
					'showThemeToggle' => array( 'type' => 'boolean', 'default' => true ),
					'drawerOpen'      => array( 'type' => 'boolean', 'default' => false ),
					'fontSans'        => array( 'type' => 'string', 'default' => '' ),
					'radius'          => array( 'type' => 'string', 'default' => '' ),
					'align'           => array( 'type' => 'string', 'default' => 'wide' ),
				),
				'supports'        => array(
					'align' => array( 'wide', 'full' ),
					'html'  => false,
				),
			)
		);
	}

	/**
	 * Shortcode entry point: normalizes snake_case shortcode attributes to block attribute keys.
	 *
	 * @param array<string, mixed>|string $atts Shortcode attributes.
	 */
	public function render_shortcode( $atts ): string {
		$settings = $this->get_settings();
		$raw      = shortcode_atts(
			array(
				'mode'              => $settings['default_mode'],
				'url'               => '',
				'preset'            => '',
				'format'            => 'auto',
				'title'             => '',
				'subtitle'          => '',
				'theme'             => $settings['default_theme'],
				'accent'            => $settings['default_accent'],
				'height'            => '680px',
				'item'              => '',
				'filter'            => 'all',
				'disable_ingest'    => 'true',
				'show_export'       => 'true',
				'show_theme_toggle' => 'true',
				'drawer_open'       => 'false',
				'font_sans'         => '',
				'radius'            => '',
				'class'             => '',
			),
			is_array( $atts ) ? $atts : array(),
			'chrono_manifest'
		);

		return $this->render_viewer(
			array(
				'mode'            => $raw['mode'],
				'url'             => $raw['url'],
				'preset'          => $raw['preset'],
				'format'          => $raw['format'],
				'title'           => $raw['title'],
				'subtitle'        => $raw['subtitle'],
				'theme'           => $raw['theme'],
				'accent'          => $raw['accent'],
				'height'          => $raw['height'],
				'item'            => $raw['item'],
				'filter'          => $raw['filter'],
				'disableIngest'   => $this->to_bool( $raw['disable_ingest'], true ),
				'showExport'      => $this->to_bool( $raw['show_export'], true ),
				'showThemeToggle' => $this->to_bool( $raw['show_theme_toggle'], true ),
				'drawerOpen'      => $this->to_bool( $raw['drawer_open'], false ),
				'fontSans'        => $raw['font_sans'],
				'radius'          => $raw['radius'],
				'className'       => $raw['class'],
			)
		);
	}

	/**
	 * Shared renderer for both the Gutenberg block and the [chrono_manifest] shortcode.
	 *
	 * @param array<string, mixed> $attrs Viewer attributes.
	 */
	public function render_viewer( array $attrs ): string {
		$settings = $this->get_settings();

		$mode = isset( $attrs['mode'] ) && 'iframe' === $attrs['mode'] ? 'iframe' : 'web-component';

		$preset = isset( $attrs['preset'] ) ? sanitize_key( (string) $attrs['preset'] ) : '';
		if ( '' !== $preset && ! array_key_exists( $preset, self::PRESET_FILES ) && 'showcase' !== $preset ) {
			$preset = '';
		}

		$data_url = isset( $attrs['url'] ) ? esc_url_raw( trim( (string) $attrs['url'] ) ) : '';
		$base_url = trailingslashit( esc_url_raw( (string) $settings['viewer_base_url'] ) );

		// If no explicit URL is provided, resolve built-in presets to their standalone JSON/GeoJSON URL
		// for Web Component mode, or default to ancient-egypt if neither url nor preset was set.
		if ( '' === $data_url && '' === $preset ) {
			$preset = 'ancient-egypt';
		}

		$format = isset( $attrs['format'] ) ? sanitize_key( (string) $attrs['format'] ) : 'auto';
		if ( ! in_array( $format, self::ALLOWED_FORMATS, true ) ) {
			$format = 'auto';
		}

		$theme = ( isset( $attrs['theme'] ) && 'dark' === $attrs['theme'] ) ? 'dark' : 'light';

		$accent = $this->sanitize_accent( isset( $attrs['accent'] ) ? (string) $attrs['accent'] : $settings['default_accent'] );
		$height = $this->sanitize_css_length( isset( $attrs['height'] ) ? (string) $attrs['height'] : '680px', '680px' );

		$title    = isset( $attrs['title'] ) ? sanitize_text_field( (string) $attrs['title'] ) : '';
		$subtitle = isset( $attrs['subtitle'] ) ? sanitize_text_field( (string) $attrs['subtitle'] ) : '';
		$item_id  = isset( $attrs['item'] ) ? sanitize_text_field( (string) $attrs['item'] ) : '';

		$filter = isset( $attrs['filter'] ) ? sanitize_key( (string) $attrs['filter'] ) : 'all';
		if ( ! in_array( $filter, self::ALLOWED_FILTERS, true ) ) {
			$filter = 'all';
		}

		$disable_ingest    = ! empty( $attrs['disableIngest'] );
		$show_export       = isset( $attrs['showExport'] ) ? (bool) $attrs['showExport'] : true;
		$show_theme_toggle = isset( $attrs['showThemeToggle'] ) ? (bool) $attrs['showThemeToggle'] : true;
		$drawer_open       = ! empty( $attrs['drawerOpen'] );
		$font_sans         = isset( $attrs['fontSans'] ) ? sanitize_text_field( (string) $attrs['fontSans'] ) : '';
		$radius            = $this->sanitize_css_length( isset( $attrs['radius'] ) ? (string) $attrs['radius'] : '', '' );

		$classes = array( 'chrono-manifest-wp-embed' );
		if ( ! empty( $attrs['align'] ) && in_array( $attrs['align'], array( 'wide', 'full' ), true ) ) {
			$classes[] = 'align' . $attrs['align'];
		}
		if ( ! empty( $attrs['className'] ) ) {
			foreach ( preg_split( '/\s+/', (string) $attrs['className'] ) as $cls ) {
				$clean_cls = sanitize_html_class( $cls );
				if ( '' !== $clean_cls ) {
					$classes[] = $clean_cls;
				}
			}
		}
		$wrapper_class = implode( ' ', array_unique( $classes ) );

		// Mode 1: Responsive Iframe (zero JS on the host page, works on locked-down WP setups).
		if ( 'iframe' === $mode ) {
			$query = array(
				'theme'  => $theme,
				'accent' => $accent,
				'tour'   => '0',
			);

			if ( '' !== $data_url ) {
				$query['manifest'] = $data_url;
			} elseif ( '' !== $preset ) {
				$query['preset'] = $preset;
			}

			if ( 'auto' !== $format ) {
				$query['format'] = $format;
			}
			if ( '' !== $title ) {
				$query['title'] = $title;
			}
			if ( '' !== $subtitle ) {
				$query['subtitle'] = $subtitle;
			}
			if ( '' !== $item_id ) {
				$query['item'] = $item_id;
			}
			if ( 'all' !== $filter ) {
				$query['filter'] = $filter;
			}
			if ( $disable_ingest ) {
				$query['ingest'] = '0';
			}
			if ( ! $show_export ) {
				$query['export'] = '0';
			}
			if ( ! $show_theme_toggle ) {
				$query['themeToggle'] = '0';
			}
			if ( $drawer_open ) {
				$query['drawer'] = '1';
			}

			$iframe_src   = add_query_arg( $query, $base_url );
			$iframe_title = '' !== $title ? $title : __( 'ChronoManifest Spatio-Temporal Viewer', 'chrono-manifest' );

			return sprintf(
				'<div class="%1$s" style="width:100%%;margin:1.5rem 0;"><iframe src="%2$s" title="%3$s" style="width:100%%;height:%4$s;min-height:540px;border:0;border-radius:12px;display:block;" loading="lazy" allow="fullscreen"></iframe></div>',
				esc_attr( $wrapper_class ),
				esc_url( $iframe_src ),
				esc_attr( $iframe_title ),
				esc_attr( $height )
			);
		}

		// Mode 2: Shadow DOM <chrono-manifest> Web Component (zero theme CSS collisions).
		$this->enqueue_web_component();

		if ( '' === $data_url && '' !== $preset && isset( self::PRESET_FILES[ $preset ] ) ) {
			$data_url = $base_url . self::PRESET_FILES[ $preset ];
		}

		$el_attrs = array(
			'style'             => sprintf( 'display:block;width:100%%;height:%s;min-height:540px;', $height ),
			'theme'             => $theme,
			'accent'            => $accent,
			'show-export'       => $show_export ? 'true' : 'false',
			'show-theme-toggle' => $show_theme_toggle ? 'true' : 'false',
		);

		if ( '' !== $data_url ) {
			$el_attrs['initial-url'] = $data_url;
		}
		if ( 'auto' !== $format ) {
			$el_attrs['format-hint'] = $format;
		}
		if ( '' !== $title ) {
			$el_attrs['title'] = $title;
		}
		if ( '' !== $subtitle ) {
			$el_attrs['subtitle'] = $subtitle;
		}
		if ( '' !== $item_id ) {
			$el_attrs['initial-item-id'] = $item_id;
		}
		if ( 'all' !== $filter ) {
			$el_attrs['initial-filter'] = $filter;
		}
		if ( $disable_ingest ) {
			$el_attrs['disable-ingest'] = 'true';
		}
		if ( $drawer_open ) {
			$el_attrs['initial-drawer-open'] = 'true';
		}
		if ( '' !== $font_sans ) {
			$el_attrs['font-sans'] = $font_sans;
		}
		if ( '' !== $radius ) {
			$el_attrs['radius'] = $radius;
		}

		$attr_pairs = array();
		foreach ( $el_attrs as $key => $val ) {
			$escaped      = ( 'initial-url' === $key ) ? esc_url( $val ) : esc_attr( $val );
			$attr_pairs[] = sprintf( '%s="%s"', esc_attr( $key ), $escaped );
		}

		return sprintf(
			'<div class="%1$s" style="width:100%%;margin:1.5rem 0;"><chrono-manifest %2$s></chrono-manifest></div>',
			esc_attr( $wrapper_class ),
			implode( ' ', $attr_pairs )
		);
	}

	/**
	 * Enqueues the Web Component ES module once per page when needed.
	 */
	private function enqueue_web_component(): void {
		if ( $this->needs_web_component ) {
			return;
		}
		$this->needs_web_component = true;

		$settings   = $this->get_settings();
		$module_url = esc_url_raw( (string) $settings['web_component_url'] );
		if ( '' === $module_url ) {
			return;
		}

		// WordPress 6.5+ native ES Script Modules API (preferred, CSP-safe).
		if ( function_exists( 'wp_enqueue_script_module' ) ) {
			wp_enqueue_script_module( self::MODULE_ID, $module_url, array(), self::VERSION );
			return;
		}

		// Fallback for WordPress 6.2–6.4 using script_loader_tag to add type="module".
		wp_enqueue_script(
			'chrono-manifest-web-component',
			$module_url,
			array(),
			self::VERSION,
			true
		);
	}

	/**
	 * Ensures type="module" is attached on WordPress 6.2–6.4 fallback script tags.
	 */
	public function add_module_type_attribute( string $tag, string $handle, string $src ): string {
		if ( 'chrono-manifest-web-component' !== $handle ) {
			return $tag;
		}
		return sprintf(
			'<script type="module" src="%s" id="%s-js"></script>' . "\n",
			esc_url( $src ),
			esc_attr( $handle )
		);
	}

	/**
	 * Optionally allows administrators to upload .json and .geojson timeline files to the Media Library.
	 *
	 * @param array<string, string> $mimes Allowed MIME types.
	 * @return array<string, string>
	 */
	public function maybe_allow_heritage_mimes( array $mimes ): array {
		$settings = $this->get_settings();
		if ( ! empty( $settings['allow_json_upload'] ) && current_user_can( 'manage_options' ) ) {
			$mimes['json']    = 'application/json';
			$mimes['geojson'] = 'application/geo+json';
		}
		return $mimes;
	}

	/**
	 * Registers the Settings -> ChronoManifest admin screen.
	 */
	public function register_settings_page(): void {
		add_options_page(
			__( 'ChronoManifest Settings', 'chrono-manifest' ),
			__( 'ChronoManifest', 'chrono-manifest' ),
			'manage_options',
			'chrono-manifest-wp',
			array( $this, 'render_settings_page' )
		);
	}

	/**
	 * Registers plugin settings with strict sanitization.
	 */
	public function register_settings(): void {
		register_setting(
			'chrono_manifest_wp_group',
			self::OPTION_KEY,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( $this, 'sanitize_settings' ),
			)
		);
	}

	/**
	 * Sanitizes values submitted from the Settings screen.
	 *
	 * @param mixed $input Raw option payload.
	 * @return array<string, mixed>
	 */
	public function sanitize_settings( $input ): array {
		$input = is_array( $input ) ? $input : array();
		return array(
			'viewer_base_url'   => ! empty( $input['viewer_base_url'] )
				? esc_url_raw( trim( (string) $input['viewer_base_url'] ) )
				: 'https://micropasts.github.io/chrono-manifest/',
			'web_component_url' => ! empty( $input['web_component_url'] )
				? esc_url_raw( trim( (string) $input['web_component_url'] ) )
				: 'https://esm.sh/@micropasts/chrono-manifest/web-component',
			'default_mode'      => ( isset( $input['default_mode'] ) && 'iframe' === $input['default_mode'] )
				? 'iframe'
				: 'web-component',
			'default_theme'     => ( isset( $input['default_theme'] ) && 'dark' === $input['default_theme'] )
				? 'dark'
				: 'light',
			'default_accent'    => $this->sanitize_accent( isset( $input['default_accent'] ) ? (string) $input['default_accent'] : 'indigo' ),
			'allow_json_upload' => ! empty( $input['allow_json_upload'] ),
		);
	}

	/**
	 * Renders the WP Admin settings form.
	 */
	public function render_settings_page(): void {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$settings = $this->get_settings();
		?>
		<div class="wrap">
			<h1><?php esc_html_e( 'ChronoManifest Viewer Settings', 'chrono-manifest' ); ?></h1>
			<p>
				<?php esc_html_e( 'Configure defaults for the ChronoManifest Gutenberg block and [chrono_manifest] shortcode.', 'chrono-manifest' ); ?>
			</p>
			<form method="post" action="options.php">
				<?php settings_fields( 'chrono_manifest_wp_group' ); ?>
				<table class="form-table" role="presentation">
					<tr>
						<th scope="row">
							<label for="cm_default_mode"><?php esc_html_e( 'Default Embed Mode', 'chrono-manifest' ); ?></label>
						</th>
						<td>
							<select id="cm_default_mode" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[default_mode]">
								<option value="web-component" <?php selected( $settings['default_mode'], 'web-component' ); ?>>
									<?php esc_html_e( 'Shadow DOM Web Component (<chrono-manifest>)', 'chrono-manifest' ); ?>
								</option>
								<option value="iframe" <?php selected( $settings['default_mode'], 'iframe' ); ?>>
									<?php esc_html_e( 'Responsive Iframe (Hosted Viewer)', 'chrono-manifest' ); ?>
								</option>
							</select>
							<p class="description">
								<?php esc_html_e( 'Shadow DOM prevents WordPress theme CSS conflicts while staying native in the page DOM.', 'chrono-manifest' ); ?>
							</p>
						</td>
					</tr>
					<tr>
						<th scope="row">
							<label for="cm_wc_url"><?php esc_html_e( 'Web Component Module URL', 'chrono-manifest' ); ?></label>
						</th>
						<td>
							<input
								id="cm_wc_url"
								type="url"
								class="regular-text code"
								name="<?php echo esc_attr( self::OPTION_KEY ); ?>[web_component_url]"
								value="<?php echo esc_url( $settings['web_component_url'] ); ?>"
							/>
							<p class="description">
								<?php esc_html_e( 'Defaults to esm.sh CDN. Point to a self-hosted web-component bundle if your institution forbids third-party CDNs.', 'chrono-manifest' ); ?>
							</p>
						</td>
					</tr>
					<tr>
						<th scope="row">
							<label for="cm_viewer_url"><?php esc_html_e( 'Hosted Viewer Base URL', 'chrono-manifest' ); ?></label>
						</th>
						<td>
							<input
								id="cm_viewer_url"
								type="url"
								class="regular-text code"
								name="<?php echo esc_attr( self::OPTION_KEY ); ?>[viewer_base_url]"
								value="<?php echo esc_url( $settings['viewer_base_url'] ); ?>"
							/>
							<p class="description">
								<?php esc_html_e( 'Used for iframe embeds and resolving built-in presets.', 'chrono-manifest' ); ?>
							</p>
						</td>
					</tr>
					<tr>
						<th scope="row">
							<label for="cm_theme"><?php esc_html_e( 'Default Theme', 'chrono-manifest' ); ?></label>
						</th>
						<td>
							<select id="cm_theme" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[default_theme]">
								<option value="light" <?php selected( $settings['default_theme'], 'light' ); ?>>Light</option>
								<option value="dark" <?php selected( $settings['default_theme'], 'dark' ); ?>>Dark</option>
							</select>
						</td>
					</tr>
					<tr>
						<th scope="row">
							<label for="cm_accent"><?php esc_html_e( 'Default Accent Color', 'chrono-manifest' ); ?></label>
						</th>
						<td>
							<input
								id="cm_accent"
								type="text"
								class="regular-text"
								name="<?php echo esc_attr( self::OPTION_KEY ); ?>[default_accent]"
								value="<?php echo esc_attr( $settings['default_accent'] ); ?>"
							/>
							<p class="description">
								<?php esc_html_e( 'Preset name (indigo, emerald, amber, rose, sky, violet, teal, slate) or hex color (e.g. #8b1e3f).', 'chrono-manifest' ); ?>
							</p>
						</td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'Media Library Uploads', 'chrono-manifest' ); ?></th>
						<td>
							<label>
								<input
									type="checkbox"
									name="<?php echo esc_attr( self::OPTION_KEY ); ?>[allow_json_upload]"
									value="1"
									<?php checked( ! empty( $settings['allow_json_upload'] ) ); ?>
								/>
								<?php esc_html_e( 'Allow Administrators to upload .json and .geojson timeline files to the WordPress Media Library', 'chrono-manifest' ); ?>
							</label>
						</td>
					</tr>
				</table>
				<?php submit_button(); ?>
			</form>
		</div>
		<?php
	}

	private function sanitize_accent( string $value ): string {
		$trimmed = strtolower( trim( $value ) );
		if ( in_array( $trimmed, self::ALLOWED_ACCENTS, true ) ) {
			return $trimmed;
		}
		if ( preg_match( '/^#[0-9a-f]{3}([0-9a-f]{3})?$/i', $trimmed ) ) {
			return $trimmed;
		}
		return 'indigo';
	}

	private function sanitize_css_length( string $value, string $fallback ): string {
		$trimmed = trim( $value );
		if ( '' === $trimmed ) {
			return $fallback;
		}
		if ( preg_match( '/^\d+(?:\.\d+)?(?:px|rem|em|vh|dvh|%)$/', $trimmed ) ) {
			return $trimmed;
		}
		return $fallback;
	}

	/**
	 * @param mixed $val Raw shortcode boolean value.
	 */
	private function to_bool( $val, bool $default ): bool {
		if ( is_bool( $val ) ) {
			return $val;
		}
		$normalized = strtolower( trim( (string) $val ) );
		if ( in_array( $normalized, array( '1', 'true', 'yes', 'on' ), true ) ) {
			return true;
		}
		if ( in_array( $normalized, array( '0', 'false', 'no', 'off' ), true ) ) {
			return false;
		}
		return $default;
	}
}

Chrono_Manifest_WP::instance();

endif;
