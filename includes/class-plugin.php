<?php
namespace Dox2TA\DotaMessenger;

if (!defined('ABSPATH')) { exit; }

class Plugin {
    public function init() {
        // CPT
        (new PostType())->register();
        // REST
        add_action('rest_api_init', [new Rest(), 'register_routes']);
        // Likes
        (new Likes())->register();
        // Media (image proxy for CORS-safe images)
        (new Media())->register();
        // Shortcode
        (new Shortcode())->register();
        // Settings
        (new Settings())->register();
        // Admin (columns, modal)
        if (is_admin()) {
            (new Admin())->register();
            (new Help())->register();
        }
        // Template
        (new Template())->register();
        // Assets
        add_action('wp_enqueue_scripts', [$this, 'enqueue_assets']);
    }

    public function enqueue_assets() {
        wp_register_style('dox2ta-dm-frontend', DOX2TA_DM_URL . 'assets/css/frontend.css', [], DOX2TA_DM_VERSION);
        wp_register_script('dox2ta-dm-frontend', DOX2TA_DM_URL . 'assets/js/frontend.js', ['wp-i18n'], DOX2TA_DM_VERSION, true);
        wp_localize_script('dox2ta-dm-frontend', 'Dox2TADotaMessenger', [
            'rest' => [
                'root' => esc_url_raw(rest_url('dox2ta-dm/v1/')),
                'nonce' => wp_create_nonce('wp_rest'),
            ],
            'i18n' => [
                'placeholder_name' => __('نام شما', 'dox2ta-dota-messenger'),
                'placeholder_message' => __('متن پیام...', 'dox2ta-dota-messenger'),
                'search_hero' => __('جستجوی هیرو...', 'dox2ta-dota-messenger'),
                'submit' => __('ارسال پیام', 'dox2ta-dota-messenger'),
                'moderation_blocked' => __('پیام شما دارای محتوای نامناسب است.', 'dox2ta-dota-messenger'),
                'error_generic' => __('خطا رخ داد. دوباره تلاش کنید.', 'dox2ta-dota-messenger'),
            ]
        ]);

        if (is_singular(PostType::TYPE)) {
            wp_enqueue_style('dox2ta-dm-frontend');
            wp_enqueue_script('dox2ta-dm-frontend');
        }
    }
}
