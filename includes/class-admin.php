<?php
namespace Dox2TA\DotaMessenger;

if (!defined('ABSPATH')) { exit; }

class Admin {
    public function register() {
        add_filter('manage_edit-' . PostType::TYPE . '_columns', [$this, 'columns']);
        add_action('manage_' . PostType::TYPE . '_posts_custom_column', [$this, 'column_content'], 10, 2);
        add_action('admin_enqueue_scripts', [$this, 'enqueue']);
        add_action('admin_footer-edit.php', [$this, 'render_modal']);
    }

    public function columns($cols) {
        $new = [];
        // Keep checkbox and title, then add our columns
        foreach ($cols as $k => $v) {
            $new[$k] = $v;
            if ($k === 'title') {
                $new['dm_hero'] = __('هیرو', 'dox2ta-dota-messenger');
                $new['dm_sender'] = __('فرستنده', 'dox2ta-dota-messenger');
                $new['dm_score'] = __('امتیاز (برایند)', 'dox2ta-dota-messenger');
                $new['dm_preview'] = __('نمایش', 'dox2ta-dota-messenger');
            }
        }
        return $new;
    }

    public function column_content($col, $post_id) {
        if ($col === 'dm_hero') {
            $hero = get_post_meta($post_id, '_dox2ta_dm_hero', true);
            $hero_img = get_post_meta($post_id, '_dox2ta_dm_hero_img', true);
            if ($hero_img) {
                echo '<img src="' . esc_url($hero_img) . '" alt="" style="width:24px;height:24px;border-radius:4px;vertical-align:middle;margin-' . (is_rtl() ? 'left' : 'right') . ':6px;object-fit:cover;border:1px solid #e5e7eb" />';
            }
            echo esc_html($hero ?: '—');
        } elseif ($col === 'dm_sender') {
            echo esc_html(get_the_title($post_id) ?: 'Anonymous');
        } elseif ($col === 'dm_score') {
            $score = (int) get_post_meta($post_id, '_dox2ta_dm_score', true) ?: 0;
            echo '<input type="number" class="small-text dm-score-input" value="' . esc_attr($score) . '" data-post="' . (int) $post_id . '" /> ';
            echo '<button type="button" class="button button-small dm-score-save" data-post="' . (int) $post_id . '">' . esc_html__('ذخیره', 'dox2ta-dota-messenger') . '</button>';
        } elseif ($col === 'dm_preview') {
            $name = get_the_title($post_id);
            $hero = get_post_meta($post_id, '_dox2ta_dm_hero', true);
            $hero_img = get_post_meta($post_id, '_dox2ta_dm_hero_img', true);
            $content = get_post_field('post_content', $post_id);
            $date = get_the_date('', $post_id);
            $data = [
                'id' => $post_id,
                'name' => $name,
                'hero' => $hero,
                'hero_img' => $hero_img,
                'date' => $date,
                'content' => $content,
            ];
            echo '<button type="button" class="button dm-admin-open" data-dm="' . esc_attr( wp_json_encode($data) ) . '">' . esc_html__('نمایش', 'dox2ta-dota-messenger') . '</button>';
        }
    }

    public function enqueue($hook) {
        $screen = get_current_screen();
        if (!$screen || $screen->post_type !== PostType::TYPE) return;
        wp_enqueue_style('dox2ta-dm-admin', DOX2TA_DM_URL . 'assets/css/admin.css', [], DOX2TA_DM_VERSION);
        wp_enqueue_script('dox2ta-dm-admin', DOX2TA_DM_URL . 'assets/js/admin.js', ['jquery'], DOX2TA_DM_VERSION, true);
        wp_localize_script('dox2ta-dm-admin', 'Dox2TADotaMessenger', [
            'rest' => [
                'root' => esc_url_raw( rest_url('dox2ta-dm/v1/') ),
                'nonce' => wp_create_nonce('wp_rest'),
            ],
        ]);
    }

    public function render_modal() {
        $screen = get_current_screen();
        if (!$screen || $screen->post_type !== PostType::TYPE) return;
        ?>
        <div class="dm-admin-modal" id="dmAdminModal" hidden>
          <div class="dm-admin-backdrop"></div>
          <div class="dm-admin-dialog" role="dialog" aria-modal="true" aria-labelledby="dmAdminTitle">
            <button type="button" class="dm-admin-close" aria-label="Close">×</button>
            <div class="dm-admin-head">
              <img class="dm-admin-hero" alt="" />
              <div class="dm-admin-meta">
                <div class="dm-admin-name" id="dmAdminTitle"></div>
                <div class="dm-admin-sub"></div>
              </div>
            </div>
            <div class="dm-admin-body"></div>
          </div>
        </div>
        <?php
    }
}
