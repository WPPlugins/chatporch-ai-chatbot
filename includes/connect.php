<?php
/**
 * Connecting the site to Chatporch: domain proof, setup, polling and the site token.
 * API contract: https://app.chatporch.com/api/v1/ (see readme "External services").
 *
 * @package ChatporchAiChatbot
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/*
 * Domain proof. Chatporch requests /?chatporch_verify=<challenge> after setup and
 * expects HMAC(challenge, nonce) while a connect is pending. A query var rather
 * than a REST route because security plugins often block REST for logged-out users.
 */
add_action( 'init', 'chatporch_ai_chatbot_verify', 0 );
function chatporch_ai_chatbot_verify() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- public, read-only proof answer.
	if ( ! isset( $_GET['chatporch_verify'] ) ) {
		return;
	}
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- see above.
	$challenge = sanitize_text_field( wp_unslash( $_GET['chatporch_verify'] ) );
	$setup     = get_transient( CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT );
	$proof     = null;
	if ( is_array( $setup ) && ! empty( $setup['nonce'] ) && preg_match( '/^[0-9a-fA-F]{16,128}$/', $challenge ) ) {
		$proof = hash_hmac( 'sha256', $challenge, $setup['nonce'] );
	}

	if ( ! defined( 'DONOTCACHEPAGE' ) ) {
		define( 'DONOTCACHEPAGE', true ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound -- page-cache plugins' shared flag.
	}
	nocache_headers();
	status_header( 200 );
	header( 'Cache-Control: no-store, no-cache, must-revalidate, max-age=0' );
	header( 'X-LiteSpeed-Cache-Control: no-cache' );
	header( 'X-Robots-Tag: noindex' );
	header( 'Content-Type: application/json; charset=utf-8' );
	echo wp_json_encode( array( 'proof' => $proof ) );
	exit;
}

/**
 * Calls the Chatporch API.
 *
 * @param string     $method HTTP method.
 * @param string     $path   Path under /api/v1.
 * @param array|null $body   JSON body.
 * @param string     $token  Site token, for token routes.
 * @param int        $timeout Seconds.
 * @return array{status:int,body:array} status 0 = no response.
 */
function chatporch_ai_chatbot_api( $method, $path, $body = null, $token = '', $timeout = 15 ) {
	$args = array(
		'method'  => $method,
		'timeout' => $timeout,
		'headers' => array(
			'Accept'             => 'application/json',
			'X-Chatporch-Client' => 'wordpress/' . CHATPORCH_AI_CHATBOT_VERSION,
		),
	);
	if ( null !== $body ) {
		$args['headers']['Content-Type'] = 'application/json';
		$args['body']                    = wp_json_encode( $body );
	}
	if ( '' !== $token ) {
		$args['headers']['Authorization']    = 'Bearer ' . $token;
		$args['headers']['X-Chatporch-Site'] = chatporch_ai_chatbot_home_host();
	}
	$response = wp_remote_request( rtrim( CHATPORCH_AI_CHATBOT_API_BASE, '/' ) . '/api/v1' . $path, $args );
	if ( is_wp_error( $response ) ) {
		return array(
			'status' => 0,
			'body'   => array(
				'code'  => 'network',
				'error' => $response->get_error_message(),
			),
		);
	}
	$decoded = json_decode( wp_remote_retrieve_body( $response ), true );
	return array(
		'status' => (int) wp_remote_retrieve_response_code( $response ),
		'body'   => is_array( $decoded ) ? $decoded : array(),
	);
}

/**
 * @return array|null The stored connection: token, host, agent_key, mode, site_url.
 */
function chatporch_ai_chatbot_site() {
	$site = get_option( CHATPORCH_AI_CHATBOT_SITE_OPTION );
	return is_array( $site ) && ! empty( $site['token'] ) ? $site : null;
}

/**
 * @return array|null The pending connect, once Chatporch has accepted it.
 */
function chatporch_ai_chatbot_pending_setup() {
	$setup = get_transient( CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT );
	return is_array( $setup ) && ! empty( $setup['request_id'] ) ? $setup : null;
}

/**
 * Mirrors the server's preview-mode rule; such sites send preview: true. The server also decides on its own.
 *
 * @return bool True when Chatporch can't reach this site, so it gets a preview bot.
 */
