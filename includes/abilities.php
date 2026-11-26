<?php
/**
 * Abilities API (WordPress 6.9+): lets AI agents set up and edit the chatbot,
 * e.g. through the MCP Adapter. Older WordPress never fires these hooks.
 *
 * @package ChatporchAiChatbot
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'wp_abilities_api_categories_init', 'chatporch_ai_chatbot_ability_category' );
function chatporch_ai_chatbot_ability_category() {
	if ( ! function_exists( 'wp_register_ability_category' ) ) {
		return;
	}
	wp_register_ability_category(
		'chatporch',
		array(
			'label'       => __( 'Chatporch AI Chatbot', 'chatporch-ai-chatbot' ),
			'description' => __( 'Set up the site\'s Chatporch AI chatbot, change what it says and read its conversations and leads.', 'chatporch-ai-chatbot' ),
		)
	);
}

/**
 * @return bool|WP_Error
 */
function chatporch_ai_chatbot_ability_permission() {
	return current_user_can( 'manage_options' );
}

/**
 * Ability callbacks return WP_Error for an error body; this maps one.
 *
 * @param array $result `{code, error}` or a success body.
 * @return array|WP_Error
 */
function chatporch_ai_chatbot_ability_result( $result ) {
	return isset( $result['error'] ) ? new WP_Error( $result['code'], $result['error'] ) : $result;
}

