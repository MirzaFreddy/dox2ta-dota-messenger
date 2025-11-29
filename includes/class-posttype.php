<?php
namespace Dox2TA\DotaMessenger;

if (!defined('ABSPATH')) { exit; }

class PostType {
    const TYPE = 'dox2ta_message';

    public function register() {
        add_action('init', function () {
            register_post_type(self::TYPE, [
                'label' => __('پیام دوتا', 'dox2ta-dota-messenger'),
                'public' => true,
                'publicly_queryable' => true,
                'exclude_from_search' => true,
                'show_ui' => true,
                'show_in_rest' => false,
                'supports' => ['title', 'editor'],
                'capability_type' => 'post',
                'menu_icon' => 'dashicons-format-status',
                'rewrite' => [ 'slug' => 'dota-message', 'with_front' => false ],
                'has_archive' => false,
            ]);
        });
    }

    public static function create($name, $message, $hero) {
        $post_id = wp_insert_post([
            'post_type' => self::TYPE,
            'post_status' => 'publish',
            'post_title' => sanitize_text_field($name),
            'post_content' => wp_kses_post($message),
        ]);
        if (!is_wp_error($post_id)) {
            update_post_meta($post_id, '_dox2ta_dm_hero', sanitize_text_field($hero));
        }
        return $post_id;
    }

    public static function latest($limit = 20) {
        $q = new \WP_Query([
            'post_type' => self::TYPE,
            'post_status' => 'publish',
            'posts_per_page' => $limit,
            'orderby' => 'date',
            'order' => 'DESC',
            'no_found_rows' => true,
        ]);
        $items = [];
        foreach ($q->posts as $p) {
            $items[] = [
                'id' => $p->ID,
                'name' => get_the_title($p),
                'message' => wp_strip_all_tags($p->post_content),
                'hero' => get_post_meta($p->ID, '_dox2ta_dm_hero', true),
                'hero_img' => get_post_meta($p->ID, '_dox2ta_dm_hero_img', true),
                'date' => get_the_date('', $p),
                'permalink' => get_permalink($p),
                'likes' => (int) get_post_meta($p->ID, '_dox2ta_dm_likes_count', true) ?: 0,
                'score' => (int) get_post_meta($p->ID, '_dox2ta_dm_score', true) ?: 0,
            ];
        }
        return $items;
    }
}
