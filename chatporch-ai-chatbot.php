<?php
/**
 * Plugin Name:       Chatporch AI Chatbot
 * Description:       Adds your Chatporch AI chat widget to your site. The bot answers visitor questions from what you tell it about your business.
 * Version:           1.0.0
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

define( 'CHATPORCH_AI_CHATBOT_VERSION', '1.0.0' );
define( 'CHATPORCH_AI_CHATBOT_EMBED_URL', 'https://embed.chatporch.com/v1/chatporch.js' );
define( 'CHATPORCH_AI_CHATBOT_CONFIG_URL', 'https://embed.chatporch.com/v1/config' );
define( 'CHATPORCH_AI_CHATBOT_APP_URL', 'https://app.chatporch.com/' );
define( 'CHATPORCH_AI_CHATBOT_OPTION', 'chatporch_ai_chatbot_settings' );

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
	return chatporch_ai_chatbot_normalize_key( (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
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

/*
 * Front end: load the widget only once the settings page has found the agent,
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

/**
 * Asks Chatporch whether an agent exists for this key and may run on this site.
 *
 * @param string $agent_key Agent key.
 * @return array{state:string,detail:string} state: live | not_set_up | missing | wrong_domain | error.
 */
function chatporch_ai_chatbot_check( $agent_key ) {
	$home   = wp_parse_url( home_url() );
	$origin = ( isset( $home['scheme'] ) ? $home['scheme'] : 'https' ) . '://' . ( isset( $home['host'] ) ? $home['host'] : '' );
	if ( isset( $home['port'] ) ) {
		$origin .= ':' . $home['port'];
	}
	$response = wp_remote_get(
		add_query_arg( 'agent', rawurlencode( $agent_key ), CHATPORCH_AI_CHATBOT_CONFIG_URL ),
		array(
			'timeout' => 8,
			'headers' => array( 'Origin' => $origin ),
		)
	);
	if ( is_wp_error( $response ) ) {
		return array(
			'state'  => 'error',
			'detail' => $response->get_error_message(),
		);
	}
	$code = (int) wp_remote_retrieve_response_code( $response );
	if ( 404 === $code ) {
		return array(
			'state'  => 'missing',
			'detail' => '',
		);
	}
	if ( 403 === $code ) {
		return array(
			'state'  => 'wrong_domain',
			'detail' => '',
		);
	}
	if ( 200 !== $code ) {
		return array(
			'state'  => 'error',
			'detail' => 'HTTP ' . $code,
		);
	}
	$body   = json_decode( wp_remote_retrieve_body( $response ), true );
	$reason = isset( $body['status']['reason'] ) ? $body['status']['reason'] : '';
	return array(
		'state'  => 'disabled' === $reason ? 'not_set_up' : 'live',
		'detail' => '',
	);
}

/*
 * Admin.
 */
add_action( 'admin_menu', 'chatporch_ai_chatbot_menu' );
function chatporch_ai_chatbot_menu() {
	add_options_page(
		__( 'Chatporch AI Chatbot', 'chatporch-ai-chatbot' ),
		__( 'Chatporch', 'chatporch-ai-chatbot' ),
		'manage_options',
		'chatporch-ai-chatbot',
		'chatporch_ai_chatbot_settings_page'
	);
}

add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'chatporch_ai_chatbot_action_links' );
function chatporch_ai_chatbot_action_links( $links ) {
	$url = admin_url( 'options-general.php?page=chatporch-ai-chatbot' );
	array_unshift( $links, '<a href="' . esc_url( $url ) . '">' . esc_html__( 'Settings', 'chatporch-ai-chatbot' ) . '</a>' );
	return $links;
}

add_action( 'admin_notices', 'chatporch_ai_chatbot_setup_notice' );
function chatporch_ai_chatbot_setup_notice() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$screen = get_current_screen();
	if ( ! $screen || ! in_array( $screen->id, array( 'dashboard', 'plugins' ), true ) ) {
		return;
	}
	if ( chatporch_ai_chatbot_settings()['connected'] ) {
		return;
	}
	printf(
		'<div class="notice notice-info"><p>%s <a href="%s">%s</a></p></div>',
		esc_html__( 'Your Chatporch chatbot isn\'t on your site yet.', 'chatporch-ai-chatbot' ),
		esc_url( admin_url( 'options-general.php?page=chatporch-ai-chatbot' ) ),
		esc_html__( 'Finish setup', 'chatporch-ai-chatbot' )
	);
}

add_action( 'admin_post_chatporch_ai_chatbot_save', 'chatporch_ai_chatbot_save' );
function chatporch_ai_chatbot_save() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change these settings.', 'chatporch-ai-chatbot' ) );
	}
	check_admin_referer( 'chatporch_ai_chatbot_save' );

	$key = isset( $_POST['agent_key'] ) ? chatporch_ai_chatbot_normalize_key( sanitize_text_field( wp_unslash( $_POST['agent_key'] ) ) ) : '';
	if ( '' === $key ) {
		$key = chatporch_ai_chatbot_default_key();
	}
	$check = chatporch_ai_chatbot_check( $key );
	update_option(
		CHATPORCH_AI_CHATBOT_OPTION,
		array(
			'agent_key'   => $key,
			'hide_button' => ! empty( $_POST['hide_button'] ),
			'connected'   => in_array( $check['state'], array( 'live', 'not_set_up' ), true ),
		)
	);
	wp_safe_redirect( admin_url( 'options-general.php?page=chatporch-ai-chatbot&saved=1' ) );
	exit;
}