add_action( 'wp_abilities_api_init', 'chatporch_ai_chatbot_register_abilities' );
function chatporch_ai_chatbot_register_abilities() {
	if ( ! function_exists( 'wp_register_ability' ) ) {
		return;
	}
	$read  = array(
		'readonly'    => true,
		'destructive' => false,
		'idempotent'  => true,
	);
	$write = array(
		'readonly'    => false,
		'destructive' => false,
		'idempotent'  => true,
	);
	$meta  = function ( $annotations ) {
		return array(
			'annotations'  => $annotations,
			'public'       => true,
			'show_in_rest' => true,
		);
	};
	$empty = array(
		'type'                 => 'object',
		'properties'           => array(),
		'additionalProperties' => false,
		'default'              => array(),
	);
	$base  = array(
		'category'            => 'chatporch',
		'permission_callback' => 'chatporch_ai_chatbot_ability_permission',
	);

	wp_register_ability(
		'chatporch/get-status',
		$base + array(
			'label'            => __( 'Get chatbot status', 'chatporch-ai-chatbot' ),
			'description'      => __( 'Start here. Reports whether the site is connected to Chatporch, whether the chatbot is on the site and answering visitors, and `nextStep`: what to do next. While a connect is pending, calling this moves it forward, so call it again until `connection` is no longer "pending".', 'chatporch-ai-chatbot' ),
			'input_schema'     => $empty,
			'execute_callback' => 'chatporch_ai_chatbot_status',
			'meta'             => $meta( array( 'readonly' => true ) ),
		)
	);

	wp_register_ability(
		'chatporch/connect',
		$base + array(
			'label'            => __( 'Connect the site to Chatporch', 'chatporch-ai-chatbot' ),
			'description'      => sprintf(
				/* translators: 1: Terms URL, 2: Privacy Policy URL */
				__( 'Creates the site\'s chatbot (or links an existing one) and puts it on the site. Chatporch first checks the site is reachable and answers its proof request, so this returns `verifying`: call chatporch/get-status every 5 seconds until it settles. If the email or site already has a Chatporch account, its owner must click Approve in an email before it connects. Free plan, no card. Ask the site owner to read and agree to the Terms (%1$s) and Privacy Policy (%2$s) before calling this.', 'chatporch-ai-chatbot' ),
				CHATPORCH_AI_CHATBOT_TERMS_URL,
				CHATPORCH_AI_CHATBOT_PRIVACY_URL
			),
			'input_schema'     => array(
				'type'                 => 'object',
				'properties'           => array(
					'email'      => array(
						'type'        => 'string',
						'format'      => 'email',
						'description' => __( 'The owner\'s email: their Chatporch sign-in, and where visitor contact requests go. Defaults to the site admin email. Not used in preview mode.', 'chatporch-ai-chatbot' ),
					),
					'agreeTerms' => array(
						'type'        => 'boolean',
						'description' => __( 'true only once the site owner has agreed to the Chatporch Terms and Privacy Policy.', 'chatporch-ai-chatbot' ),
					),
					'preview'    => array(
						'type'        => 'boolean',
						'description' => __( 'Create a 30-day preview bot instead, for a site Chatporch can\'t reach (local or staging). Local addresses get preview mode anyway. Don\'t use it on a public site whose check was blocked: fix the block instead.', 'chatporch-ai-chatbot' ),
						'default'     => false,
					),
				),
				'required'             => array( 'agreeTerms' ),
				'additionalProperties' => false,
			),
			'execute_callback' => 'chatporch_ai_chatbot_ability_connect',
			'meta'             => $meta(
				array(
					'readonly'    => false,
					'destructive' => false,
					'idempotent'  => false,
				)
			),
		)
	);

	wp_register_ability(
		'chatporch/cancel-connect',
		$base + array(
			'label'            => __( 'Cancel a pending connect', 'chatporch-ai-chatbot' ),
			'description'      => __( 'Stops waiting on a connect that is verifying or waiting for email approval, so a new one can start.', 'chatporch-ai-chatbot' ),
			'input_schema'     => $empty,
			'execute_callback' => 'chatporch_ai_chatbot_ability_cancel',
			'meta'             => $meta( $write ),
		)
	);

	wp_register_ability(
		'chatporch/get-config',
		$base + array(
			'label'            => __( 'Get chatbot settings', 'chatporch-ai-chatbot' ),
			'description'      => __( 'Returns what the chatbot knows and how it looks: name, businessDescription, fallbackInstruction, instructions, knowledge, starterPrompts, dialogTitle, triggerLabel, themeOverrides, bookingUrl, leadEmail, contactFormUrl, model, plus availableModels on this plan. Needs a connected site.', 'chatporch-ai-chatbot' ),
			'input_schema'     => $empty,
			'execute_callback' => 'chatporch_ai_chatbot_ability_get_config',
			'meta'             => $meta( $read ),
		)
	);

	$nullable = function ( $description ) {
		return array(
			'type'        => array( 'string', 'null' ),
			'description' => $description,
		);
	};
	wp_register_ability(
		'chatporch/update-config',
		$base + array(
			'label'            => __( 'Change chatbot settings', 'chatporch-ai-chatbot' ),
			'description'      => __( 'Changes only the fields given; the rest stay as they are. The bot answers visitors only while name, businessDescription and fallbackInstruction are all filled in. Live on the site within a minute. Returns the saved settings.', 'chatporch-ai-chatbot' ),
			'input_schema'     => array(
				'type'                 => 'object',
				'properties'           => array(
					'name'                => array(
						'type'        => 'string',
						'description' => __( 'The business name the bot speaks for. Required for the bot to answer.', 'chatporch-ai-chatbot' ),
					),
					'businessDescription' => array(
						'type'        => 'string',
						'maxLength'   => 200,
						'description' => __( 'One line: what the business is and does. Required for the bot to answer.', 'chatporch-ai-chatbot' ),
					),
					'fallbackInstruction' => array(
						'type'        => 'string',
						'minLength'   => 1,
						'description' => __( 'What the bot tells visitors when it doesn\'t know, e.g. "Ask them to call (555) 123-4567." Required; can\'t be cleared.', 'chatporch-ai-chatbot' ),
					),
					'knowledge'           => $nullable( __( 'Facts the bot answers from: services, prices, hours, areas served, policies, FAQs. Plain text or Markdown; the plan caps its size. Replaces the whole field. null clears it.', 'chatporch-ai-chatbot' ) ),
					'instructions'        => $nullable( __( 'Extra rules for tone and behavior. null clears them.', 'chatporch-ai-chatbot' ) ),
					'starterPrompts'      => array(
						'type'        => 'array',
						'description' => __( 'Suggested questions shown when the chat opens. Replaces the list. Give `a` to answer with fixed text instead of the AI; `widget` "contact" or "booking" opens the contact form or booking calendar instead.', 'chatporch-ai-chatbot' ),
						'items'       => array(
							'type'       => 'object',
							'properties' => array(
								'q'      => array( 'type' => 'string' ),
								'a'      => array( 'type' => 'string' ),
								'widget' => array( 'type' => 'string' ),
							),
							'required'   => array( 'q' ),
						),
					),
					'dialogTitle'         => array(
						'type'        => 'string',
						'minLength'   => 1,
						'description' => __( 'Title at the top of the chat window.', 'chatporch-ai-chatbot' ),
					),
					'triggerLabel'        => array(
						'type'        => 'string',
						'minLength'   => 1,
						'description' => __( 'Text on the floating chat button.', 'chatporch-ai-chatbot' ),
					),
					'themeOverrides'      => array(
						'type'                 => 'object',
						'description'          => __( 'CSS colors. Keys: triggerBg and triggerFg (the floating button), accent1 (contrast accent) and accent2 (base accent) in the chat window. An empty string resets a key to the default. Replaces the whole object.', 'chatporch-ai-chatbot' ),
						'additionalProperties' => array( 'type' => 'string' ),
					),
					'bookingUrl'          => $nullable( __( 'A Calendly or Routemize scheduling page the chat can open, e.g. https://calendly.com/you/30min. null removes it.', 'chatporch-ai-chatbot' ) ),
					'leadEmail'           => $nullable( __( 'Where contact requests from visitors are emailed. null turns the contact form off. Not available in preview mode.', 'chatporch-ai-chatbot' ) ),
					'contactFormUrl'      => $nullable( __( 'A Zoho Forms public link (https://forms.zohopublic.com/...). The chat opens that form instead of its own contact form, and leadEmail gets no requests while it is set. null removes it.', 'chatporch-ai-chatbot' ) ),
					'model'               => array(
						'type'        => 'string',
						'description' => __( 'One of the availableModels from chatporch/get-config.', 'chatporch-ai-chatbot' ),
					),
				),
				'minProperties'        => 1,
				'additionalProperties' => true,
			),
			'execute_callback' => 'chatporch_ai_chatbot_ability_update_config',
			'meta'             => $meta( $write ),
		)
	);

	wp_register_ability(
		'chatporch/import-site-content',
		$base + array(
			'label'            => __( 'Draft the bot from the site\'s pages', 'chatporch-ai-chatbot' ),
			'description'      => __( 'Chatporch reads the site\'s public pages and drafts the bot\'s name, business description and knowledge. Takes up to a minute; 5 a day. Right after a connect (status importPending: true) the draft is saved (`applied: true`). Later it is only returned, so review it and save what you want with chatporch/update-config. Not in preview mode.', 'chatporch-ai-chatbot' ),
			'input_schema'     => $empty,
			'execute_callback' => 'chatporch_ai_chatbot_ability_import',
			'meta'             => $meta(
				array(
					'readonly'    => false,
					'destructive' => false,
					'idempotent'  => false,
				)
			),
		)
	);

	wp_register_ability(
		'chatporch/list-conversations',
		$base + array(
			'label'            => __( 'List chat conversations', 'chatporch-ai-chatbot' ),
			'description'      => __( 'Visitors\' conversations, newest first, with each one\'s first question and topic. Pass `cursor` from the previous page\'s nextCursor for more. Read a whole one with chatporch/get-conversation.', 'chatporch-ai-chatbot' ),
			'input_schema'     => array(
				'type'                 => 'object',
				'properties'           => array(
					'since'  => array(
						'type'        => 'string',
						'description' => __( 'Only conversations active since this date or time (ISO 8601).', 'chatporch-ai-chatbot' ),
					),
					'until'  => array(
						'type'        => 'string',
						'description' => __( 'Only conversations active until this date or time (ISO 8601).', 'chatporch-ai-chatbot' ),
					),
					'topic'  => array(
						'type'        => 'string',
						'description' => __( 'Only conversations with a visitor message on this topic: pricing, hours, location, booking, reschedule-cancel, services, products, policies, contact-human, complaint, hiring or other.', 'chatporch-ai-chatbot' ),
					),
					'cursor' => array( 'type' => 'string' ),
				),
				'additionalProperties' => false,
				'default'              => array(),
			),
			'execute_callback' => 'chatporch_ai_chatbot_ability_list_conversations',
			'meta'             => $meta( $read ),
		)
	);

	wp_register_ability(
		'chatporch/get-conversation',
		$base + array(
			'label'            => __( 'Read a chat conversation', 'chatporch-ai-chatbot' ),
			'description'      => __( 'Every message in one conversation, with the visitor\'s rough location and the page they started on.', 'chatporch-ai-chatbot' ),
			'input_schema'     => array(
				'type'                 => 'object',
				'properties'           => array(
					'id' => array(
						'type'        => 'string',
						'description' => __( 'Conversation id from chatporch/list-conversations.', 'chatporch-ai-chatbot' ),
					),
				),
				'required'             => array( 'id' ),
				'additionalProperties' => false,
			),
			'execute_callback' => 'chatporch_ai_chatbot_ability_get_conversation',
			'meta'             => $meta( $read ),
		)
	);

	wp_register_ability(
		'chatporch/list-leads',
		$base + array(
			'label'            => __( 'List leads', 'chatporch-ai-chatbot' ),
			'description'      => __( 'Contact requests visitors sent through the chat, newest first: name, email, phone, message and the page they were on.', 'chatporch-ai-chatbot' ),
			'input_schema'     => $empty,
			'execute_callback' => 'chatporch_ai_chatbot_ability_list_leads',
			'meta'             => $meta( $read ),
		)
	);

	wp_register_ability(
		'chatporch/set-floating-button',
		$base + array(
			'label'            => __( 'Show or hide the floating chat button', 'chatporch-ai-chatbot' ),
			'description'      => __( 'With the button hidden, visitors open the chat from the [chatporch_button] shortcode or any element with a data-chatporch-open attribute. Clears common page caches so the change shows right away.', 'chatporch-ai-chatbot' ),
			'input_schema'     => array(
				'type'                 => 'object',
				'properties'           => array(
					'visible' => array( 'type' => 'boolean' ),
				),
				'required'             => array( 'visible' ),
				'additionalProperties' => false,
			),
			'execute_callback' => 'chatporch_ai_chatbot_ability_set_button',
			'meta'             => $meta( $write ),
		)
	);
}

