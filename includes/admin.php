<?php
/**
 * The plugin's admin page: the connect screen, then the bundled Chatporch editor.
 *
 * @package ChatporchAiChatbot
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CHATPORCH_AI_CHATBOT_PAGE', 'chatporch-ai-chatbot' );
define( 'CHATPORCH_AI_CHATBOT_TERMS_URL', 'https://www.chatporch.com/legal/terms-of-service/' );
define( 'CHATPORCH_AI_CHATBOT_PRIVACY_URL', 'https://www.chatporch.com/legal/privacy-policy/' );

/**
 * @return string URL of the plugin's admin page.
 */
function chatporch_ai_chatbot_page_url() {
	return admin_url( 'admin.php?page=' . CHATPORCH_AI_CHATBOT_PAGE );
}

add_action( 'admin_menu', 'chatporch_ai_chatbot_menu' );
function chatporch_ai_chatbot_menu() {
	add_menu_page(
		__( 'Chatporch AI Chatbot', 'chatporch-ai-chatbot' ),
		__( 'Chatporch', 'chatporch-ai-chatbot' ),
		'manage_options',
		CHATPORCH_AI_CHATBOT_PAGE,
		'chatporch_ai_chatbot_page',
		'dashicons-format-chat',
		81
	);
}

add_filter( 'plugin_action_links_' . plugin_basename( CHATPORCH_AI_CHATBOT_FILE ), 'chatporch_ai_chatbot_action_links' );
function chatporch_ai_chatbot_action_links( $links ) {
	array_unshift( $links, '<a href="' . esc_url( chatporch_ai_chatbot_page_url() ) . '">' . esc_html__( 'Settings', 'chatporch-ai-chatbot' ) . '</a>' );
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
	if ( chatporch_ai_chatbot_settings()['connected'] || chatporch_ai_chatbot_site() ) {
		return;
	}
	printf(
		'<div class="notice notice-info"><p>%s <a href="%s">%s</a></p></div>',
		esc_html__( 'Your Chatporch chatbot isn\'t on your site yet.', 'chatporch-ai-chatbot' ),
		esc_url( chatporch_ai_chatbot_page_url() ),
		esc_html__( 'Finish setup', 'chatporch-ai-chatbot' )
	);
}

/*
 * Chat button options (the hidden floating button).
 */
add_action( 'admin_post_chatporch_ai_chatbot_save', 'chatporch_ai_chatbot_save' );
function chatporch_ai_chatbot_save() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change these settings.', 'chatporch-ai-chatbot' ) );
	}
	check_admin_referer( 'chatporch_ai_chatbot_save' );
	chatporch_ai_chatbot_update_settings( array( 'hide_button' => ! empty( $_POST['hide_button'] ) ) );
	wp_safe_redirect( add_query_arg( 'chatporch_notice', 'saved', chatporch_ai_chatbot_page_url() ) );
	exit;
}

/*
 * Embed an existing agent by key without connecting (bots the Chatporch team manages).
 */
add_action( 'admin_post_chatporch_ai_chatbot_manual', 'chatporch_ai_chatbot_manual' );
function chatporch_ai_chatbot_manual() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change these settings.', 'chatporch-ai-chatbot' ) );
	}
	check_admin_referer( 'chatporch_ai_chatbot_manual' );
	$key = isset( $_POST['agent_key'] ) ? chatporch_ai_chatbot_normalize_key( sanitize_text_field( wp_unslash( $_POST['agent_key'] ) ) ) : '';
	if ( '' === $key ) {
		$key = chatporch_ai_chatbot_default_key();
	}
	$state = chatporch_ai_chatbot_check( $key );
	$live  = in_array( $state, array( 'live', 'not_set_up' ), true );
	if ( $live ) {
		chatporch_ai_chatbot_update_settings(
			array(
				'agent_key' => $key,
				'connected' => true,
			)
		);
	}
	wp_safe_redirect( add_query_arg( 'chatporch_notice', 'manual_' . $state, chatporch_ai_chatbot_page_url() ) );
	exit;
}

