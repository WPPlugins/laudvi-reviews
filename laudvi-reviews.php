<?php
/**
 * Plugin Name:       Laudvi Reviews
 * Plugin URI:        https://www.laudvi.com/google-review-widget
 * Description:       Show your business's Google reviews from Laudvi on your site with a block or a shortcode.
 * Version:           0.5.1
 * Requires at least: 6.3
 * Requires PHP:      7.4
 * Author:            Laudvi
 * Author URI:        https://www.laudvi.com
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       laudvi-reviews
 *
 * @package LaudviReviewShowcase
 */

defined( 'ABSPATH' ) || exit;

/*
 * A thin adapter for the Review Showcase in a Laudvi account. The plugin prints a placeholder and
 * enqueues its own bundled, readable script (assets/laudvi-reviews.js), which requests the widget's
 * published data, as JSON, from Laudvi's API in the visitor's browser and renders it. No code is
 * loaded from another site. The plugin stores three settings (the public widget key, whether to
 * show the optional "Powered by Laudvi.com" link and whether to count engagement, both off by default) and nothing else: no reviews, no
 * credentials, no tracking, no server-side requests.
 */

const LAUDVI_RS_VERSION       = '0.5.1';
const LAUDVI_RS_OPTION        = 'laudvi_reviews_key';
const LAUDVI_RS_CREDIT_OPTION = 'laudvi_reviews_show_credit';
// Shown only on this plugin's own settings page (a link the administrator may click; nothing is sent).
const LAUDVI_RS_SIGNUP_URL    = 'https://www.laudvi.com/signup?utm_source=wordpress&utm_medium=plugin-settings&utm_campaign=laudvi-reviews';
const LAUDVI_RS_COUNTS_OPTION = 'laudvi_reviews_count_engagement';
const LAUDVI_RS_HANDLE        = 'laudvi-reviews';
const LAUDVI_RS_LAYOUTS       = array( 'badge', 'carousel', 'grid', 'rating' );
// The rating badge's options and the floating corners (the values the hosted embed accepts). Anything else is dropped.
const LAUDVI_RS_RATING_STYLES = array( 'compact', 'spotlight' );
const LAUDVI_RS_RATING_LINKS  = array( 'reviews', 'write' );
const LAUDVI_RS_FLOATS        = array( 'right', 'left' );

/**
 * A widget key is 32 URL-safe base64 characters (the same rule Laudvi's service applies).
 *
 * @param mixed $key Candidate key.
 * @return bool
 */
function laudvi_rs_is_valid_key( $key ) {
	return is_string( $key ) && 1 === preg_match( '/^[A-Za-z0-9_-]{32}$/', $key );
}

/**
 * Strict on/off: only an explicit "on" value is on; anything else (unset, "off", text, arrays) is off.
 *
 * @param mixed $value Stored or submitted value.
 * @return bool
 */
function laudvi_rs_is_on( $value ) {
	return true === $value || 1 === $value || in_array( $value, array( '1', 'on', 'true' ), true );
}

/**
 * Whether the site owner turned on the optional "Powered by Laudvi.com" link. Off unless saved as on,
 * including on sites that installed an earlier version (no saved value).
 *
 * @return bool
 */
function laudvi_rs_show_credit() {
	return laudvi_rs_is_on( get_option( LAUDVI_RS_CREDIT_OPTION, false ) );
}

/**
 * Whether the site administrator turned on engagement counting (off by default, and off for
 * every site that installed an earlier version). Only then does a placeholder carry
 * data-counts="on"; the widget never counts without it.
 *
 * @return bool
 */
function laudvi_rs_count_engagement() {
	return laudvi_rs_is_on( get_option( LAUDVI_RS_COUNTS_OPTION, false ) );
}

/**
 * Register the bundled widget script (enqueued only on pages that show a widget).
 */
