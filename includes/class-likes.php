<?php
namespace Dox2TA\DotaMessenger;

if (!defined('ABSPATH')) { exit; }

class Likes {
    public function register() {
        add_action('rest_api_init', [$this, 'register_routes']);
    }

    public function register_routes() {
        register_rest_route('dox2ta-dm/v1', '/like', [
            'methods' => 'POST',
            'callback' => [$this, 'toggle_like'],
            'permission_callback' => '__return_true',
        ]);
        register_rest_route('dox2ta-dm/v1', '/set-like', [
            'methods' => 'POST',
            'callback' => [$this, 'set_like_count'],
            'permission_callback' => function(){ return current_user_can('manage_options'); },
        ]);
        // New vote (up/down) endpoints
        register_rest_route('dox2ta-dm/v1', '/vote', [
            'methods' => 'POST',
            'callback' => [$this, 'vote'],
            'permission_callback' => '__return_true',
        ]);
        register_rest_route('dox2ta-dm/v1', '/set-score', [
            'methods' => 'POST',
            'callback' => [$this, 'set_score'],
            'permission_callback' => function(){ return current_user_can('manage_options'); },
        ]);
    }

    public function toggle_like($request) {
        $post_id = intval($request->get_param('post_id'));
        if (!$post_id) {
            return new \WP_Error('invalid_post', 'Invalid post ID', ['status' => 400]);
        }

        $user_ip = $this->get_user_ip();
        $likes = (int) get_post_meta($post_id, '_dox2ta_dm_likes_count', true) ?: 0;
        $liked_ips = get_post_meta($post_id, '_dox2ta_dm_liked_ips', true) ?: [];

        if (!is_array($liked_ips)) {
            $liked_ips = [];
        }

        $is_liked = in_array($user_ip, $liked_ips, true);

        if ($is_liked) {
            $liked_ips = array_filter($liked_ips, function ($ip) use ($user_ip) {
                return $ip !== $user_ip;
            });
            $likes = max(0, $likes - 1);
        } else {
            $liked_ips[] = $user_ip;
            $likes++;
        }

        update_post_meta($post_id, '_dox2ta_dm_likes_count', $likes);
        update_post_meta($post_id, '_dox2ta_dm_liked_ips', $liked_ips);

        return [
            'post_id' => $post_id,
            'count' => $likes,
            'liked' => !$is_liked,
        ];
    }

    private function get_user_ip() {
        if (!empty($_SERVER['HTTP_CLIENT_IP'])) {
            $ip = $_SERVER['HTTP_CLIENT_IP'];
        } elseif (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
            $ip = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'])[0];
        } else {
            $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
        }
        return sanitize_text_field($ip);
    }

    public function set_like_count($request) {
        $post_id = intval($request->get_param('post_id'));
        $count = max(0, intval($request->get_param('count')));
        if (!$post_id) {
            return new \WP_Error('invalid_post', 'Invalid post ID', ['status' => 400]);
        }
        update_post_meta($post_id, '_dox2ta_dm_likes_count', $count);
        return [ 'post_id' => $post_id, 'count' => $count ];
    }

    // --- Up/Down vote ---
    public function vote($request) {
        $post_id = intval($request->get_param('post_id'));
        $value = intval($request->get_param('value')); // +1 or -1
        if (!$post_id || !in_array($value, [1, -1], true)) {
            return new \WP_Error('bad_request', 'Invalid params', ['status' => 400]);
        }
        $ip = $this->get_user_ip();
        $score = (int) get_post_meta($post_id, '_dox2ta_dm_score', true);
        $map = get_post_meta($post_id, '_dox2ta_dm_votes', true);
        if (!is_array($map)) $map = [];
        $prev = isset($map[$ip]) ? intval($map[$ip]) : 0; // 0, 1, -1
        if ($prev === $value) {
            // toggle off
            $score -= $prev;
            unset($map[$ip]);
            $new = 0;
        } else {
            $score = $score - $prev + $value;
            $map[$ip] = $value;
            $new = $value;
        }
        update_post_meta($post_id, '_dox2ta_dm_score', $score);
        update_post_meta($post_id, '_dox2ta_dm_votes', $map);
        return [ 'post_id' => $post_id, 'score' => $score, 'value' => $new ];
    }

    public function set_score($request) {
        $post_id = intval($request->get_param('post_id'));
        $score = intval($request->get_param('score'));
        if (!$post_id) {
            return new \WP_Error('invalid_post', 'Invalid post ID', ['status' => 400]);
        }
        update_post_meta($post_id, '_dox2ta_dm_score', $score);
        return [ 'post_id' => $post_id, 'score' => $score ];
    }
}
