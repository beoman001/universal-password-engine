<?php
/**
 * Admin settings screen for Universal Password Engine.
 *
 * @package Universal_Password_Engine
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class UPE_Admin {

	/** @var UPE_Settings */
	private $settings;

	/**
	 * Constructor.
	 *
	 * @param UPE_Settings $settings Settings instance.
	 */
	public function __construct( UPE_Settings $settings ) {
		$this->settings = $settings;
	}

	/**
	 * Register admin hooks.
	 */
	public function register_hooks() {
		add_action( 'admin_menu', array( $this, 'add_settings_page' ) );
	}

	/**
	 * Add Settings -> Universal Password Engine submenu.
	 */
	public function add_settings_page() {
		add_options_page(
			esc_html__( 'Universal Password Engine', 'universal-password-engine' ),
			esc_html__( 'Password Engine', 'universal-password-engine' ),
			'manage_options',
			'universal-password-engine',
			array( $this, 'render_settings_page' )
		);
	}

	/**
	 * Render admin settings form with strict escaping and capability check.
	 */
	public function render_settings_page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You do not have permission to access this page.', 'universal-password-engine' ) );
		}

		$opts = $this->settings->get_all();
		$key  = UPE_Settings::OPTION_KEY;
		?>
		<div class="wrap">
			<h1><?php echo esc_html__( 'Universal Password Engine', 'universal-password-engine' ); ?></h1>
			<p>
				<?php echo esc_html__( 'Privacy-first local password-quality evaluation powered by the bundled Universal Password Engine core. Zero external API calls. Zero password storage.', 'universal-password-engine' ); ?>
			</p>

			<div class="notice notice-info inline">
				<p>
					<strong><?php echo esc_html__( 'Security notice:', 'universal-password-engine' ); ?></strong>
					<?php echo esc_html__( 'Client-side feedback improves user experience but can be bypassed by direct requests. Always enforce account security server-side (WordPress hashes passwords automatically via wp_hash_password; consider enabling MFA and rate limiting).', 'universal-password-engine' ); ?>
				</p>
			</div>

			<form method="post" action="options.php">
				<?php settings_fields( 'upe_settings_group' ); ?>

				<table class="form-table" role="presentation">
					<tr>
						<th scope="row"><label for="upe_preset"><?php echo esc_html__( 'Policy Preset', 'universal-password-engine' ); ?></label></th>
						<td>
							<select id="upe_preset" name="<?php echo esc_attr( $key . '[preset]' ); ?>">
								<?php foreach ( UPE_Settings::ALLOWED_PRESETS as $preset ) : ?>
									<option value="<?php echo esc_attr( $preset ); ?>" <?php selected( $opts['preset'], $preset ); ?>>
										<?php echo esc_html( $preset ); ?>
									</option>
								<?php endforeach; ?>
							</select>
						</td>
					</tr>

					<tr>
						<th scope="row"><label for="upe_mode"><?php echo esc_html__( 'Evaluation Mode', 'universal-password-engine' ); ?></label></th>
						<td>
							<select id="upe_mode" name="<?php echo esc_attr( $key . '[mode]' ); ?>">
								<option value="strict" <?php selected( $opts['mode'], 'strict' ); ?>><?php echo esc_html__( 'Strict (enforce selected character rules)', 'universal-password-engine' ); ?></option>
								<option value="smart" <?php selected( $opts['mode'], 'smart' ); ?>><?php echo esc_html__( 'Smart Mode (prioritize length, passphrases & quality)', 'universal-password-engine' ); ?></option>
							</select>
						</td>
					</tr>

					<tr>
						<th scope="row"><label for="upe_min_length"><?php echo esc_html__( 'Minimum Length', 'universal-password-engine' ); ?></label></th>
						<td>
							<input id="upe_min_length" type="number" min="1" max="256" name="<?php echo esc_attr( $key . '[min_length]' ); ?>" value="<?php echo esc_attr( (string) $opts['min_length'] ); ?>" />
						</td>
					</tr>

					<tr>
						<th scope="row"><label for="upe_max_length"><?php echo esc_html__( 'Maximum Length', 'universal-password-engine' ); ?></label></th>
						<td>
							<input id="upe_max_length" type="number" min="1" max="1024" name="<?php echo esc_attr( $key . '[max_length]' ); ?>" value="<?php echo esc_attr( (string) $opts['max_length'] ); ?>" />
						</td>
					</tr>

					<tr>
						<th scope="row"><label for="upe_min_score"><?php echo esc_html__( 'Minimum Strength Threshold (0–4)', 'universal-password-engine' ); ?></label></th>
						<td>
							<select id="upe_min_score" name="<?php echo esc_attr( $key . '[min_score]' ); ?>">
								<option value="0" <?php selected( (int) $opts['min_score'], 0 ); ?>>0 — <?php echo esc_html__( 'Very weak', 'universal-password-engine' ); ?></option>
								<option value="1" <?php selected( (int) $opts['min_score'], 1 ); ?>>1 — <?php echo esc_html__( 'Weak', 'universal-password-engine' ); ?></option>
								<option value="2" <?php selected( (int) $opts['min_score'], 2 ); ?>>2 — <?php echo esc_html__( 'Fair', 'universal-password-engine' ); ?></option>
								<option value="3" <?php selected( (int) $opts['min_score'], 3 ); ?>>3 — <?php echo esc_html__( 'Strong', 'universal-password-engine' ); ?></option>
								<option value="4" <?php selected( (int) $opts['min_score'], 4 ); ?>>4 — <?php echo esc_html__( 'Very strong', 'universal-password-engine' ); ?></option>
							</select>
							<p class="description"><?php echo esc_html__( 'Qualitative rating derived from local pattern estimation, not a scientifically exact percentage.', 'universal-password-engine' ); ?></p>
						</td>
					</tr>

					<tr>
						<th scope="row"><?php echo esc_html__( 'Character Rules (Strict Mode)', 'universal-password-engine' ); ?></th>
						<td>
							<fieldset>
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[require_uppercase]' ); ?>" value="1" <?php checked( ! empty( $opts['require_uppercase'] ) ); ?> /> <?php echo esc_html__( 'Require uppercase letter', 'universal-password-engine' ); ?></label><br />
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[require_lowercase]' ); ?>" value="1" <?php checked( ! empty( $opts['require_lowercase'] ) ); ?> /> <?php echo esc_html__( 'Require lowercase letter', 'universal-password-engine' ); ?></label><br />
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[require_numbers]' ); ?>" value="1" <?php checked( ! empty( $opts['require_numbers'] ) ); ?> /> <?php echo esc_html__( 'Require number', 'universal-password-engine' ); ?></label><br />
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[require_special_chars]' ); ?>" value="1" <?php checked( ! empty( $opts['require_special_chars'] ) ); ?> /> <?php echo esc_html__( 'Require special character', 'universal-password-engine' ); ?></label><br />
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[allow_spaces]' ); ?>" value="1" <?php checked( ! empty( $opts['allow_spaces'] ) ); ?> /> <?php echo esc_html__( 'Allow spaces (recommended for passphrases)', 'universal-password-engine' ); ?></label>
							</fieldset>
						</td>
					</tr>

					<tr>
						<th scope="row"><?php echo esc_html__( 'Quality & Pattern Checks', 'universal-password-engine' ); ?></th>
						<td>
							<fieldset>
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[check_common_passwords]' ); ?>" value="1" <?php checked( ! empty( $opts['check_common_passwords'] ) ); ?> /> <?php echo esc_html__( 'Reject common passwords', 'universal-password-engine' ); ?></label><br />
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[check_repeated_chars]' ); ?>" value="1" <?php checked( ! empty( $opts['check_repeated_chars'] ) ); ?> /> <?php echo esc_html__( 'Detect repeated characters', 'universal-password-engine' ); ?></label><br />
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[check_sequential_pattern]' ); ?>" value="1" <?php checked( ! empty( $opts['check_sequential_pattern'] ) ); ?> /> <?php echo esc_html__( 'Detect sequential & keyboard patterns', 'universal-password-engine' ); ?></label>
							</fieldset>
						</td>
					</tr>

					<tr>
						<th scope="row"><?php echo esc_html__( 'Behavior & Integration', 'universal-password-engine' ); ?></th>
						<td>
							<fieldset>
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[attach_wp_forms]' ); ?>" value="1" <?php checked( ! empty( $opts['attach_wp_forms'] ) ); ?> /> <?php echo esc_html__( 'Attach feedback to WordPress password reset form (#pass1)', 'universal-password-engine' ); ?></label><br />
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[prevent_submit]' ); ?>" value="1" <?php checked( ! empty( $opts['prevent_submit'] ) ); ?> /> <?php echo esc_html__( 'Prevent form submission until policy is met', 'universal-password-engine' ); ?></label><br />
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[show_requirements]' ); ?>" value="1" <?php checked( ! empty( $opts['show_requirements'] ) ); ?> /> <?php echo esc_html__( 'Display requirements checklist', 'universal-password-engine' ); ?></label><br />
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[show_suggestions]' ); ?>" value="1" <?php checked( ! empty( $opts['show_suggestions'] ) ); ?> /> <?php echo esc_html__( 'Display improvement suggestions', 'universal-password-engine' ); ?></label><br />
								<label><input type="checkbox" name="<?php echo esc_attr( $key . '[server_min_length_check]' ); ?>" value="1" <?php checked( ! empty( $opts['server_min_length_check'] ) ); ?> /> <?php echo esc_html__( 'Enable lightweight server-side length/space check on password reset', 'universal-password-engine' ); ?></label>
							</fieldset>
						</td>
					</tr>
				</table>

				<?php submit_button( esc_html__( 'Save Password Policy', 'universal-password-engine' ) ); ?>
			</form>

			<hr />
			<h2><?php echo esc_html__( 'Shortcode Usage', 'universal-password-engine' ); ?></h2>
			<p><?php echo esc_html__( 'Embed the framework-independent Web Component inside any page or post:', 'universal-password-engine' ); ?></p>
			<pre><code>[universal_password_field label="Create password" preset="SMART" min_length="12"]</code></pre>
			<p><?php echo esc_html__( 'Supported attributes: label, name, placeholder, preset (BASIC|STANDARD|ADVANCED|SMART), mode (strict|smart), min_length, min_score, required (true|false), show_requirements (true|false), show_suggestions (true|false).', 'universal-password-engine' ); ?></p>
		</div>
		<?php
	}
}
