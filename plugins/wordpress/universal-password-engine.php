<?php
/**
 * Plugin Name:       Universal Password Engine
 * Plugin URI:        https://github.com/universal-password-engine/universal-password-engine
 * Description:       Privacy-first, local-only password-quality evaluation for WordPress forms and shortcodes. No passwords are ever transmitted, logged, or stored by this plugin.
 * Version:           1.0.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            Universal Password Engine Contributors
 * License:           MIT
 * License URI:       https://opensource.org/licenses/MIT
 * Text Domain:       universal-password-engine
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'UPE_VERSION', '1.0.0' );
define( 'UPE_PLUGIN_FILE', __FILE__ );
define( 'UPE_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'UPE_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

require_once UPE_PLUGIN_DIR . 'includes/class-upe-settings.php';
require_once UPE_PLUGIN_DIR . 'includes/class-upe-admin.php';
require_once UPE_PLUGIN_DIR . 'includes/class-upe-frontend.php';

/**
 * Initialize plugin defaults on activation.
 */
function upe_activate_plugin() {
	$existing = get_option( UPE_Settings::OPTION_KEY );
	if ( false === $existing ) {
		add_option( UPE_Settings::OPTION_KEY, UPE_Settings::get_defaults(), '', 'no' );
	}
}
register_activation_hook( __FILE__, 'upe_activate_plugin' );

/**
 * Bootstrap plugin classes.
 */
function upe_bootstrap_plugin() {
	$settings = new UPE_Settings();
	$settings->register_hooks();

	if ( is_admin() ) {
		$admin = new UPE_Admin( $settings );
		$admin->register_hooks();
	}

	$frontend = new UPE_Frontend( $settings );
	$frontend->register_hooks();
}
add_action( 'plugins_loaded', 'upe_bootstrap_plugin' );
