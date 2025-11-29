<?php
/**
 * Plugin Name: Dox2TA Dota Messenger
 * Description: فرم ارسال پیام با انتخاب هیروهای Dota 2 + اسلایدر پیام‌های اخیر. شورت‌کد: [dox2ta_messages]
 * Version: 1.0.1
 * Author: MirzaFreddy
 * Text Domain: dox2ta-dota-messenger
 */

if (!defined('ABSPATH')) { exit; }

// PSR-4 like autoloader for this plugin only
spl_autoload_register(function ($class) {
    $prefix = 'Dox2TA\\DotaMessenger\\';
    $base_dir = __DIR__ . '/includes/';
    $len = strlen($prefix);
    if (strncmp($prefix, $class, $len) !== 0) {
        return;
    }
    $relative_class = substr($class, $len);
    // Map namespace separators to dashes and build filename: class-{lowercased}.php
    $relative_normalized = strtolower(str_replace(['\\', '_'], ['-', '-'], $relative_class));
    $file = $base_dir . 'class-' . $relative_normalized . '.php';
    if (file_exists($file)) {
        require $file;
    }
});

// Define plugin constants
if (!defined('DOX2TA_DM_PATH')) {
    define('DOX2TA_DM_PATH', plugin_dir_path(__FILE__));
}
if (!defined('DOX2TA_DM_URL')) {
    define('DOX2TA_DM_URL', plugin_dir_url(__FILE__));
}
if (!defined('DOX2TA_DM_VERSION')) {
    define('DOX2TA_DM_VERSION', '1.0.1');
}

// Bootstrap
add_action('plugins_loaded', function() {
    (new Dox2TA\DotaMessenger\Plugin())->init();
});
