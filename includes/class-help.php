<?php
namespace Dox2TA\DotaMessenger;

if (!defined('ABSPATH')) { exit; }

class Help {
    public function register() {
        add_action('admin_menu', [$this, 'menu']);
    }

    public function menu() {
        add_submenu_page(
            'edit.php?post_type=' . PostType::TYPE,
            __('راهنمای استفاده', 'dox2ta-dota-messenger'),
            __('راهنما', 'dox2ta-dota-messenger'),
            'manage_options',
            'dox2ta-dm-help',
            [$this, 'render']
        );
    }

    public function render() {
        ?>
        <div class="wrap">
            <h1><?php echo esc_html__('راهنمای استفاده از Dota Messenger', 'dox2ta-dota-messenger'); ?></h1>
            <p><?php echo esc_html__('از شورت‌کدهای زیر برای نمایش فرم و اسلایدر استفاده کنید.', 'dox2ta-dota-messenger'); ?></p>
            <h2>[dox2ta_messages]</h2>
            <ul style="list-style:disc;padding-inline-start:20px">
                <li><?php echo esc_html__('فقط فرم ارسال پیام (بدون اسلایدر)', 'dox2ta-dota-messenger'); ?></li>
            </ul>
            <h2>[dox2ta_messages_slider]</h2>
            <ul style="list-style:disc;padding-inline-start:20px">
                <li><?php echo esc_html__('فقط اسلایدر پیام‌های اخیر (بدون فرم)', 'dox2ta-dota-messenger'); ?></li>
                <li><?php echo esc_html__('جهت اسلایدر: راست به چپ (RTL)', 'dox2ta-dota-messenger'); ?></li>
            </ul>
            <hr/>
            <h2><?php echo esc_html__('نکات', 'dox2ta-dota-messenger'); ?></h2>
            <ul style="list-style:disc;padding-inline-start:20px">
                <li><?php echo esc_html__('برایند رای‌ها (امتیاز) را می‌توانید در لیست ادمین ویرایش کنید.', 'dox2ta-dota-messenger'); ?></li>
                <li><?php echo esc_html__('برای عملکرد بهتر، پس از تغییرات قالب، حافظه کش مرورگر را خالی کنید.', 'dox2ta-dota-messenger'); ?></li>
            </ul>
        </div>
        <?php
    }
}
