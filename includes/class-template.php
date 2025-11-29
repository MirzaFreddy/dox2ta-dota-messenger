<?php
namespace Dox2TA\DotaMessenger;

if (!defined('ABSPATH')) { exit; }

class Template {
    public function register() {
        add_filter('single_template', [$this, 'single_template']);
    }

    public function single_template($single) {
        global $post;
        if ($post && $post->post_type === PostType::TYPE) {
            $tpl = DOX2TA_DM_PATH . 'templates/single-dox2ta_message.php';
            if (file_exists($tpl)) return $tpl;
        }
        return $single;
    }
}
