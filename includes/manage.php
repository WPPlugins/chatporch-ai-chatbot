<?php
/**
 * Status, editing and import for callers without the admin page: WP-CLI and the abilities.
 * Each returns plain arrays or WP_Error; callers check capabilities.
 *
 * @package ChatporchAiChatbot
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Calls a token route as this site.
 *
 * @param string     $method  HTTP method.
 * @param string     $path    Path under /api/v1; `{agent}` becomes the encoded agent key.
 * @param array|null $body    JSON body.
 * @param int        $timeout Seconds.
 * @return array|WP_Error Response body.
 */
function chatporch_ai_chatbot_site_api( $method, $path, $body = null, $timeout = 15 ) {
	$site = chatporch_ai_chatbot_site();
	if ( ! $site ) {
		return new WP_Error( 'not_connected', __( 'This site isn\'t connected to Chatporch. Connect it first.', 'chatporch-ai-chatbot' ) );
	}
	if ( strtolower( $site['host'] ) !== chatporch_ai_chatbot_home_host() ) {
		return new WP_Error( 'site_mismatch', chatporch_ai_chatbot_strings()['mismatch'] );
	}
	$path = str_replace( '{agent}', rawurlencode( $site['agent_key'] ), $path );
	$res  = chatporch_ai_chatbot_api( $method, $path, $body, $site['token'], $timeout );
	if ( $res['status'] >= 200 && $res['status'] < 300 ) {
		return $res['body'];
	}
	$err = chatporch_ai_chatbot_error_body( $res );
	if ( 'token_invalid' === $err['code'] ) {
		delete_option( CHATPORCH_AI_CHATBOT_SITE_OPTION );
		$err['error'] = chatporch_ai_chatbot_strings()['disconnected'];
	}
	return new WP_Error( $err['code'], $err['error'], $res['status'] >= 400 ? array( 'status' => $res['status'] ) : null );
}

/**
 * Where the connection stands, with the next thing to do. Advances a pending connect,
 * as loading the admin page does.
 *
 * @return array
 */
function chatporch_ai_chatbot_status() {
	$s     = chatporch_ai_chatbot_strings();
	$host  = chatporch_ai_chatbot_home_host();
	$setup = chatporch_ai_chatbot_pending_setup() ? chatporch_ai_chatbot_poll() : null;
	if ( $setup && 'connected' === $setup['status'] ) {
		$setup = null;
	}
	$settings = chatporch_ai_chatbot_settings();
	$site     = chatporch_ai_chatbot_site();

	$out = array(
		'connection'     => 'none',
		'siteHost'       => $host,
		'local'          => chatporch_ai_chatbot_is_local(),
		'onSite'         => $settings['connected'],
		'agentKey'       => $settings['connected'] ? $settings['agent_key'] : null,
		'floatingButton' => ! $settings['hide_button'],
		'mode'           => null,
		'live'           => null,
		'importPending'  => null,
		'ownerEmail'     => null,
		'dashboardUrl'   => null,
		'notice'         => null,
		'setup'          => $setup,
		'adminPageUrl'   => chatporch_ai_chatbot_page_url(),
		'nextStep'       => '',
	);

	if ( $site && strtolower( $site['host'] ) !== $host ) {
		$out['connection'] = 'address_changed';
		$out['nextStep']   = $s['mismatch'];
	} elseif ( $site ) {
		$remote = chatporch_ai_chatbot_site_api( 'GET', '/site' );
		if ( is_wp_error( $remote ) && 'token_invalid' === $remote->get_error_code() ) {
			$out['nextStep'] = $remote->get_error_message();
		} elseif ( is_wp_error( $remote ) ) {
			$out['connection'] = 'connected';
			$out['mode']       = $site['mode'];
			/* translators: %s: error message */
			$out['nextStep'] = sprintf( __( 'Connected, but Chatporch didn\'t answer just now (%s). Check again in a minute.', 'chatporch-ai-chatbot' ), $remote->get_error_message() );
		} else {
			$out['connection'] = 'connected';
			foreach ( array( 'mode', 'live', 'importPending', 'ownerEmail', 'dashboardUrl', 'notice' ) as $k ) {
				$out[ $k ] = isset( $remote[ $k ] ) ? $remote[ $k ] : null;
			}
			if ( 'preview' === $out['mode'] ) {
				$out['nextStep'] = __( 'Connected in preview mode: the bot knows only the site\'s name and tagline, and is deleted after 30 days. Connect again once the site is live at its public address; its settings carry over.', 'chatporch-ai-chatbot' );
			} elseif ( $out['importPending'] ) {
				$out['nextStep'] = __( 'Connected. The bot hasn\'t read the site\'s pages yet: run the import (it takes up to a minute). Opening the Chatporch page in wp-admin also runs it.', 'chatporch-ai-chatbot' );
			} elseif ( ! $out['live'] ) {
				$out['nextStep'] = __( 'Connected, but the bot isn\'t answering visitors: its name, business description and fallback instruction must all be filled in.', 'chatporch-ai-chatbot' );
			} else {
				$out['nextStep'] = __( 'Connected and answering visitors. Read or change what it says with the config, and read conversations and leads.', 'chatporch-ai-chatbot' );
			}
		}
	}

	if ( 'none' === $out['connection'] && $setup ) {
		$out['connection'] = in_array( $setup['status'], array( 'verifying', 'pending_approval', 'retry' ), true ) ? 'pending' : 'none';
		$out['nextStep']   = chatporch_ai_chatbot_setup_hint( $setup );
	} elseif ( 'none' === $out['connection'] && '' === $out['nextStep'] ) {
		if ( $settings['connected'] ) {
			/* translators: %s: agent key */
			$out['nextStep'] = sprintf( __( 'The chatbot %s is on the site but isn\'t connected, so it can\'t be edited from WordPress. Connect to edit it here, or edit it in the Chatporch dashboard.', 'chatporch-ai-chatbot' ), $settings['agent_key'] );
		} else {
			$out['nextStep'] = __( 'Not connected. Connect with the site owner\'s email, after the owner agrees to the Chatporch Terms and Privacy Policy.', 'chatporch-ai-chatbot' );
		}
	}
	return $out;
}