function chatporch_ai_chatbot_ability_connect( $input ) {
	$email = isset( $input['email'] ) ? sanitize_email( $input['email'] ) : '';
	if ( '' === $email ) {
		$email = (string) get_option( 'admin_email' );
	}
	if ( empty( $input['agreeTerms'] ) ) {
		return new WP_Error( 'invalid_request', __( 'agreeTerms must be true: ask the site owner to agree to the Chatporch Terms and Privacy Policy first.', 'chatporch-ai-chatbot' ) );
	}
	$result = chatporch_ai_chatbot_start_connect( $email, true, ! empty( $input['preview'] ) );
	if ( ! isset( $result['error'] ) ) {
		$result['nextStep'] = chatporch_ai_chatbot_setup_hint( $result );
	}
	return chatporch_ai_chatbot_ability_result( $result );
}

function chatporch_ai_chatbot_ability_cancel() {
	delete_transient( CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT );
	return array( 'cancelled' => true );
}

function chatporch_ai_chatbot_ability_get_config() {
	$res = chatporch_ai_chatbot_site_api( 'GET', '/agents/{agent}/config' );
	if ( is_wp_error( $res ) ) {
		return $res;
	}
	$config = isset( $res['config'] ) && is_array( $res['config'] ) ? $res['config'] : array();
	return array_merge(
		chatporch_ai_chatbot_public_config( $config ),
		array(
			'availableModels' => isset( $res['availableModels'] ) ? $res['availableModels'] : array(),
			'importPending'   => ! empty( $res['importPending'] ),
		)
	);
}

