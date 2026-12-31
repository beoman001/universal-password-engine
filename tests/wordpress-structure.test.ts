import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const pluginDir = path.resolve(__dirname, '../plugins/wordpress');

describe('WordPress plugin structure and security checks', () => {
  const requiredFiles = [
    'universal-password-engine.php',
    'uninstall.php',
    'readme.txt',
    'includes/class-upe-settings.php',
    'includes/class-upe-admin.php',
    'includes/class-upe-frontend.php',
    'assets/js/upe-wp-init.js',
    'assets/css/upe-wp.css',
  ];

  it('contains all required WordPress plugin files', () => {
    for (const rel of requiredFiles) {
      expect(fs.existsSync(path.join(pluginDir, rel)), `Missing ${rel}`).toBe(true);
    }
  });

  it('guards every PHP file against direct access and avoids external API calls', () => {
    const phpFiles = requiredFiles.filter((f) => f.endsWith('.php'));
    for (const rel of phpFiles) {
      const content = fs.readFileSync(path.join(pluginDir, rel), 'utf8');
      if (rel === 'uninstall.php') {
        expect(content).toContain('WP_UNINSTALL_PLUGIN');
      } else {
        expect(content).toContain('ABSPATH');
      }
      expect(content).not.toMatch(/wp_remote_get|wp_remote_post|curl_init|file_get_contents\s*\(\s*['"]https?:/i);
    }
  });

  it('checks capabilities, escaping, and sanitization in admin/settings classes', () => {
    const adminPhp = fs.readFileSync(path.join(pluginDir, 'includes/class-upe-admin.php'), 'utf8');
    const settingsPhp = fs.readFileSync(path.join(pluginDir, 'includes/class-upe-settings.php'), 'utf8');
    const frontendPhp = fs.readFileSync(path.join(pluginDir, 'includes/class-upe-frontend.php'), 'utf8');

    expect(adminPhp).toContain("current_user_can( 'manage_options' )");
    expect(adminPhp).toContain('settings_fields');
    expect(adminPhp).toContain('esc_html__');
    expect(adminPhp).toContain('esc_attr');
    expect(settingsPhp).toContain('sanitize_text_field');
    expect(settingsPhp).toContain('absint');
    expect(frontendPhp).toContain('universal_password_field');
    expect(frontendPhp).toContain('esc_attr');
  });

  it('keeps wp-init script free of network and storage calls', () => {
    const initJs = fs.readFileSync(path.join(pluginDir, 'assets/js/upe-wp-init.js'), 'utf8');
    expect(initJs).not.toMatch(/\bfetch\b|XMLHttpRequest|localStorage|sessionStorage|document\.cookie|console\./);
  });
});
