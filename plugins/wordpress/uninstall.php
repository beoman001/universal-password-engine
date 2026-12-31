<?php
/**
 * Cleanup plugin options when uninstalled from WordPress.
 *
 * @package Universal_Password_Engine
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'upe_policy_settings' );
