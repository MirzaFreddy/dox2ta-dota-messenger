<?php
namespace Dox2TA\DotaMessenger;

if (!defined('ABSPATH')) { exit; }

class Shortcode {
    public function register() {
        add_shortcode('dox2ta_messages', [$this, 'render']);
        add_shortcode('dox2ta_messages_slider', [$this, 'render_slider_only']);
        add_shortcode('dox2ta_messages_browse', [$this, 'render_browse']);
    }

    public function render($atts = []) {
        wp_enqueue_style('dox2ta-dm-frontend');
        wp_enqueue_script('dox2ta-dm-frontend');

        // Temporarily disable wpautop/wptexturize on common content hooks just for this render
        $hooks = ['the_content', 'widget_text', 'widget_text_content', 'term_description'];
        $removed = [];
        foreach ($hooks as $hook) {
            $prio_autop = has_filter($hook, 'wpautop');
            if ($prio_autop !== false) {
                remove_filter($hook, 'wpautop', (int) $prio_autop);
                $removed[$hook]['wpautop'] = (int) $prio_autop;
            }
            $prio_text = has_filter($hook, 'wptexturize');
            if ($prio_text !== false) {
                remove_filter($hook, 'wptexturize', (int) $prio_text);
                $removed[$hook]['wptexturize'] = (int) $prio_text;
            }
        }

        ob_start();
        ?>
        <div class="dox2ta-dm">
            <div class="dm-alert" role="alert">
                <!-- icon on right (RTL: first child) -->
                <svg class="dm-alert-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z" fill="#FFAD1F" opacity="0.2"/><path d="M12 7v6" stroke="#FFAD1F" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.25" fill="#FFAD1F"/></svg>
                <div class="dm-alert-body">
                    <strong><?php echo esc_html__('حذف پیام ممکن نیست', 'dox2ta-dota-messenger'); ?></strong>
                    <p><?php echo esc_html__('در حال حاضر امکان حذف پیام‌ها وجود ندارد. پس از ثبت، پیام قابل حذف نخواهد بود. لطفاً قبل از ارسال از مناسب بودن پیام خود اطمینان حاصل کنید.', 'dox2ta-dota-messenger'); ?></p>
                </div>
            </div>
            <div class="dm-alert dm-alert-danger" role="alert">
                <!-- icon on right (RTL: first child) -->
                <svg class="dm-alert-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z" fill="#ef4444" opacity="0.18"/><path d="M12 7v6" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.25" fill="#ef4444"/></svg>
                <div class="dm-alert-body">
                    <strong><?php echo esc_html__('راهنمای محتوایی', 'dox2ta-dota-messenger'); ?></strong>
                    <p><?php echo esc_html__('پیام‌ها با کمک هوش مصنوعی و فیلترهای محلی بررسی می‌شوند. لطفاً از کلمات توهین‌آمیز و نامناسب استفاده نکنید.', 'dox2ta-dota-messenger'); ?></p>
                </div>
            </div>
            <div class="dox2ta-dm-form">
                <input type="text" class="dm-name" placeholder="<?php echo esc_attr__('نام شما', 'dox2ta-dota-messenger'); ?>" />
                <textarea class="dm-message" rows="3" placeholder="<?php echo esc_attr__('متن پیام...', 'dox2ta-dota-messenger'); ?>"></textarea>
                <div class="dm-hero-picker">
                    <input type="text" class="dm-hero-input" placeholder="<?php echo esc_attr__('هیروی مورد علاقه...', 'dox2ta-dota-messenger'); ?>" autocomplete="off" />
                    <div class="dm-hero-panel" hidden>
                        <div class="dm-hero-list" aria-label="heroes"></div>
                    </div>
                </div>
                <button class="dm-submit"><?php echo esc_html__('ارسال پیام', 'dox2ta-dota-messenger'); ?></button>
                <div class="dm-feedback" role="alert" aria-live="polite"></div>
            </div>
            
        </div>
        <?php
        $html = ob_get_clean();

        // Restore removed filters with original priorities
        foreach ($removed as $hook => $filters) {
            if (isset($filters['wpautop'])) {
                add_filter($hook, 'wpautop', (int) $filters['wpautop']);
            }
            if (isset($filters['wptexturize'])) {
                add_filter($hook, 'wptexturize', (int) $filters['wptexturize']);
            }
        }

        return $html;
    }

    public function render_slider_only($atts = []) {
        wp_enqueue_style('dox2ta-dm-frontend');
        wp_enqueue_script('dox2ta-dm-frontend');

        // Temporarily disable wpautop/wptexturize for slider-only markup too
        $hooks = ['the_content', 'widget_text', 'widget_text_content', 'term_description'];
        $removed = [];
        foreach ($hooks as $hook) {
            $prio_autop = has_filter($hook, 'wpautop');
            if ($prio_autop !== false) {
                remove_filter($hook, 'wpautop', (int) $prio_autop);
                $removed[$hook]['wpautop'] = (int) $prio_autop;
            }
            $prio_text = has_filter($hook, 'wptexturize');
            if ($prio_text !== false) {
                remove_filter($hook, 'wptexturize', (int) $prio_text);
                $removed[$hook]['wptexturize'] = (int) $prio_text;
            }
        }

        ob_start();
        ?>
        <div class="dox2ta-dm dox2ta-dm-slider-only">
            <div class="dox2ta-dm-slider has-edge-blur" dir="rtl">
                <div class="dm-track"></div>
            </div>
        </div>
        <?php
        $html = ob_get_clean();

        foreach ($removed as $hook => $filters) {
            if (isset($filters['wpautop'])) {
                add_filter($hook, 'wpautop', (int) $filters['wpautop']);
            }
            if (isset($filters['wptexturize'])) {
                add_filter($hook, 'wptexturize', (int) $filters['wptexturize']);
            }
        }

        return $html;
    }

    public function render_browse($atts = []) {
        wp_enqueue_style('dox2ta-dm-frontend');
        wp_enqueue_script('dox2ta-dm-frontend');

        $hooks = ['the_content', 'widget_text', 'widget_text_content', 'term_description'];
        $removed = [];
        foreach ($hooks as $hook) {
            $prio_autop = has_filter($hook, 'wpautop');
            if ($prio_autop !== false) {
                remove_filter($hook, 'wpautop', (int) $prio_autop);
                $removed[$hook]['wpautop'] = (int) $prio_autop;
            }
            $prio_text = has_filter($hook, 'wptexturize');
            if ($prio_text !== false) {
                remove_filter($hook, 'wptexturize', (int) $prio_text);
                $removed[$hook]['wptexturize'] = (int) $prio_text;
            }
        }

        ob_start();
        ?>
        <div class="dox2ta-dm dox2ta-dm-browse" dir="rtl">
            <div class="dm-browse-head">
                <input type="text" class="dm-browse-search" placeholder="<?php echo esc_attr__('جستجو بر اساس نام فرستنده', 'dox2ta-dota-messenger'); ?>" />
                <button type="button" class="dm-browse-btn" aria-label="جستجو">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            </div>
            <div class="dm-browse-grid" aria-live="polite"></div>
            <div class="dm-feedback" role="status" aria-live="polite"></div>
        </div>
        <?php
        $html = ob_get_clean();

        foreach ($removed as $hook => $filters) {
            if (isset($filters['wpautop'])) {
                add_filter($hook, 'wpautop', (int) $filters['wpautop']);
            }
            if (isset($filters['wptexturize'])) {
                add_filter($hook, 'wptexturize', (int) $filters['wptexturize']);
            }
        }

        return $html;
    }
}
