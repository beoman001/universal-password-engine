<?php
/**
 * Settings storage and strict sanitization for Universal Password Engine.
 *
 * @package Universal_Password_Engine
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class UPE_Settings {

	const OPTION_KEY = 'upe_policy_settings';

	const ALLOWED_PRESETS = array( 'BASIC', 'STANDARD', 'ADVANCED', 'SMART' );
	const ALLOWED_MODES   = array( 'strict', 'smart' );

	/**
	 * Register settings hooks.
	 */
	public function register_hooks() {
		add_action( 'admin_init', array( $this, 'register_settings' ) );
		add_filter( 'registration_errors', array( $this, 'maybe_enforce_min_length_server_side' ), 10, 3 );
		add_action( 'validate_password_reset', array( $this, 'maybe_enforce_reset_server_side' ), 10, 2 );
	}

	/**
	 * Default configuration values.
	 *
	 * @return array<string, mixed>
	 */
	public static function get_defaults() {
		return array(
			'preset'                   => 'STANDARD',
			'mode'                     => 'strict',
			'min_length'               => 10,
			'max_length'               => 128,
			'require_uppercase'        => 1,
			'require_lowercase'        => 1,
			'require_numbers'          => 1,
			'require_special_chars'    => 0,
			'allow_spaces'             => 1,
			'check_common_passwords'   => 1,
			'check_repeated_chars'     => 1,
			'check_sequential_pattern' => 1,
			'min_score'                => 2,
			'prevent_submit'           => 1,
			'attach_wp_forms'          => 1,
			'show_requirements'        => 1,
			'show_suggestions'         => 1,
			'server_min_length_check'  => 1,
		);
	}

	/**
	 * Register option with strict sanitization callback.
	 */
	public function register_settings() {
		register_setting(
			'upe_settings_group',
			self::OPTION_KEY,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( $this, 'sanitize_settings' ),
				'default'           => self::get_defaults(),
			)
		);
	}

	/**
	 * Retrieve merged policy options.
	 *
	 * @return array<string, mixed>
	 */
	public function get_all() {
		$stored = get_option( self::OPTION_KEY, array() );
		if ( ! is_array( $stored ) ) {
			$stored = array();
		}
		return wp_parse_args( $stored, self::get_defaults() );
	}

	/**
	 * Convert WordPress settings into the JS core PasswordPolicy schema.
	 *
	 * @return array<string, mixed>
	 */
	public function get_js_policy() {
		$opts = $this->get_all();
		return array(
			'preset'                  => $opts['preset'],
			'mode'                    => $opts['mode'],
			'minLength'               => (int) $opts['min_length'],
			'maxLength'               => (int) $opts['max_length'],
			'requireUppercase'        => ! empty( $opts['require_uppercase'] ),
			'requireLowercase'        => ! empty( $opts['require_lowercase'] ),
			'requireNumbers'          => ! empty( $opts['require_numbers'] ),
			'requireSpecialChars'     => ! empty( $opts['require_special_chars'] ),
			'allowSpaces'             => ! empty( $opts['allow_spaces'] ),
			'checkCommonPasswords'    => ! empty( $opts['check_common_passwords'] ),
			'checkRepeatedCharacters' => ! empty( $opts['check_repeated_chars'] ),
			'checkSequentialPatterns' => ! empty( $opts['check_sequential_pattern'] ),
			'minScore'                => (int) $opts['min_score'],
		);
	}

	/**
	 * Sanitize incoming settings payload.
	 *
	 * @param mixed $input Raw POST input.
	 * @return array<string, mixed>
	 */
	public function sanitize_settings( $input ) {
		$defaults = self::get_defaults();
		if ( ! is_array( $input ) ) {
			return $defaults;
		}

		$preset = isset( $input['preset'] ) ? strtoupper( sanitize_text_field( wp_unslash( $input['preset'] ) ) ) : $defaults['preset'];
		if ( ! in_array( $preset, self::ALLOWED_PRESETS, true ) ) {
			$preset = 'STANDARD';
		}

		$mode = isset( $input['mode'] ) ? strtolower( sanitize_text_field( wp_unslash( $input['mode'] ) ) ) : $defaults['mode'];
		if ( ! in_array( $mode, self::ALLOWED_MODES, true ) ) {
			$mode = ( 'SMART' === $preset ) ? 'smart' : 'strict';
		}

		$min_length = isset( $input['min_length'] ) ? absint( $input['min_length'] ) : $defaults['min_length'];
		$min_length = max( 1, min( 256, $min_length ) );

		$max_length = isset( $input['max_length'] ) ? absint( $input['max_length'] ) : $defaults['max_length'];
		$max_length = max( $min_length, min( 1024, $max_length ) );

		$min_score = isset( $input['min_score'] ) ? absint( $input['min_score'] ) : $defaults['min_score'];
		$min_score = max( 0, min( 4, $min_score ) );

		return array(
			'preset'                   => $preset,
			'mode'                     => $mode,
			'min_length'               => $min_length,
			'max_length'               => $max_length,
			'require_uppercase'        => ! empty( $input['require_uppercase'] ) ? 1 : 0,
			'require_lowercase'        => ! empty( $input['require_lowercase'] ) ? 1 : 0,
			'require_numbers'          => ! empty( $input['require_numbers'] ) ? 1 : 0,
			'require_special_chars'    => ! empty( $input['require_special_chars'] ) ? 1 : 0,
			'allow_spaces'             => ! empty( $input['allow_spaces'] ) ? 1 : 0,
			'check_common_passwords'   => ! empty( $input['check_common_passwords'] ) ? 1 : 0,
			'check_repeated_chars'     => ! empty( $input['check_repeated_chars'] ) ? 1 : 0,
			'check_sequential_pattern' => ! empty( $input['check_sequential_pattern'] ) ? 1 : 0,
			'min_score'                => $min_score,
			'prevent_submit'           => ! empty( $input['prevent_submit'] ) ? 1 : 0,
			'attach_wp_forms'          => ! empty( $input['attach_wp_forms'] ) ? 1 : 0,
			'show_requirements'        => ! empty( $input['show_requirements'] ) ? 1 : 0,
			'show_suggestions'         => ! empty( $input['show_suggestions'] ) ? 1 : 0,
			'server_min_length_check'  => ! empty( $input['server_min_length_check'] ) ? 1 : 0,
		);
	}

	/**
	 * Lightweight server-side length & space guard for password reset forms.
	 * Does NOT store, log, or transmit the password.
	 *
	 * @param WP_Error         $errors Error object.
	 * @param WP_User|WP_Error $user   User object.
	 */
	public function maybe_enforce_reset_server_side( $errors, $user ) {
		unset( $user );
		$opts = $this->get_all();
		if ( empty( $opts['server_min_length_check'] ) ) {
			return;
		}
		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- WordPress verifies reset nonce before firing validate_password_reset.
		if ( ! isset( $_POST['pass1'] ) || ! is_string( $_POST['pass1'] ) ) {
			return;
		}
		// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized,WordPress.Security.NonceVerification.Missing -- Never mutate passwords with sanitize_text_field; read transiently for length check only.
		$candidate = wp_unslash( $_POST['pass1'] );
		$len       = function_exists( 'mb_strlen' ) ? mb_strlen( $candidate, 'UTF-8' ) : strlen( $candidate );
		if ( $len > 0 && $len < (int) $opts['min_length'] ) {
			$errors->add(
				'upe_password_too_short',
				sprintf(
					/* translators: %d: minimum password length */
					esc_html__( 'Password must be at least %d characters long.', 'universal-password-engine' ),
					(int) $opts['min_length']
				)
			);
		}
		if ( $len > (int) $opts['max_length'] ) {
			$errors->add(
				'upe_password_too_long',
				sprintf(
					/* translators: %d: maximum password length */
					esc_html__( 'Password must not exceed %d characters.', 'universal-password-engine' ),
					(int) $opts['max_length']
				)
			);
		}
		if ( false !== strpos( $candidate, "\0" ) ) {
			$errors->add(
				'upe_password_null_byte',
				esc_html__( 'Password contains invalid control characters.', 'universal-password-engine' )
			);
		}
		if ( empty( $opts['allow_spaces'] ) && preg_match( '/\p{Zs}|\s/u', $candidate ) ) {
			$errors->add(
				'upe_password_spaces_disallowed',
				esc_html__( 'Spaces are not allowed in passwords on this site.', 'universal-password-engine' )
			);
		}
		// Release transient reference immediately.
		$candidate = '';
	}

	/**
	 * Placeholder hook for custom registration password fields if present.
	 * Core WordPress registration sends a set-password link by default.
	 *
	 * @param WP_Error $errors               Registration errors.
	 * @param string   $sanitized_user_login Username.
	 * @param string   $user_email           Email.
	 * @return WP_Error
	 */
	public function maybe_enforce_min_length_server_side( $errors, $sanitized_user_login, $user_email ) {
		unset( $sanitized_user_login, $user_email );
		return $errors;
	}
}