/**
 * Drops staff-only fields, which a site token can't change.
 *
 * @param array $config Server config.
 * @return array
 */
function chatporch_ai_chatbot_public_config( $config ) {
	foreach ( array( 'allowedOrigins', 'dailyGlobalCap', 'perIpDailyCap', 'perIpMinuteCap', 'staffPaused', 'hideBranding', 'pageContext' ) as $k ) {
		unset( $config[ $k ] );
	}
	if ( isset( $config['themeOverrides'] ) && array() === $config['themeOverrides'] ) {
		$config['themeOverrides'] = new stdClass(); // JSON {}, not [].
	}
	return $config;
}

function chatporch_ai_chatbot_ability_update_config( $input ) {
	$input = (array) $input;
	// JSON {} decodes to array(), which encodes back as [] and the server rejects.
	if ( isset( $input['themeOverrides'] ) && array() === (array) $input['themeOverrides'] ) {
		$input['themeOverrides'] = new stdClass();
	}
	$res = chatporch_ai_chatbot_site_api( 'PATCH', '/agents/{agent}/config', $input );
	if ( is_wp_error( $res ) ) {
		return $res;
	}
	return isset( $res['config'] ) && is_array( $res['config'] ) ? chatporch_ai_chatbot_public_config( $res['config'] ) : $res;
}

