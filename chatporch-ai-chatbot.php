<?php
/**
 * Plugin Name:       Chatporch AI Chatbot
 * Description:       Adds an AI chatbot to your site that answers visitor questions about your business. Set it up and edit it without leaving WordPress.
 * Version:           1.2.1
 * Requires at least: 6.3
 * Requires PHP:      7.4
 * Author:            Chatporch
 * Author URI:        https://www.chatporch.com/
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       chatporch-ai-chatbot
 *
 * @package ChatporchAiChatbot
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CHATPORCH_AI_CHATBOT_VERSION', '1.2.1' );
define( 'CHATPORCH_AI_CHATBOT_EMBED_URL', 'https://embed.chatporch.com/v1/chatporch.js' );
define( 'CHATPORCH_AI_CHATBOT_CONFIG_URL', 'https://embed.chatporch.com/v1/config' );
if ( ! defined( 'CHATPORCH_AI_CHATBOT_API_BASE' ) ) {
	define( 'CHATPORCH_AI_CHATBOT_API_BASE', 'https://app.chatporch.com' );
}
define( 'CHATPORCH_AI_CHATBOT_FILE', __FILE__ );
// Front-end embed settings (autoloaded): agent_key, hide_button, connected.
define( 'CHATPORCH_AI_CHATBOT_OPTION', 'chatporch_ai_chatbot_settings' );
// Site token from a connect (not autoloaded): token, host, agent_key, mode.
define( 'CHATPORCH_AI_CHATBOT_SITE_OPTION', 'chatporch_ai_chatbot_site' );
// Pending connect: nonce, request_id, poll_secret. Its nonce answers the domain proof.
define( 'CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT', 'chatporch_ai_chatbot_setup' );

require_once __DIR__ . '/includes/connect.php';
require_once __DIR__ . '/includes/admin.php';
require_once __DIR__ . '/includes/manage.php';
require_once __DIR__ . '/includes/abilities.php';
if ( defined( 'WP_CLI' ) && WP_CLI ) {
	require_once __DIR__ . '/includes/cli.php';
}

/**
 * Agent keys are the site's apex domain, matching what the Chatporch dashboard saves.
 *
 * @param string $value Raw input: a domain, a URL, or an opaque key.
 * @return string
 */
function chatporch_ai_chatbot_normalize_key( $value ) {
	$value = strtolower( trim( (string) $value ) );
	$value = preg_replace( '#^https?://#', '', $value );
	$value = preg_replace( '#^www\.#', '', $value );
	$value = preg_replace( '#[/?\#:].*$#', '', $value );
	return preg_replace( '/[^a-z0-9._-]/', '', $value );
}

/**
 * @return string This site's apex host, e.g. "example.com".
 */
function chatporch_ai_chatbot_default_key() {
	return chatporch_ai_chatbot_normalize_key( chatporch_ai_chatbot_home_host() );
}

/**
 * @return string home_url()'s hostname, lowercased, www. kept, no port. Sent as X-Chatporch-Site.
 */
function chatporch_ai_chatbot_home_host() {
	return strtolower( (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
}

/**
 * @return array{agent_key:string,hide_button:bool,connected:bool}
 */
function chatporch_ai_chatbot_settings() {
	$saved = get_option( CHATPORCH_AI_CHATBOT_OPTION, array() );
	$saved = is_array( $saved ) ? $saved : array();
	return array(
		'agent_key'   => ! empty( $saved['agent_key'] ) ? (string) $saved['agent_key'] : chatporch_ai_chatbot_default_key(),
		'hide_button' => ! empty( $saved['hide_button'] ),
		'connected'   => ! empty( $saved['connected'] ),
	);
}

/**
 * @param array $changes Keys of chatporch_ai_chatbot_settings() to change.
 */
function chatporch_ai_chatbot_update_settings( $changes ) {
	$before = chatporch_ai_chatbot_settings();
	$after  = array_merge( $before, $changes );
	update_option( CHATPORCH_AI_CHATBOT_OPTION, $after );
	if ( $after !== $before ) {
		chatporch_ai_chatbot_purge_page_cache();
	}
}

/*
 * Every setting changes the script tag, which page caches otherwise keep
 * serving for days. CDN edge caches (Cloudflare) need the site owner; the
 * connected screen says so.
 */
register_deactivation_hook( __FILE__, 'chatporch_ai_chatbot_purge_page_cache' );
function chatporch_ai_chatbot_purge_page_cache() {
	// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- other plugins' purge hooks.
	do_action( 'litespeed_purge_all' );
	do_action( 'breeze_clear_all_cache' );
	do_action( 'wpfc_clear_all_cache' );
	do_action( 'wphb_clear_page_cache' );
	do_action( 'cache_enabler_clear_complete_cache' );
	// phpcs:enable
	if ( function_exists( 'rocket_clean_domain' ) ) {
		rocket_clean_domain();
	}
	if ( function_exists( 'w3tc_flush_all' ) ) {
		w3tc_flush_all();
	}
	if ( function_exists( 'wp_cache_clear_cache' ) ) {
		wp_cache_clear_cache();
	}
	if ( function_exists( 'sg_cachepress_purge_cache' ) ) {
		sg_cachepress_purge_cache();
	}
	if ( class_exists( 'WpeCommon' ) && method_exists( 'WpeCommon', 'purge_varnish_cache' ) ) {
		WpeCommon::purge_varnish_cache();
	}
}

/*
 * Front end: load the widget only once there's an agent to show,
 * so sites that never finish setup don't request a script that can't run.
 */
add_action( 'wp_enqueue_scripts', 'chatporch_ai_chatbot_enqueue' );
function chatporch_ai_chatbot_enqueue() {
	$settings = chatporch_ai_chatbot_settings();
	if ( ! $settings['connected'] || '' === $settings['agent_key'] ) {
		return;
	}
	wp_enqueue_script(
		'chatporch-ai-chatbot',
		CHATPORCH_AI_CHATBOT_EMBED_URL,
		array(),
		null, // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- hosted script, versioned by its path.
		array(
			'strategy'  => 'async',
			'in_footer' => true,
		)
	);
}

add_filter( 'script_loader_tag', 'chatporch_ai_chatbot_script_tag', 10, 2 );
function chatporch_ai_chatbot_script_tag( $tag, $handle ) {
	if ( 'chatporch-ai-chatbot' !== $handle ) {
		return $tag;
	}
	$settings = chatporch_ai_chatbot_settings();
	$attrs    = ' data-agent="' . esc_attr( $settings['agent_key'] ) . '"';
	if ( $settings['hide_button'] ) {
		$attrs .= ' data-no-button';
	}
	return preg_replace( '/<script\b/', '<script' . $attrs, $tag, 1 );
}

/*
 * [chatporch_button label="Chat with us"] opens the chat from your own button.
 */
add_shortcode( 'chatporch_button', 'chatporch_ai_chatbot_button_shortcode' );
function chatporch_ai_chatbot_button_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'label' => __( 'Chat with us', 'chatporch-ai-chatbot' ),
			'class' => '',
		),
		$atts,
		'chatporch_button'
	);
	return sprintf(
		'<button type="button" class="%s" data-chatporch-open>%s</button>',
		esc_attr( trim( 'chatporch-button ' . $atts['class'] ) ),
		esc_html( $atts['label'] )
	);
}
