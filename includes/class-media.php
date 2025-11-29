<?php
namespace Dox2TA\DotaMessenger;

if (!defined('ABSPATH')) { exit; }

class Media {
    public function register() {
        add_action('rest_api_init', [$this, 'register_routes']);
    }

    public function register_routes() {
        register_rest_route('dox2ta-dm/v1', '/img', [
            'methods' => 'GET',
            'callback' => [$this, 'proxy_image'],
            'permission_callback' => '__return_true',
            'args' => [
                'url' => [ 'required' => true, 'type' => 'string' ],
            ],
        ]);
    }

    public function proxy_image(\WP_REST_Request $req) {
        $url = esc_url_raw($req->get_param('url'));
        if (!$url) {
            return new \WP_Error('bad_request', 'Missing url', ['status' => 400]);
        }
        // Whitelist hosts
        $host = wp_parse_url($url, PHP_URL_HOST);
        $allowed = [
            'cdn.cloudflare.steamstatic.com',
            'steamcdn-a.akamaihd.net',
            'www.dota2.com',
            'dota2.com',
            'api.opendota.com',
        ];
        if (!in_array($host, $allowed, true)) {
            return new \WP_Error('forbidden', 'Host not allowed', ['status' => 403]);
        }
        $resp = wp_remote_get($url, [ 'timeout' => 10 ]);
        if (is_wp_error($resp)) {
            return new \WP_Error('bad_gateway', 'Fetch failed', ['status' => 502]);
        }
        $code = wp_remote_retrieve_response_code($resp);
        $body = wp_remote_retrieve_body($resp);
        $ctype = wp_remote_retrieve_header($resp, 'content-type');
        if (!$ctype) { $ctype = 'image/png'; }
        status_header($code ?: 200);
        header('Content-Type: ' . $ctype);
        header('Cache-Control: public, max-age=604800');
        header('Access-Control-Allow-Origin: *');
        echo $body;
        exit;
    }
}