/**
 * Asks Chatporch whether an agent exists for this key and may run on this site.
 *
 * @param string $agent_key Agent key.
 * @return string live | not_set_up | missing | wrong_domain | error.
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
		return 'error';
	}
	$code = (int) wp_remote_retrieve_response_code( $response );
	if ( 404 === $code ) {
		return 'missing';
	}
	if ( 403 === $code ) {
		return 'wrong_domain';
	}
	if ( 200 !== $code ) {
		return 'error';
	}
	$body = json_decode( wp_remote_retrieve_body( $response ), true );
	return isset( $body['status']['reason'] ) && 'disabled' === $body['status']['reason'] ? 'not_set_up' : 'live';
}

add_action( 'admin_enqueue_scripts', 'chatporch_ai_chatbot_admin_assets' );
function chatporch_ai_chatbot_admin_assets( $hook ) {
	if ( 'toplevel_page_' . CHATPORCH_AI_CHATBOT_PAGE !== $hook ) {
		return;
	}
	$base = plugin_dir_url( CHATPORCH_AI_CHATBOT_FILE ) . 'assets/admin/';
	$site = chatporch_ai_chatbot_site();
	$host = chatporch_ai_chatbot_home_host();

	wp_enqueue_style( 'chatporch-ai-chatbot-admin', $base . 'admin.css', array(), CHATPORCH_AI_CHATBOT_VERSION );
	$deps = array();
	$app  = null;
	if ( $site && strtolower( $site['host'] ) === $host ) {
		wp_register_script( 'chatporch-ai-chatbot-editor', $base . 'chatporch-admin.js', array(), CHATPORCH_AI_CHATBOT_VERSION, true );
		$deps[] = 'chatporch-ai-chatbot-editor';
		$app    = array(
			'apiBase'       => rtrim( CHATPORCH_AI_CHATBOT_API_BASE, '/' ),
			'token'         => $site['token'],
			'agentKey'      => $site['agent_key'],
			'siteUrl'       => home_url(),
			'returnUrl'     => chatporch_ai_chatbot_page_url(),
			'clientVersion' => 'wordpress/' . CHATPORCH_AI_CHATBOT_VERSION,
			'mode'          => $site['mode'],
		);
	}
	wp_enqueue_script( 'chatporch-ai-chatbot-connect', $base . 'connect.js', $deps, CHATPORCH_AI_CHATBOT_VERSION, true );
	wp_add_inline_script(
		'chatporch-ai-chatbot-connect',
		'window.chatporchConnect = ' . wp_json_encode(
			array(
				'ajaxUrl' => admin_url( 'admin-ajax.php' ),
				'nonce'   => wp_create_nonce( 'chatporch_ai_chatbot' ),
				'host'    => $host,
				'siteUrl' => home_url(),
				'env'     => 'Plugin ' . CHATPORCH_AI_CHATBOT_VERSION . ', WordPress ' . get_bloginfo( 'version' ) . ', PHP ' . PHP_VERSION,
				'pending' => (bool) chatporch_ai_chatbot_pending_setup(),
				'local'   => chatporch_ai_chatbot_is_local(),
				'app'     => $app,
				'strings' => chatporch_ai_chatbot_strings(),
			)
		) . ';',
		'before'
	);
}

/**
 * Copy the connect script shows. %s placeholders are filled in order.
 *
 * @return array<string,string>
 */