function chatporch_ai_chatbot_ability_import() {
	return chatporch_ai_chatbot_import();
}

/**
 * @param string $value ISO 8601 date or time.
 * @return int|null Milliseconds.
 */
function chatporch_ai_chatbot_ms( $value ) {
	$t = strtotime( (string) $value );
	return false === $t ? null : $t * 1000;
}

function chatporch_ai_chatbot_ability_list_conversations( $input = array() ) {
	$query = array();
	foreach ( array( 'since', 'until' ) as $k ) {
		if ( ! empty( $input[ $k ] ) ) {
			$ms = chatporch_ai_chatbot_ms( $input[ $k ] );
			if ( null === $ms ) {
				/* translators: %s: field name */
				return new WP_Error( 'invalid_request', sprintf( __( '%s must be an ISO 8601 date or time.', 'chatporch-ai-chatbot' ), $k ) );
			}
			$query[ $k ] = $ms;
		}
	}
	if ( ! empty( $input['topic'] ) ) {
		$query['tag'] = $input['topic'];
	}
	if ( ! empty( $input['cursor'] ) ) {
		$query['cursor'] = $input['cursor'];
	}
	return chatporch_ai_chatbot_site_api( 'GET', add_query_arg( array_map( 'rawurlencode', $query ), '/agents/{agent}/conversations' ) );
}

function chatporch_ai_chatbot_ability_get_conversation( $input ) {
	return chatporch_ai_chatbot_site_api( 'GET', '/agents/{agent}/conversations/' . rawurlencode( (string) $input['id'] ) );
}

function chatporch_ai_chatbot_ability_list_leads() {
	return chatporch_ai_chatbot_site_api( 'GET', '/agents/{agent}/leads' );
}

function chatporch_ai_chatbot_ability_set_button( $input ) {
	chatporch_ai_chatbot_set_floating_button( ! empty( $input['visible'] ) );
	return array( 'floatingButton' => ! empty( $input['visible'] ) );
}