function chatporch_ai_chatbot_is_local() {
	$parts = wp_parse_url( home_url() );
	$host  = isset( $parts['host'] ) ? strtolower( $parts['host'] ) : '';
	if ( isset( $parts['port'] ) ) {
		return true;
	}
	if ( '' === $host || false === strpos( $host, '.' ) || filter_var( trim( $host, '[]' ), FILTER_VALIDATE_IP ) ) {
		return true;
	}
	// Browser Playground serves sites from wpsandbox.wordpress.net/scope:<id>/.
	if ( preg_match( '/(^|\.)(playground|wpsandbox)\.wordpress\.net$/', $host ) ) {
		return true;
	}
	return (bool) preg_match( '/\.(local|test|localhost|invalid|example)$/', $host );
}

/**
 * Admin-ajax guard: nonce + manage_options.
 *
 * @param string $action Nonce action.
 */
function chatporch_ai_chatbot_ajax_guard( $action ) {
	check_ajax_referer( $action );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( array( 'error' => __( 'You are not allowed to do this.', 'chatporch-ai-chatbot' ) ), 403 );
	}
}

/*
 * Start a connect: POST /wp/setup. Verification runs on Chatporch's side after it replies.
 */
add_action( 'wp_ajax_chatporch_ai_chatbot_connect', 'chatporch_ai_chatbot_ajax_connect' );
function chatporch_ai_chatbot_ajax_connect() {
	chatporch_ai_chatbot_ajax_guard( 'chatporch_ai_chatbot' );
	$result = chatporch_ai_chatbot_start_connect(
		isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '',
		! empty( $_POST['agree'] ),
		! empty( $_POST['preview'] )
	);
	if ( isset( $result['error'] ) ) {
		wp_send_json_error( $result );
	}
	wp_send_json_success( $result );
}

/**
 * Starts a connect: POST /wp/setup. Shared by the admin page, WP-CLI and the abilities.
 *
 * @param string $email   Owner email; ignored in preview mode.
 * @param bool   $agree   The owner agreed to the Terms and Privacy Policy.
 * @param bool   $preview Ask for a preview bot.
 * @return array `{status: verifying}`, or `{code, error}`.
 */
function chatporch_ai_chatbot_start_connect( $email, $agree, $preview ) {
	if ( ! $agree ) {
		return array(
			'code'  => 'invalid_request',
			'error' => __( 'Tick the box to agree to the Terms and Privacy Policy.', 'chatporch-ai-chatbot' ),
		);
	}
	$preview = $preview || chatporch_ai_chatbot_is_local();

	// Stored before the request: Chatporch may check the proof before wp_remote_post returns.
	$nonce = bin2hex( random_bytes( 32 ) );
	set_transient( CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT, array( 'nonce' => $nonce ), 7 * DAY_IN_SECONDS );

	$body = array(
		'siteUrl'         => home_url(),
		'nonce'           => $nonce,
		'email'           => (string) $email,
		'agreeTerms'      => true,
		'blogName'        => wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ),
		'blogDescription' => wp_specialchars_decode( get_bloginfo( 'description' ), ENT_QUOTES ),
		'pluginVersion'   => CHATPORCH_AI_CHATBOT_VERSION,
		'preview'         => $preview,
	);
	$site = chatporch_ai_chatbot_site();
	if ( $site && 'preview' === $site['mode'] && ! $preview ) {
		$body['previousToken'] = $site['token']; // Carries the preview bot's settings over.
	}

	$res = chatporch_ai_chatbot_api( 'POST', '/wp/setup', $body );
	if ( empty( $res['body']['requestId'] ) || empty( $res['body']['pollSecret'] ) ) {
		delete_transient( CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT );
		return chatporch_ai_chatbot_error_body( $res );
	}
	set_transient(
		CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT,
		array(
			'nonce'       => $nonce,
			'request_id'  => (string) $res['body']['requestId'],
			'poll_secret' => (string) $res['body']['pollSecret'],
			'preview'     => $preview,
		),
		7 * DAY_IN_SECONDS
	);
	return array( 'status' => 'verifying' );
}

/**
 * @param array $res chatporch_ai_chatbot_api() result.
 * @return array{code:string,error:string}
 */
function chatporch_ai_chatbot_error_body( $res ) {
	$code  = isset( $res['body']['code'] ) ? (string) $res['body']['code'] : ( 0 === $res['status'] ? 'network' : 'server_error' );
	$error = isset( $res['body']['error'] ) ? (string) $res['body']['error'] : '';
	if ( '' === $error ) {
		/* translators: %d: HTTP status code */
		$error = sprintf( __( 'Chatporch answered with an unexpected error (HTTP %d).', 'chatporch-ai-chatbot' ), $res['status'] );
	}
	return array(
		'code'  => $code,
		'error' => $error,
	);
}

/*
 * Poll the pending connect. Runs server-side so the poll secret never reaches the browser.
 */