function chatporch_ai_chatbot_strings() {
	return array(
		'verifying'         => __( 'Checking that this site is yours. This takes a few seconds.', 'chatporch-ai-chatbot' ),
		'connected'         => __( 'Connected. Loading your chatbot.', 'chatporch-ai-chatbot' ),
		/* translators: %s: masked email address, e.g. j***@example.com */
		'pendingTitle'      => __( 'Check %s for an email from Chatporch', 'chatporch-ai-chatbot' ),
		'pendingBody'       => __( 'Open the email and click Approve to connect this site. This page updates by itself once you do.', 'chatporch-ai-chatbot' ),
		/* translators: %s: this site's domain */
		'pendingExisting'   => __( 'If %s already has a Chatporch chatbot, its owner approves every new connection by email, even when you entered the owner\'s own address.', 'chatporch-ai-chatbot' ),
		/* translators: %s: date and time */
		'pendingExpires'    => __( 'The request expires %s.', 'chatporch-ai-chatbot' ),
		'cancel'            => __( 'Cancel request', 'chatporch-ai-chatbot' ),
		'denied'            => __( 'The owner declined this connection.', 'chatporch-ai-chatbot' ),
		'expired'           => __( 'Nobody approved the request within 7 days, so it expired.', 'chatporch-ai-chatbot' ),
		'claimed'           => __( 'This connection was finished in another tab. Reload the page to see your chatbot.', 'chatporch-ai-chatbot' ),
		/* translators: %s: this site's domain */
		'verifyUnreachable' => __( 'We couldn\'t reach %s to check that this site is yours.', 'chatporch-ai-chatbot' ),
		'verifyBlocked'     => __( 'A firewall or security plugin blocked our check. Allow requests whose user agent contains Chatporch (in Cloudflare, Wordfence or your host\'s firewall), then try again.', 'chatporch-ai-chatbot' ),
		'verifyMismatch'    => __( 'Your site answered our check with an old copy, usually from a caching plugin or CDN. Clear the cache and try again.', 'chatporch-ai-chatbot' ),
		'cloudflareSteps'   => __( 'Your site\'s Cloudflare settings blocked our check. In Cloudflare, add a custom rule under Security: when User Agent contains Chatporch, Skip all remaining custom rules. Move it to the top of the list, then try again.', 'chatporch-ai-chatbot' ),
		'stuck'             => __( 'Still not working? Email hi@chatporch.com with these details and we\'ll take a look.', 'chatporch-ai-chatbot' ),
		'copyDetails'       => __( 'Copy details', 'chatporch-ai-chatbot' ),
		'copied'            => __( 'Copied', 'chatporch-ai-chatbot' ),
		'emailUs'           => __( 'Email us', 'chatporch-ai-chatbot' ),
		/* translators: %s: this site's domain */
		'agentManaged'      => __( 'The Chatporch team manages the chatbot for %s. Email hi@chatporch.com to edit it, or add it to your site below without connecting.', 'chatporch-ai-chatbot' ),
		'previewOffer'      => __( 'If this site isn\'t public yet, you can use preview mode for now. A preview chatbot only knows your site\'s name and tagline, and it\'s deleted after 30 days unless you connect again once the site is live.', 'chatporch-ai-chatbot' ),
		'usePreview'        => __( 'Use preview mode', 'chatporch-ai-chatbot' ),
		'tryAgain'          => __( 'Try again', 'chatporch-ai-chatbot' ),
		'working'           => __( 'Connecting', 'chatporch-ai-chatbot' ),
		'retrying'          => __( 'Can\'t reach Chatporch right now. Still trying.', 'chatporch-ai-chatbot' ),
		/* translators: %s: error message */
		'network'           => __( 'Couldn\'t reach Chatporch (%s). Try again in a minute.', 'chatporch-ai-chatbot' ),
		'upgrade'           => __( 'This version of the plugin is too old to connect. Update Chatporch AI Chatbot on the Plugins page.', 'chatporch-ai-chatbot' ),
		'mismatch'          => __( 'This site\'s address changed since it was connected, so the connection is paused here. Connect again to link this address.', 'chatporch-ai-chatbot' ),
		'disconnected'      => __( 'This site is no longer connected to Chatporch. Connect again to keep editing your chatbot.', 'chatporch-ai-chatbot' ),
		'billingSuccess'    => __( 'Thanks! Your new plan is active. It can take a minute to show here.', 'chatporch-ai-chatbot' ),
	);
}

