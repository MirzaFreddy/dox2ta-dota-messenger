<?php
/** @var WP_Post $post */
if (!defined('ABSPATH')) { exit; }
get_header();
$hero = get_post_meta(get_the_ID(), '_dox2ta_dm_hero', true);
$hero_img = get_post_meta(get_the_ID(), '_dox2ta_dm_hero_img', true);
$name = get_the_title();
?>
<style>
.dox2ta-single{
  max-width:880px;margin:48px auto;padding:24px;border-radius:16px;
  background:#0b1220;color:#e7e7e7;box-shadow:0 10px 30px rgba(0,0,0,.35)
}
.dox2ta-single .head{display:flex;align-items:center;gap:12px;margin-bottom:16px}
.dox2ta-single .head img{width:48px;height:48px;border-radius:10px;object-fit:cover;border:1px solid #213055}
.dox2ta-single .from{font-weight:800;font-size:1.1rem}
.dox2ta-single .meta{opacity:.8;font-size:.9rem}
.dox2ta-single .body{font-size:1.15rem;line-height:1.9;color:#d6e1ff;font-family:"Duman",inherit;white-space:pre-wrap}
.dox2ta-single .back{display:inline-flex;align-items:center;gap:8px;margin-top:22px;color:#9ecbff;text-decoration:none}
.dox2ta-single .back:hover{text-decoration:underline}
</style>
<div class="dox2ta-single">
  <div class="head">
    <?php if($hero_img): ?><img src="<?php echo esc_url($hero_img); ?>" alt="<?php echo esc_attr($hero); ?>"><?php endif; ?>
    <div>
      <div class="from"><?php echo esc_html($name ?: 'Anonymous'); ?></div>
      <div class="meta"><?php echo esc_html($hero); ?> · <?php echo esc_html(get_the_date()); ?></div>
    </div>
  </div>
  <div class="body"><?php echo wp_kses_post(wpautop(get_post()->post_content)); ?></div>
  <a class="back" href="<?php echo esc_url(home_url('/')); ?>">← بازگشت</a>
</div>
<?php get_footer(); ?>