function chatporch_ai_chatbot_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$settings = chatporch_ai_chatbot_settings();
	$check    = chatporch_ai_chatbot_check( $settings['agent_key'] );

	// Keep the front-end switch in step with what Chatporch reports right now.
	$connected = in_array( $check['state'], array( 'live', 'not_set_up' ), true );
	if ( $connected !== $settings['connected'] ) {
		update_option(
			CHATPORCH_AI_CHATBOT_OPTION,
			array(
				'agent_key'   => $settings['agent_key'],
				'hide_button' => $settings['hide_button'],
				'connected'   => $connected,
			)
		);
	}

	$app_link = '<a href="' . esc_url( CHATPORCH_AI_CHATBOT_APP_URL ) . '" target="_blank" rel="noopener">' . esc_html__( 'Chatporch dashboard', 'chatporch-ai-chatbot' ) . '</a>';
	$key_html = '<code>' . esc_html( $settings['agent_key'] ) . '</code>';
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Chatporch AI Chatbot', 'chatporch-ai-chatbot' ); ?></h1>

		<?php if ( 'live' === $check['state'] ) : ?>
			<div class="notice notice-success inline"><p>
				<?php
				/* translators: %s: agent key */
				printf( esc_html__( 'Connected. Your bot for %s is live on this site.', 'chatporch-ai-chatbot' ), $key_html ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
				?>
			</p></div>
		<?php elseif ( 'not_set_up' === $check['state'] ) : ?>
			<div class="notice notice-warning inline"><p>
				<?php
				/* translators: 1: agent key, 2: link to the Chatporch dashboard */
				printf( esc_html__( 'Connected to %1$s, but the bot is paused or not set up yet, so visitors won\'t see it. Fill in the System prompt tab in your %2$s.', 'chatporch-ai-chatbot' ), $key_html, $app_link ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
				?>
			</p></div>
		<?php elseif ( 'missing' === $check['state'] ) : ?>
			<div class="notice notice-info inline">
				<p><strong><?php esc_html_e( 'Two steps to get your bot live:', 'chatporch-ai-chatbot' ); ?></strong></p>
				<ol>
					<li>
						<?php
						/* translators: 1: link to the Chatporch dashboard, 2: this site's domain */
						printf( esc_html__( 'Sign up free in the %1$s and add an agent for %2$s. Paste your website address there and it drafts the bot\'s answers for you.', 'chatporch-ai-chatbot' ), $app_link, $key_html ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
						?>
					</li>
					<li><?php esc_html_e( 'Come back here and click Save. The chat button appears on your site.', 'chatporch-ai-chatbot' ); ?></li>
				</ol>
				<p><?php esc_html_e( 'The free plan needs no credit card.', 'chatporch-ai-chatbot' ); ?></p>
			</div>
		<?php elseif ( 'wrong_domain' === $check['state'] ) : ?>
			<div class="notice notice-error inline"><p>
				<?php
				/* translators: %s: agent key */
				printf( esc_html__( 'The agent %s exists but isn\'t allowed on this site\'s domain. Use the agent made for this domain, or email hi@chatporch.com to add this domain to it.', 'chatporch-ai-chatbot' ), $key_html ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
				?>
			</p></div>
		<?php else : ?>
			<div class="notice notice-error inline"><p>
				<?php
				/* translators: %s: error message */
				printf( esc_html__( 'Couldn\'t reach Chatporch to check your bot (%s). Your settings are kept. Try again in a minute.', 'chatporch-ai-chatbot' ), esc_html( $check['detail'] ) );
				?>
			</p></div>
		<?php endif; ?>

		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="chatporch_ai_chatbot_save">
			<?php wp_nonce_field( 'chatporch_ai_chatbot_save' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="chatporch-agent-key"><?php esc_html_e( 'Agent', 'chatporch-ai-chatbot' ); ?></label></th>
					<td>
						<input name="agent_key" id="chatporch-agent-key" type="text" class="regular-text" value="<?php echo esc_attr( $settings['agent_key'] ); ?>">
						<p class="description"><?php esc_html_e( 'Your site\'s domain, as you entered it in Chatporch. Only change it if the dashboard shows a different agent name.', 'chatporch-ai-chatbot' ); ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><?php esc_html_e( 'Chat button', 'chatporch-ai-chatbot' ); ?></th>
					<td>
						<label>
							<input name="hide_button" type="checkbox" value="1" <?php checked( $settings['hide_button'] ); ?>>
							<?php esc_html_e( 'Hide the floating button. I\'ll open the chat from my own button.', 'chatporch-ai-chatbot' ); ?>
						</label>
						<p class="description">
							<?php
							/* translators: 1: shortcode, 2: HTML attribute */
							printf( esc_html__( 'Add %1$s to any page, or put %2$s on any link or button.', 'chatporch-ai-chatbot' ), '<code>[chatporch_button label="Chat with us"]</code>', '<code>data-chatporch-open</code>' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static markup.
							?>
						</p>
					</td>
				</tr>
			</table>
			<?php submit_button( __( 'Save', 'chatporch-ai-chatbot' ) ); ?>
		</form>

		<p>
			<?php
			/* translators: %s: link to the Chatporch dashboard */
			printf( esc_html__( 'Change what the bot says, its colors and its starter questions, and read every conversation, in your %s.', 'chatporch-ai-chatbot' ), $app_link ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
			?>
		</p>
	</div>
	<?php
}