function chatporch_ai_chatbot_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$settings = chatporch_ai_chatbot_settings();
	$site     = chatporch_ai_chatbot_site();
	$host     = chatporch_ai_chatbot_home_host();
	$mounted  = $site && strtolower( $site['host'] ) === $host;
	$local    = chatporch_ai_chatbot_is_local();
	$user     = wp_get_current_user();
	$email    = get_option( 'admin_email' );
	if ( ! $email && $user ) {
		$email = $user->user_email;
	}
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only flag set by our own redirects.
	$notice = isset( $_GET['chatporch_notice'] ) ? sanitize_key( wp_unslash( $_GET['chatporch_notice'] ) ) : '';
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only flag Stripe adds on return.
	$billing   = isset( $_GET['chatporch_billing'] ) && 'success' === sanitize_key( wp_unslash( $_GET['chatporch_billing'] ) );
	$key_html  = '<code>' . esc_html( $settings['agent_key'] ) . '</code>';
	$host_html = '<strong>' . esc_html( $host ) . '</strong>';
	?>
	<div class="wrap chatporch-wrap">
		<h1><?php esc_html_e( 'Chatporch AI Chatbot', 'chatporch-ai-chatbot' ); ?></h1>

		<?php if ( $billing ) : ?>
			<div class="notice notice-success is-dismissible"><p><?php echo esc_html( chatporch_ai_chatbot_strings()['billingSuccess'] ); ?></p></div>
		<?php endif; ?>
		<?php chatporch_ai_chatbot_page_notice( $notice, $key_html ); ?>

		<?php if ( $mounted ) : ?>
			<div id="chatporch-app" class="chatporch-app"></div>
		<?php endif; ?>

		<div id="chatporch-connect" class="chatporch-card"<?php echo $mounted ? ' hidden' : ''; ?>>
			<div id="chatporch-connect-alert" class="chatporch-alert" hidden></div>
			<?php if ( $site && ! $mounted ) : ?>
				<div class="notice notice-warning inline"><p><?php echo esc_html( chatporch_ai_chatbot_strings()['mismatch'] ); ?>
				<?php if ( 'preview' === $site['mode'] ) : ?>
					<?php esc_html_e( 'The settings you made in preview mode come with you.', 'chatporch-ai-chatbot' ); ?>
				<?php endif; ?>
				</p></div>
			<?php endif; ?>

			<form id="chatporch-connect-form">
				<?php if ( $local ) : ?>
					<h2><?php esc_html_e( 'Set up a preview chatbot', 'chatporch-ai-chatbot' ); ?></h2>
					<p>
						<?php
						/* translators: %s: this site's domain */
						printf( esc_html__( 'Chatporch can\'t reach %s from the internet, so you\'ll get a preview chatbot. It starts with your site\'s name and tagline, and you can edit everything from this page.', 'chatporch-ai-chatbot' ), $host_html ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
						?>
					</p>
					<p><?php esc_html_e( 'Once the site is live at its real address, connect again there. Your settings carry over.', 'chatporch-ai-chatbot' ); ?></p>
				<?php else : ?>
					<h2><?php esc_html_e( 'Set up your chatbot', 'chatporch-ai-chatbot' ); ?></h2>
					<p>
						<?php
						/* translators: %s: this site's domain */
						printf( esc_html__( 'We\'ll create a chatbot for %s and put it on your site. It reads your pages to learn about your business, and you can edit what it says from this page.', 'chatporch-ai-chatbot' ), $host_html ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
						?>
						<?php esc_html_e( 'The free plan needs no credit card.', 'chatporch-ai-chatbot' ); ?>
					</p>
					<?php if ( $settings['connected'] && ! $site ) : ?>
						<p>
							<?php
							/* translators: %s: agent key */
							printf( esc_html__( 'Your chatbot %s is already on your site. Connect to edit it here.', 'chatporch-ai-chatbot' ), $key_html ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
							?>
						</p>
					<?php endif; ?>
					<p class="chatporch-field">
						<label for="chatporch-email"><?php esc_html_e( 'Your email', 'chatporch-ai-chatbot' ); ?></label>
						<input type="email" id="chatporch-email" name="email" class="regular-text" required value="<?php echo esc_attr( $email ); ?>" autocomplete="email">
						<span class="description"><?php esc_html_e( 'Your Chatporch account and messages from visitors who leave their details go here.', 'chatporch-ai-chatbot' ); ?></span>
					</p>
				<?php endif; ?>

				<p class="chatporch-field">
					<label>
						<input type="checkbox" name="agree" value="1" required>
						<?php
						printf(
							/* translators: 1: Terms link, 2: Privacy Policy link */
							esc_html__( 'I agree to the %1$s and %2$s', 'chatporch-ai-chatbot' ),
							'<a href="' . esc_url( CHATPORCH_AI_CHATBOT_TERMS_URL ) . '" target="_blank" rel="noopener">' . esc_html__( 'Terms', 'chatporch-ai-chatbot' ) . '</a>',
							'<a href="' . esc_url( CHATPORCH_AI_CHATBOT_PRIVACY_URL ) . '" target="_blank" rel="noopener">' . esc_html__( 'Privacy Policy', 'chatporch-ai-chatbot' ) . '</a>'
						);
						?>
					</label>
				</p>
				<p>
					<button type="submit" class="button button-primary button-hero"><?php echo $local ? esc_html__( 'Set up a preview chatbot', 'chatporch-ai-chatbot' ) : esc_html__( 'Set up my chatbot', 'chatporch-ai-chatbot' ); ?></button>
				</p>
				<p class="description">
					<?php
					echo $local
						? esc_html__( 'This sends your site\'s address, name and tagline to Chatporch.', 'chatporch-ai-chatbot' )
						: esc_html__( 'This sends your email and your site\'s address, name and tagline to Chatporch.', 'chatporch-ai-chatbot' );
					?>
				</p>
			</form>

			<div id="chatporch-connect-status" class="chatporch-status" hidden aria-live="polite"></div>

			<?php if ( ! $local && ! $site ) : ?>
				<details class="chatporch-manual">
					<summary><?php esc_html_e( 'Already have a Chatporch chatbot? Add it without connecting', 'chatporch-ai-chatbot' ); ?></summary>
					<p><?php esc_html_e( 'If the Chatporch team set up your chatbot, enter its agent name to put it on your site. You\'ll keep editing it in the Chatporch dashboard.', 'chatporch-ai-chatbot' ); ?></p>
					<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
						<input type="hidden" name="action" value="chatporch_ai_chatbot_manual">
						<?php wp_nonce_field( 'chatporch_ai_chatbot_manual' ); ?>
						<label for="chatporch-agent-key" class="screen-reader-text"><?php esc_html_e( 'Agent name', 'chatporch-ai-chatbot' ); ?></label>
						<input name="agent_key" id="chatporch-agent-key" type="text" class="regular-text" value="<?php echo esc_attr( $settings['agent_key'] ); ?>">
						<?php submit_button( __( 'Add to my site', 'chatporch-ai-chatbot' ), 'secondary', 'submit', false ); ?>
					</form>
				</details>
			<?php endif; ?>
		</div>

		<?php if ( $mounted && 'preview' === $site['mode'] && ! $local ) : ?>
			<p class="chatporch-reconnect">
				<button type="button" class="button" id="chatporch-reconnect"><?php esc_html_e( 'Connect this address fully', 'chatporch-ai-chatbot' ); ?></button>
				<span class="description"><?php esc_html_e( 'Runs the site check again. Your preview settings carry over.', 'chatporch-ai-chatbot' ); ?></span>
			</p>
		<?php endif; ?>

		<?php if ( $settings['connected'] ) : ?>
			<div class="chatporch-card chatporch-button-settings">
				<h2><?php esc_html_e( 'Chat button', 'chatporch-ai-chatbot' ); ?></h2>
				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="chatporch_ai_chatbot_save">
					<?php wp_nonce_field( 'chatporch_ai_chatbot_save' ); ?>
					<p>
						<label>
							<input name="hide_button" type="checkbox" value="1" <?php checked( $settings['hide_button'] ); ?>>
							<?php esc_html_e( 'Hide the floating button. I\'ll open the chat from my own button.', 'chatporch-ai-chatbot' ); ?>
						</label>
					</p>
					<p class="description">
						<?php
						/* translators: 1: shortcode, 2: HTML attribute */
						printf( esc_html__( 'Add %1$s to any page, or put %2$s on any link or button.', 'chatporch-ai-chatbot' ), '<code>[chatporch_button label="Chat with us"]</code>', '<code>data-chatporch-open</code>' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static markup.
						?>
					</p>
					<?php submit_button( __( 'Save', 'chatporch-ai-chatbot' ), 'secondary' ); ?>
				</form>
			</div>
		<?php endif; ?>
	</div>
	<?php
}

/**
 * Result notices for the page's own form posts.
 *
 * @param string $notice   chatporch_notice query value.
 * @param string $key_html Escaped agent key markup.
 */
function chatporch_ai_chatbot_page_notice( $notice, $key_html ) {
	$messages = array(
		'saved'               => array( 'success', esc_html__( 'Saved.', 'chatporch-ai-chatbot' ) ),
		/* translators: %s: agent key */
		'manual_live'         => array( 'success', sprintf( esc_html__( 'Your chatbot %s is on your site.', 'chatporch-ai-chatbot' ), $key_html ) ),
		/* translators: %s: agent key */
		'manual_not_set_up'   => array( 'warning', sprintf( esc_html__( 'Added %s to your site, but it\'s paused or not set up yet, so visitors won\'t see it until it\'s turned on in the Chatporch dashboard.', 'chatporch-ai-chatbot' ), $key_html ) ),
		'manual_missing'      => array( 'error', esc_html__( 'There\'s no Chatporch chatbot with that agent name.', 'chatporch-ai-chatbot' ) ),
		'manual_wrong_domain' => array( 'error', esc_html__( 'That chatbot isn\'t allowed on this site\'s domain. Email hi@chatporch.com to add this domain to it.', 'chatporch-ai-chatbot' ) ),
		'manual_error'        => array( 'error', esc_html__( 'Couldn\'t reach Chatporch to check that chatbot. Try again in a minute.', 'chatporch-ai-chatbot' ) ),
	);
	if ( ! isset( $messages[ $notice ] ) ) {
		return;
	}
	printf(
		'<div class="notice notice-%s is-dismissible"><p>%s</p></div>',
		esc_attr( $messages[ $notice ][0] ),
		$messages[ $notice ][1] // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
	);
}
