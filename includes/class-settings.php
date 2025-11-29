<?php
namespace Dox2TA\DotaMessenger;

if (!defined('ABSPATH')) { exit; }

class Settings {
    public function register() {
        add_action('admin_init', [$this, 'register_settings']);
        add_action('admin_menu', [$this, 'menu']);
    }

    public function register_settings() {
        register_setting('dox2ta_dm', 'dox2ta_dm_moderation_enabled', ['type' => 'boolean', 'default' => false]);
        register_setting('dox2ta_dm', 'dox2ta_dm_openrouter_key', ['type' => 'string', 'default' => '']);
        register_setting('dox2ta_dm', 'dox2ta_dm_openrouter_model', ['type' => 'string', 'default' => 'meta-llama/llama-guard-3-8b']);
    }

    public function menu() {
        add_submenu_page(
            'edit.php?post_type=' . PostType::TYPE,
            __('تنظیمات', 'dox2ta-dota-messenger'),
            __('تنظیمات', 'dox2ta-dota-messenger'),
            'manage_options',
            'dox2ta-dm',
            [$this, 'render_page']
        );
    }

    public function render_page() {
        ?>
        <div class="wrap">
            <h1><?php echo esc_html__('Dota Messenger Settings', 'dox2ta-dota-messenger'); ?></h1>
            <form method="post" action="options.php">
                <?php settings_fields('dox2ta_dm'); ?>
                <table class="form-table" role="presentation">
                    <tr>
                        <th scope="row"><?php esc_html_e('فعال‌سازی فیلتر AI', 'dox2ta-dota-messenger'); ?></th>
                        <td>
                            <label>
                                <input type="checkbox" name="dox2ta_dm_moderation_enabled" value="1" <?php checked((bool) get_option('dox2ta_dm_moderation_enabled', false)); ?> />
                                <?php esc_html_e('در صورت فعال بودن، پیام‌ها قبل از ثبت بررسی می‌شوند.', 'dox2ta-dota-messenger'); ?>
                            </label>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><?php esc_html_e('OpenRouter API Key', 'dox2ta-dota-messenger'); ?></th>
                        <td>
                            <input type="text" style="width:420px" name="dox2ta_dm_openrouter_key" value="<?php echo esc_attr(get_option('dox2ta_dm_openrouter_key', '')); ?>" />
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><?php esc_html_e('Moderation Model', 'dox2ta-dota-messenger'); ?></th>
                        <td>
                            <input type="text" style="width:420px" name="dox2ta_dm_openrouter_model" value="<?php echo esc_attr(get_option('dox2ta_dm_openrouter_model', 'meta-llama/llama-guard-3-8b')); ?>" />
                        </td>
                    </tr>
                </table>
                <?php submit_button(); ?>
            </form>
        </div>
        <?php
    }
}
