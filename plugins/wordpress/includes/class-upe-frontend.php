<?php
/**
 * Frontend asset loading and shortcode handler for Universal Password Engine.
 *
 * @package Universal_Password_Engine
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class UPE_Frontend {

	/** @var UPE_Settings */
	private $settings;

	/** @var bool */
	private $form_assets_enqueued = false;

	/** @var bool */
	private $shortcode_assets_enqueued = false;

	/**
	 * Constructor.
	 *
	 * @param UPE_Settings $settings Settings instance.
	 */
	public function __construct( UPE_Settings $settings ) {
		$this->settings = $settings;
	}

	/**
	 * Register frontend hooks and shortcode.
	 */
	public function register_hooks() {
		add_shortcode( 'universal_password_field', array( $this, 'render_shortcode' ) );
		add_action( 'login_enqueue_scripts', array( $this, 'maybe_enqueue_for_login_forms' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'register_assets' ) );
	}

	/**
	 * Register local bundled assets (zero CDN or external API calls).
	 */
	public function register_assets() {
		wp_register_style(
			'upe-wp-style',
			UPE_PLUGIN_URL . 'assets/css/upe-wp.css',
			array(),
			UPE_VERSION
		);
		wp_register_script(
			'upe-engine',
			UPE_PLUGIN_URL . 'assets/js/upe-engine.js',
			array(),
			UPE_VERSION,
			true
		);
		wp_register_script(
			'upe-web-component',
			UPE_PLUGIN_URL . 'assets/js/upe-web-component.js',
			array(),
			UPE_VERSION,
			true
		);
		wp_register_script(
			'upe-wp-init',
			UPE_PLUGIN_URL . 'assets/js/upe-wp-init.js',
			array( 'upe-engine' ),
			UPE_VERSION,
			true
		);
	}

	/**
	 * Enqueue SDK bundle for WordPress forms (#pass1, .upe-attach) without loading the Web Component redundantly.
	 */
	public function enqueue_form_assets() {
		if ( $this->form_assets_enqueued ) {
			return;
		}
		$this->register_assets();

		$opts = $this->settings->get_all();
		wp_enqueue_style( 'upe-wp-style' );
		wp_enqueue_script( 'upe-engine' );
		wp_enqueue_script( 'upe-wp-init' );

		wp_localize_script(
			'upe-wp-init',
			'upeWpConfig',
			array(
				'policy'           => $this->settings->get_js_policy(),
				'preventSubmit'    => ! empty( $opts['prevent_submit'] ),
				'attachWpForms'    => ! empty( $opts['attach_wp_forms'] ),
				'showRequirements' => ! empty( $opts['show_requirements'] ),
				'showSuggestions'  => ! empty( $opts['show_suggestions'] ),
			)
		);

		$this->form_assets_enqueued = true;
	}

	/**
	 * Enqueue Web Component bundle only when [universal_password_field] shortcode is rendered.
	 */
	public function enqueue_shortcode_assets() {
		if ( $this->shortcode_assets_enqueued ) {
			return;
		}
		$this->register_assets();
		wp_enqueue_style( 'upe-wp-style' );
		wp_enqueue_script( 'upe-web-component' );
		$this->shortcode_assets_enqueued = true;
	}

	/**
	 * Attach only when enabled in plugin settings.
	 */
	public function maybe_enqueue_for_login_forms() {
		$opts = $this->settings->get_all();
		if ( empty( $opts['attach_wp_forms'] ) ) {
			return;
		}
		$this->enqueue_form_assets();
	}

	/**
	 * Render [universal_password_field] shortcode using the framework-independent Web Component.
	 *
	 * @param array<string, string>|string $atts Shortcode attributes.
	 * @return string Escaped HTML markup.
	 */
	public function render_shortcode( $atts ) {
		$opts = $this->settings->get_all();
		$this->enqueue_shortcode_assets();

		$parsed = shortcode_atts(
			array(
				'label'             => __( 'Password', 'universal-password-engine' ),
				'name'              => 'password',
				'placeholder'       => __( 'Enter a strong password', 'universal-password-engine' ),
				'preset'            => (string) $opts['preset'],
				'mode'              => (string) $opts['mode'],
				'min_length'        => (string) $opts['min_length'],
				'max_length'        => (string) $opts['max_length'],
				'min_score'         => (string) $opts['min_score'],
				'required'          => 'true',
				'show_requirements' => ! empty( $opts['show_requirements'] ) ? 'true' : 'false',
				'show_suggestions'  => ! empty( $opts['show_suggestions'] ) ? 'true' : 'false',
			),
			is_array( $atts ) ? $atts : array(),
			'universal_password_field'
		);

		$preset = strtoupper( sanitize_text_field( $parsed['preset'] ) );
		if ( ! in_array( $preset, UPE_Settings::ALLOWED_PRESETS, true ) ) {
			$preset = 'STANDARD';
		}

		$mode = strtolower( sanitize_text_field( $parsed['mode'] ) );
		if ( ! in_array( $mode, UPE_Settings::ALLOWED_MODES, true ) ) {
			$mode = ( 'SMART' === $preset ) ? 'smart' : 'strict';
		}

		$attrs = array(
			'label="' . esc_attr( $parsed['label'] ) . '"',
			'name="' . esc_attr( sanitize_key( $parsed['name'] ) ) . '"',
			'placeholder="' . esc_attr( $parsed['placeholder'] ) . '"',
			'preset="' . esc_attr( $preset ) . '"',
			'mode="' . esc_attr( $mode ) . '"',
			'min-length="' . esc_attr( (string) max( 1, min( 256, absint( $parsed['min_length'] ) ) ) ) . '"',
			'max-length="' . esc_attr( (string) max( 1, min( 1024, absint( $parsed['max_length'] ) ) ) ) . '"',
			'min-score="' . esc_attr( (string) max( 0, min( 4, absint( $parsed['min_score'] ) ) ) ) . '"',
			'show-requirements="' . esc_attr( 'false' === strtolower( $parsed['show_requirements'] ) ? 'false' : 'true' ) . '"',
			'show-suggestions="' . esc_attr( 'false' === strtolower( $parsed['show_suggestions'] ) ? 'false' : 'true' ) . '"',
		);

		if ( 'false' !== strtolower( $parsed['required'] ) ) {
			$attrs[] = 'required';
		}

		return '<div class="upe-wp-shortcode-wrap"><upe-password-field ' . implode( ' ', $attrs ) . '></upe-password-field></div>';
	}
}