/**
 * @param array $setup chatporch_ai_chatbot_poll() result.
 * @return string What to do about a pending or finished connect.
 */
function chatporch_ai_chatbot_setup_hint( $setup ) {
	$s     = chatporch_ai_chatbot_strings();
	$error = isset( $setup['error'] ) ? $setup['error'] : '';
	switch ( $setup['status'] ) {
		case 'verifying':
			return __( 'Chatporch is checking that this site is yours. Check the status again in 5 seconds.', 'chatporch-ai-chatbot' );
		case 'retry':
			return $s['retrying'];
		case 'pending_approval':
			/* translators: %s: masked email address */
			return sprintf( __( 'Waiting for approval: the owner must click Approve in the email Chatporch sent to %s. Check the status again after they do. Requests expire after 7 days.', 'chatporch-ai-chatbot' ), $setup['approverHint'] );
		case 'denied':
			return $s['denied'];
		case 'expired':
			return $s['expired'];
		case 'claimed':
			return $s['claimed'];
	}
	switch ( isset( $setup['code'] ) ? $setup['code'] : '' ) {
		case 'verify_unreachable':
			return sprintf( $s['verifyUnreachable'], chatporch_ai_chatbot_home_host() ) . ' ' . $s['previewOffer'];
		case 'verify_blocked':
			return ! empty( $setup['cloudflare'] ) ? $s['cloudflareSteps'] : $s['verifyBlocked'];
		case 'verify_mismatch':
			return $s['verifyMismatch'];
		case 'agent_managed':
			return sprintf( $s['agentManaged'], chatporch_ai_chatbot_home_host() );
		case 'upgrade_required':
			return $s['upgrade'];
	}
	return '' !== $error ? $error : __( 'The connect failed. Try again.', 'chatporch-ai-chatbot' );
}

/**
 * Drafts the bot's name, description and knowledge from the site's pages. The draft is
 * saved only while the bot still has its setup defaults; otherwise it's returned unsaved.
 *
 * @return array|WP_Error `{applied, name, businessDescription, knowledge, pagesCrawled, truncated}`.
 */
function chatporch_ai_chatbot_import() {
	$res = chatporch_ai_chatbot_site_api(
		'POST',
		'/agents/{agent}/import-from-url',
		array(
			'url'   => home_url(),
			'apply' => true,
		),
		180
	);
	if ( is_wp_error( $res ) ) {
		return $res;
	}
	return array(
		'applied'             => ! empty( $res['applied'] ),
		'name'                => isset( $res['name'] ) ? $res['name'] : null,
		'businessDescription' => isset( $res['businessDescription'] ) ? $res['businessDescription'] : null,
		'knowledge'           => isset( $res['knowledge'] ) ? $res['knowledge'] : null,
		'pagesCrawled'        => isset( $res['pagesCrawled'] ) && is_array( $res['pagesCrawled'] ) ? $res['pagesCrawled'] : array(),
		'truncated'           => ! empty( $res['truncated'] ),
	);
}

/**
 * @param bool $visible Show the floating chat button.
 */
function chatporch_ai_chatbot_set_floating_button( $visible ) {
	chatporch_ai_chatbot_update_settings( array( 'hide_button' => ! $visible ) );
}