function laudvi_rs_register_script() {
	wp_register_script( LAUDVI_RS_HANDLE, plugins_url( 'assets/laudvi-reviews.js', __FILE__ ), array(), LAUDVI_RS_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
}
add_action( 'init', 'laudvi_rs_register_script' );

/**
 * The widget placeholder. Shows the widget whose key is given (a business can have several widgets
 * in Laudvi, each with its own key and settings), or else the key saved in Settings. A key that is
 * given but malformed never falls back to the saved one: that would show a different widget.
 * Empty for visitors when there is no valid key.
 *
 * @param array $args { key: string, layout: string, count: int|string, style: string, link: string, float: string, panel: string }.
 * @return string HTML.
 */
function laudvi_rs_render( $args ) {
	$requested = isset( $args['key'] ) && is_scalar( $args['key'] ) ? trim( (string) $args['key'] ) : '';
	$key       = '' === $requested ? get_option( LAUDVI_RS_OPTION, '' ) : $requested;
	if ( ! laudvi_rs_is_valid_key( $key ) ) {
		if ( current_user_can( 'manage_options' ) ) {
			$message = '' === $requested
				? __( 'Laudvi Reviews: add your widget key in Settings → Laudvi Reviews. Only site administrators see this message.', 'laudvi-reviews' )
				: __( 'Laudvi Reviews: the widget key on this block or shortcode isn’t valid. Copy it again from Laudvi: Settings → Website widgets. Only site administrators see this message.', 'laudvi-reviews' );
			return '<p class="laudvi-reviews-notice">' . esc_html( $message ) . '</p>';
		}
		return '';
	}

	$attrs  = ' data-laudvi-widget="' . esc_attr( $key ) . '"';
	$layout = isset( $args['layout'] ) ? (string) $args['layout'] : '';
	if ( in_array( $layout, LAUDVI_RS_LAYOUTS, true ) ) {
		$attrs .= ' data-layout="' . esc_attr( $layout ) . '"';
	}
	$count = isset( $args['count'] ) ? (string) $args['count'] : '';
	if ( 1 === preg_match( '/^(?:[3-9]|1[0-2])$/', $count ) ) {
		$attrs .= ' data-count="' . esc_attr( $count ) . '"';
	}
	// Rating badge: its style and click destination (a fixed choice, never a URL). Defaults are omitted.
	if ( 'rating' === $layout ) {
		$style = isset( $args['style'] ) ? (string) $args['style'] : '';
		if ( in_array( $style, LAUDVI_RS_RATING_STYLES, true ) && 'compact' !== $style ) {
			$attrs .= ' data-style="' . esc_attr( $style ) . '"';
		}
		$link = isset( $args['link'] ) ? (string) $args['link'] : '';
		if ( in_array( $link, LAUDVI_RS_RATING_LINKS, true ) && 'reviews' !== $link ) {
			$attrs .= ' data-link="' . esc_attr( $link ) . '"';
		}
	}
	// Floating in a bottom corner of the screen: badge and rating layouts only.
	$float = isset( $args['float'] ) ? (string) $args['float'] : '';
	if ( in_array( $layout, array( 'badge', 'rating' ), true ) && in_array( $float, LAUDVI_RS_FLOATS, true ) ) {
		$attrs .= ' data-float="' . esc_attr( $float ) . '"';
		// A floating rating badge can open the 3 newest reviews instead of linking straight to Google.
		$panel = isset( $args['panel'] ) ? (string) $args['panel'] : '';
		if ( 'rating' === $layout && 'reviews' === $panel ) {
			$attrs .= ' data-panel="reviews"';
		}
	}
	// Engagement counting only when the administrator turned it on (Settings → Laudvi Reviews).
	if ( laudvi_rs_count_engagement() ) {
		$attrs .= ' data-counts="on"';
	}
	// Always explicit, so any copy of the widget script on the page follows the site owner's choice.
	$attrs .= laudvi_rs_show_credit() ? ' data-credit="on"' : ' data-credit="off"';
	wp_enqueue_script( LAUDVI_RS_HANDLE );
	return '<div' . $attrs . '></div>';
}

/**
 * Shortcode: [laudvi_reviews key="…" layout="badge|carousel|grid|rating" count="3-12"
 * style="compact|spotlight" link="reviews|write" float="right|left" panel="reviews"]. All attributes are optional: key
 * picks one of the business's widgets (default: the key in Settings); without layout and count, that
 * widget's settings saved in Laudvi apply. style and link apply to the rating layout; float to the
 * badge and rating layouts; panel to a floating rating badge.
 *
 * @param array|string $atts Shortcode attributes.
 * @return string
 */
function laudvi_rs_shortcode( $atts ) {
	$atts = shortcode_atts( array( 'key' => '', 'layout' => '', 'count' => '', 'style' => '', 'link' => '', 'float' => '', 'panel' => '' ), $atts, 'laudvi_reviews' );
	return laudvi_rs_render( $atts );
}
add_shortcode( 'laudvi_reviews', 'laudvi_rs_shortcode' );

/**
 * Block: laudvi/review-showcase (dynamic; rendered by the same function as the shortcode).
 */
function laudvi_rs_register_block() {
	register_block_type(
		__DIR__ . '/block',
		array(
			'render_callback' => static function ( $attributes ) {
				$count = isset( $attributes['count'] ) && $attributes['count'] ? (string) (int) $attributes['count'] : '';
				$inner = laudvi_rs_render(
					array(
						'key'    => isset( $attributes['key'] ) ? $attributes['key'] : '',
						'layout' => isset( $attributes['layout'] ) ? $attributes['layout'] : '',
						'count'  => $count,
						'style'  => isset( $attributes['style'] ) ? $attributes['style'] : '',
						'link'   => isset( $attributes['link'] ) ? $attributes['link'] : '',
						'float'  => isset( $attributes['float'] ) ? $attributes['float'] : '',
						'panel'  => ! empty( $attributes['panel'] ) ? 'reviews' : '',
					)
				);
				// The wrapper carries the block's alignment and custom class; nothing at all when there is no widget.
				return '' === $inner ? '' : '<div ' . get_block_wrapper_attributes() . '>' . $inner . '</div>';
			},
		)
	);
}
add_action( 'init', 'laudvi_rs_register_block' );

/**
 * Keep a valid key; an invalid entry is rejected and the previous key kept.
 *
 * @param mixed $value Submitted value.
 * @return string
 */
function laudvi_rs_sanitize_key( $value ) {
	$value = is_scalar( $value ) ? trim( (string) $value ) : ''; // validated strictly below, so nothing else to strip
	if ( '' === $value || laudvi_rs_is_valid_key( $value ) ) {
		return $value;
	}
	if ( function_exists( 'add_settings_error' ) ) { // only loaded in wp-admin; saves elsewhere just keep the old key
		add_settings_error( LAUDVI_RS_OPTION, 'laudvi_rs_invalid_key', __( 'That doesn’t look like a Laudvi widget key. Copy it again from Laudvi: Settings → Website widget.', 'laudvi-reviews' ) );
	}
	return (string) get_option( LAUDVI_RS_OPTION, '' );
}

/**
 * The credit setting is a plain on/off; anything but an explicit "on" is off.
 *
 * @param mixed $value Submitted value.
 * @return bool
 */
function laudvi_rs_sanitize_credit( $value ) {
	return laudvi_rs_is_on( $value );
}

/**
 * Settings: the public widget key, the optional credit and optional engagement counting (both off by default).
 */
function laudvi_rs_register_setting() {
	register_setting(
		'laudvi_reviews',
		LAUDVI_RS_OPTION,
		array(
			'type'              => 'string',
			'sanitize_callback' => 'laudvi_rs_sanitize_key',
			'default'           => '',
		)
	);
	register_setting(
		'laudvi_reviews',
		LAUDVI_RS_CREDIT_OPTION,
		array(
			'type'              => 'boolean',
			'sanitize_callback' => 'laudvi_rs_sanitize_credit',
			'default'           => false,
		)
	);
	register_setting(
		'laudvi_reviews',
		LAUDVI_RS_COUNTS_OPTION,
		array(
			'type'              => 'boolean',
			'sanitize_callback' => 'laudvi_rs_sanitize_credit', // the same plain on/off: anything but "on" is off
			'default'           => false,
		)
	);
}
add_action( 'admin_init', 'laudvi_rs_register_setting' );

/**
 * Settings page under Settings.
 */
function laudvi_rs_add_settings_page() {
	add_options_page( __( 'Laudvi Reviews', 'laudvi-reviews' ), __( 'Laudvi Reviews', 'laudvi-reviews' ), 'manage_options', 'laudvi-reviews', 'laudvi_rs_settings_page' );
}
add_action( 'admin_menu', 'laudvi_rs_add_settings_page' );

/**
 * Settings page markup.
 */
function laudvi_rs_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	?>
	<div class="wrap">
		<h1><?php echo esc_html( get_admin_page_title() ); ?></h1>
		<form action="options.php" method="post">
			<?php settings_fields( 'laudvi_reviews' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="laudvi-rs-key"><?php esc_html_e( 'Widget key', 'laudvi-reviews' ); ?></label></th>
					<td>
						<input id="laudvi-rs-key" name="<?php echo esc_attr( LAUDVI_RS_OPTION ); ?>" type="text" class="regular-text code" value="<?php echo esc_attr( get_option( LAUDVI_RS_OPTION, '' ) ); ?>" autocomplete="off" spellcheck="false" />
						<p class="description"><?php esc_html_e( 'Copy it from your Laudvi account: Settings → Website widget. The key is public; it only identifies which reviews to show.', 'laudvi-reviews' ); ?></p>
						<p class="description laudvi-rs-signup"><?php esc_html_e( 'No Laudvi account yet?', 'laudvi-reviews' ); ?> <a href="<?php echo esc_url( LAUDVI_RS_SIGNUP_URL ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Start a 14-day free trial at laudvi.com', 'laudvi-reviews' ); ?></a> <?php esc_html_e( '(no credit card to start). Laudvi is a paid service; the plugin itself is free.', 'laudvi-reviews' ); ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><?php esc_html_e( 'Laudvi link', 'laudvi-reviews' ); ?></th>
					<td>
						<label for="laudvi-rs-credit">
							<input id="laudvi-rs-credit" name="<?php echo esc_attr( LAUDVI_RS_CREDIT_OPTION ); ?>" type="checkbox" value="1" <?php checked( laudvi_rs_show_credit() ); ?> />
							<?php esc_html_e( 'Show a “Powered by Laudvi.com” link under the reviews', 'laudvi-reviews' ); ?>
						</label>
						<p class="description"><?php esc_html_e( 'Off by default. Only if you tick this box, a public link to www.laudvi.com is added under the reviews on your site. The widget works the same either way.', 'laudvi-reviews' ); ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><?php esc_html_e( 'Engagement counts', 'laudvi-reviews' ); ?></th>
					<td>
						<label for="laudvi-rs-counts">
							<input id="laudvi-rs-counts" name="<?php echo esc_attr( LAUDVI_RS_COUNTS_OPTION ); ?>" type="checkbox" value="1" <?php checked( laudvi_rs_count_engagement() ); ?> />
							<?php esc_html_e( 'Count how often the widget is loaded, seen and clicked', 'laudvi-reviews' ); ?>
						</label>
						<p class="description"><?php esc_html_e( 'Off by default. Only if you tick this box, each visitor’s browser sends Laudvi a short message when the widget loads, when it is on screen, and when a Google link or your contact button is clicked. No cookies, no page address and nothing that identifies the visitor; Laudvi keeps daily totals only, for up to about 13 months, and shows them in your Laudvi account.', 'laudvi-reviews' ); ?></p>
					</td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
		<p><?php esc_html_e( 'Add the "Laudvi Reviews" block, or the shortcode [laudvi_reviews], to any page.', 'laudvi-reviews' ); ?></p>
		<p><?php esc_html_e( 'Have more than one widget in Laudvi (for example a carousel for your homepage and a grid for your reviews page)? Give each block its own widget key, or use the shortcode with the key: [laudvi_reviews key="YOUR-WIDGET-KEY"]. Blocks and shortcodes without a key show the widget saved above.', 'laudvi-reviews' ); ?></p>
		<p><?php esc_html_e( 'On pages that show the widget, each visitor’s browser requests your published reviews from www.laudvi.com. Choose which reviews appear, and turn publishing on or off, in your Laudvi account.', 'laudvi-reviews' ); ?></p>
	</div>
	<?php
}

/**
 * "Settings" link on the Plugins screen.
 *
 * @param array $links Action links.
 * @return array
 */
function laudvi_rs_action_links( $links ) {
	array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=laudvi-reviews' ) ) . '">' . esc_html__( 'Settings', 'laudvi-reviews' ) . '</a>' );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'laudvi_rs_action_links' );