add_action( 'wp_ajax_chatporch_ai_chatbot_poll', 'chatporch_ai_chatbot_ajax_poll' );
function chatporch_ai_chatbot_ajax_poll() {
	chatporch_ai_chatbot_ajax_guard( 'chatporch_ai_chatbot' );
	wp_send_json_success( chatporch_ai_chatbot_poll() );
}

/**
 * @return array `status` is the server's, or `none` (nothing pending) / `retry` (try again later).
 */
function chatporch_ai_chatbot_poll() {
	$setup = chatporch_ai_chatbot_pending_setup();
	if ( ! $setup ) {
		return array( 'status' => 'none' );
	}
	$res = chatporch_ai_chatbot_api(
		'POST',
		'/wp/setup/status',
		array(
			'requestId'  => $setup['request_id'],
			'pollSecret' => $setup['poll_secret'],
		)
	);
	$body = $res['body'];

	if ( 0 === $res['status'] || 429 === $res['status'] || $res['status'] >= 500 ) {
		return array_merge( array( 'status' => 'retry' ), chatporch_ai_chatbot_error_body( $res ) );
	}
	if ( 200 !== $res['status'] ) {
		delete_transient( CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT );
		return array_merge( array( 'status' => 'failed' ), chatporch_ai_chatbot_error_body( $res ) );
	}

	$status = isset( $body['status'] ) ? (string) $body['status'] : '';
	switch ( $status ) {
		case 'verifying':
		case 'pending_approval':
			return array(
				'status'       => $status,
				'approverHint' => isset( $body['approverHint'] ) ? (string) $body['approverHint'] : '',
				'expiresAt'    => isset( $body['expiresAt'] ) ? $body['expiresAt'] : null,
			);
		case 'connected':
			delete_transient( CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT );
			if ( empty( $body['token'] ) || empty( $body['agentKey'] ) ) {
				return array( 'status' => 'claimed' );
			}
			update_option(
				CHATPORCH_AI_CHATBOT_SITE_OPTION,
				array(
					'token'     => (string) $body['token'],
					'host'      => chatporch_ai_chatbot_home_host(),
					'agent_key' => (string) $body['agentKey'],
					'mode'      => isset( $body['mode'] ) ? (string) $body['mode'] : 'site',
				),
				false
			);
			chatporch_ai_chatbot_update_settings(
				array(
					'agent_key' => (string) $body['agentKey'],
					'connected' => true,
				)
			);
			return array( 'status' => 'connected' );
		case 'claimed':
		case 'denied':
		case 'expired':
		case 'failed':
			delete_transient( CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT );
			return array(
				'status'     => $status,
				'code'       => isset( $body['code'] ) ? (string) $body['code'] : '',
				'error'      => isset( $body['error'] ) ? (string) $body['error'] : '',
				'detail'     => isset( $body['detail'] ) ? (string) $body['detail'] : '',
				'cloudflare' => ! empty( $body['cloudflare'] ),
				'failedAt'   => isset( $body['failedAt'] ) ? (int) $body['failedAt'] : 0,
				'requestId'  => (string) $setup['request_id'],
			);
		default:
			// A status this version doesn't know yet: keep waiting.
			return array( 'status' => 'retry' );
	}
}

add_action( 'wp_ajax_chatporch_ai_chatbot_cancel', 'chatporch_ai_chatbot_ajax_cancel' );
function chatporch_ai_chatbot_ajax_cancel() {
	chatporch_ai_chatbot_ajax_guard( 'chatporch_ai_chatbot' );
	delete_transient( CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT );
	wp_send_json_success();
}

/*
 * The admin bundle reports token_invalid: the token is revoked or the agent is gone.
 */
add_action( 'wp_ajax_chatporch_ai_chatbot_forget', 'chatporch_ai_chatbot_ajax_forget' );
function chatporch_ai_chatbot_ajax_forget() {
	chatporch_ai_chatbot_ajax_guard( 'chatporch_ai_chatbot' );
	delete_option( CHATPORCH_AI_CHATBOT_SITE_OPTION );
	wp_send_json_success();
}

/**
 * Revokes this site's token, only when it was issued for the current address:
 * a cloned or staging copy must not cut off the live site.
 */
function chatporch_ai_chatbot_revoke() {
	$site = chatporch_ai_chatbot_site();
	if ( $site && isset( $site['host'] ) && strtolower( $site['host'] ) === chatporch_ai_chatbot_home_host() ) {
		chatporch_ai_chatbot_api( 'DELETE', '/site/token', null, $site['token'] );
	}
}
