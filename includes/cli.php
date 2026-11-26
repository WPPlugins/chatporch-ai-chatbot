<?php
/**
 * WP-CLI commands: `wp chatporch` and `wp chatporch config`.
 *
 * @package ChatporchAiChatbot
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Sets up the site's Chatporch AI chatbot and reads its conversations and leads.
 */
class Chatporch_AI_Chatbot_CLI {

	/**
	 * Shows whether the site is connected and the chatbot is answering, and what to do next.
	 *
	 * A pending connect moves forward each time this runs.
	 *
	 * ## OPTIONS
	 *
	 * [--format=<format>]
	 * : yaml or json.
	 * ---
	 * default: yaml
	 * ---
	 *
	 * @param array $args       Positional arguments.
	 * @param array $assoc_args Flags.
	 */
	public function status( $args, $assoc_args ) {
		self::print_value( chatporch_ai_chatbot_status(), $assoc_args );
	}

	/**
	 * Connects the site to Chatporch: creates its chatbot (free plan) and puts it on the site.
	 *
	 * Waits while Chatporch checks the site, then drafts the bot from the site's pages.
	 * If the email or site already has a Chatporch account, its owner must click Approve
	 * in an email; run `wp chatporch status` after they do.
	 *
	 * ## OPTIONS
	 *
	 * [--email=<email>]
	 * : The owner's email: their Chatporch sign-in, and where visitor contact requests go. Defaults to the site admin email.
	 *
	 * [--agree-terms]
	 * : Required. The site owner agrees to https://www.chatporch.com/legal/terms-of-service/ and https://www.chatporch.com/legal/privacy-policy/.
	 *
	 * [--preview]
	 * : Create a 30-day preview bot, for a site Chatporch can't reach. Local addresses get one anyway.
	 *
	 * [--[no-]wait]
	 * : Wait for Chatporch's check to finish. --no-wait returns once the connect has started.
	 * ---
	 * default: true
	 * ---
	 *
	 * [--skip-import]
	 * : Don't draft the bot from the site's pages after connecting.
	 *
	 * ## EXAMPLES
	 *
	 *     wp chatporch connect --email=owner@example.com --agree-terms
	 *
	 * @param array $args       Positional arguments.
	 * @param array $assoc_args Flags.
	 */
	public function connect( $args, $assoc_args ) {
		if ( empty( $assoc_args['agree-terms'] ) ) {
			WP_CLI::error( sprintf( 'Pass --agree-terms once the site owner has agreed to the Terms (%s) and Privacy Policy (%s).', CHATPORCH_AI_CHATBOT_TERMS_URL, CHATPORCH_AI_CHATBOT_PRIVACY_URL ) );
		}
		$email  = isset( $assoc_args['email'] ) ? sanitize_email( $assoc_args['email'] ) : (string) get_option( 'admin_email' );
		$result = chatporch_ai_chatbot_start_connect( $email, true, ! empty( $assoc_args['preview'] ) );
		if ( isset( $result['error'] ) ) {
			WP_CLI::error( $result['error'] . ' (' . $result['code'] . ')' );
		}
		if ( isset( $assoc_args['wait'] ) && ! $assoc_args['wait'] ) {
			WP_CLI::success( 'Connect started. Run `wp chatporch status` every few seconds until it settles.' );
			return;
		}

		WP_CLI::log( 'Chatporch is checking that this site is yours.' );
		$deadline = time() + 150;
		do {
			sleep( 3 );
			$status = chatporch_ai_chatbot_status();
			$setup  = $status['setup'];
		} while ( 'pending' === $status['connection'] && $setup && 'pending_approval' !== $setup['status'] && time() < $deadline );

		if ( 'connected' !== $status['connection'] ) {
			if ( $setup && 'pending_approval' === $setup['status'] ) {
				WP_CLI::warning( $status['nextStep'] );
				WP_CLI::log( 'Run `wp chatporch status` after approving.' );
				return;
			}
			if ( $setup && ! empty( $setup['detail'] ) ) {
				WP_CLI::log( 'What the check saw: ' . $setup['detail'] );
			}
			WP_CLI::error( $status['nextStep'] );
		}
		WP_CLI::success( 'Connected: ' . $status['agentKey'] . ( 'preview' === $status['mode'] ? ' (preview mode)' : '' ) . '.' );
		if ( $status['importPending'] && empty( $assoc_args['skip-import'] ) ) {
			$this->import( array(), array() );
		}
	}

	/**
	 * Stops waiting on a pending connect.
	 */
	public function cancel() {
		delete_transient( CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT );
		WP_CLI::success( 'Cancelled.' );
	}

	/**
	 * Drafts the bot's name, description and knowledge from the site's pages.
	 *
	 * Right after a connect the draft is saved. Later it's only printed; save what
	 * you want with `wp chatporch config set`.
	 *
	 * ## OPTIONS
	 *
	 * [--format=<format>]
	 * : Also print the draft, as yaml or json.
	 *
	 * @param array $args       Positional arguments.
	 * @param array $assoc_args Flags.
	 */
	public function import( $args, $assoc_args ) {
		WP_CLI::log( 'Reading the site\'s pages. This takes up to a minute.' );
		$res = self::check( chatporch_ai_chatbot_import() );
		if ( isset( $assoc_args['format'] ) ) {
			self::print_value( $res, $assoc_args );
		}
		if ( $res['applied'] ) {
			WP_CLI::success( sprintf( 'Saved a draft from %d pages. Review it with `wp chatporch config get`.', count( $res['pagesCrawled'] ) ) );
		} else {
			WP_CLI::success( 'Drafted but not saved, because the bot was already edited. Pass --format=json to see the draft.' );
		}
	}

	/**
	 * Lists visitors' conversations, newest first.
	 *
	 * ## OPTIONS
	 *
	 * [--since=<date>]
	 * : Only conversations active since this date or time.
	 *
	 * [--until=<date>]
	 * : Only conversations active until this date or time.
	 *
	 * [--topic=<topic>]
	 * : pricing, hours, location, booking, reschedule-cancel, services, products, policies, contact-human, complaint, hiring or other.
	 *
	 * [--cursor=<cursor>]
	 * : nextCursor from the previous page (printed with --format=json).
	 *
	 * [--format=<format>]
	 * : table, csv, json or yaml. json includes nextCursor and totals.
	 * ---
	 * default: table
	 * ---
	 *
	 * @param array $args       Positional arguments.
	 * @param array $assoc_args Flags.
	 */
	public function conversations( $args, $assoc_args ) {
		$res = self::check( chatporch_ai_chatbot_ability_list_conversations( $assoc_args ) );
		if ( 'json' === $assoc_args['format'] ) {
			WP_CLI::line( wp_json_encode( $res, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) );
			return;
		}
		$items = array_map(
			function ( $c ) {
				$c['lastMessageAt'] = Chatporch_AI_Chatbot_CLI::date( $c['lastMessageAt'] );
				return $c;
			},
			isset( $res['items'] ) ? $res['items'] : array()
		);
		WP_CLI\Utils\format_items( $assoc_args['format'], $items, array( 'id', 'lastMessageAt', 'messageCount', 'firstUserTag', 'hasLead', 'firstUserMessage' ) );
		if ( ! empty( $res['nextCursor'] ) ) {
			WP_CLI::log( 'More: --cursor=' . $res['nextCursor'] );
		}
	}

	/**
	 * Prints every message in one conversation.
	 *
	 * ## OPTIONS
	 *
	 * <id>
	 * : Conversation id from `wp chatporch conversations`.
	 *
	 * [--format=<format>]
	 * : yaml or json.
	 * ---
	 * default: yaml
	 * ---
	 *
	 * @param array $args       Positional arguments.
	 * @param array $assoc_args Flags.
	 */
	public function conversation( $args, $assoc_args ) {
		self::print_value( self::check( chatporch_ai_chatbot_ability_get_conversation( array( 'id' => $args[0] ) ) ), $assoc_args );
	}

	/**
	 * Lists contact requests visitors sent through the chat, newest first.
	 *
	 * ## OPTIONS
	 *
	 * [--format=<format>]
	 * : table, csv, json or yaml.
	 * ---
	 * default: table
	 * ---
	 *
	 * @param array $args       Positional arguments.
	 * @param array $assoc_args Flags.
	 */
	public function leads( $args, $assoc_args ) {
		$res   = self::check( chatporch_ai_chatbot_ability_list_leads() );
		$items = isset( $res['items'] ) ? $res['items'] : array();
		if ( 'json' !== $assoc_args['format'] ) {
			foreach ( $items as $i => $lead ) {
				$items[ $i ]['createdAt'] = self::date( $lead['createdAt'] );
			}
		}
		WP_CLI\Utils\format_items( $assoc_args['format'], $items, array( 'createdAt', 'name', 'email', 'phone', 'message', 'pageUrl', 'conversationId' ) );
	}

	/**
	 * Shows or hides the floating chat button.
	 *
	 * Hidden, visitors open the chat from the [chatporch_button] shortcode or any
	 * element with a data-chatporch-open attribute.
	 *
	 * ## OPTIONS
	 *
	 * <visibility>
	 * : show or hide.
	 * ---
	 * options:
	 *   - show
	 *   - hide
	 * ---
	 *
	 * @param array $args Positional arguments.
	 */
	public function button( $args ) {
		chatporch_ai_chatbot_set_floating_button( 'show' === $args[0] );
		WP_CLI::success( 'show' === $args[0] ? 'Floating button shown.' : 'Floating button hidden.' );
	}

	/**
	 * @param int $ms Unix milliseconds.
	 * @return string
	 */
	public static function date( $ms ) {
		return gmdate( 'Y-m-d H:i', (int) ( $ms / 1000 ) ) . ' UTC';
	}

	/**
	 * Exits on WP_Error.
	 *
	 * @param mixed $res Result.
	 * @return mixed
	 */
	public static function check( $res ) {
		if ( is_wp_error( $res ) ) {
			WP_CLI::error( $res->get_error_message() . ' (' . $res->get_error_code() . ')' );
		}
		return $res;
	}

	/**
	 * @param mixed $value      Value.
	 * @param array $assoc_args Flags; `format` json or yaml.
	 */
	public static function print_value( $value, $assoc_args ) {
		if ( isset( $assoc_args['format'] ) && 'json' === $assoc_args['format'] ) {
			WP_CLI::line( wp_json_encode( $value, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) );
			return;
		}
		WP_CLI::print_value( $value, array( 'format' => 'yaml' ) );
	}
}

/**
 * Reads and changes what the chatbot says and how it looks.
 *
 * Fields: name, businessDescription, fallbackInstruction, instructions, knowledge,
 * starterPrompts, dialogTitle, triggerLabel, themeOverrides, bookingUrl, leadEmail, contactFormUrl, model.
 * The bot answers visitors only while name, businessDescription and
 * fallbackInstruction are all filled in.
 */
class Chatporch_AI_Chatbot_Config_CLI {

	/**
	 * Prints the bot's settings, or one field.
	 *
	 * ## OPTIONS
	 *
	 * [<field>]
	 * : One field, printed raw (JSON for lists and objects).
	 *
	 * [--format=<format>]
	 * : yaml or json, for all fields.
	 * ---
	 * default: yaml
	 * ---
	 *
	 * @param array $args       Positional arguments.
	 * @param array $assoc_args Flags.
	 */
	public function get( $args, $assoc_args ) {
		$config = Chatporch_AI_Chatbot_CLI::check( chatporch_ai_chatbot_ability_get_config() );
		if ( empty( $args[0] ) ) {
			Chatporch_AI_Chatbot_CLI::print_value( $config, $assoc_args );
			return;
		}
		if ( ! array_key_exists( $args[0], $config ) ) {
			WP_CLI::error( 'Unknown field ' . $args[0] . '. Fields: ' . implode( ', ', array_keys( $config ) ) );
		}
		$v = $config[ $args[0] ];
		WP_CLI::line( is_string( $v ) ? $v : wp_json_encode( $v, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) );
	}

	/**
	 * Changes one field.
	 *
	 * ## OPTIONS
	 *
	 * <field>
	 * : Field name, e.g. knowledge.
	 *
	 * [<value>]
	 * : New value. Omit to read it from STDIN. starterPrompts and themeOverrides take JSON.
	 *
	 * [--json]
	 * : Parse the value as JSON (e.g. null to clear a field).
	 *
	 * ## EXAMPLES
	 *
	 *     wp chatporch config set fallbackInstruction "Ask them to call (555) 123-4567."
	 *     wp chatporch config set knowledge < knowledge.md
	 *     wp chatporch config set starterPrompts '[{"q":"What are your hours?"}]'
	 *
	 * @param array $args       Positional arguments.
	 * @param array $assoc_args Flags.
	 */
	public function set( $args, $assoc_args ) {
		$value = isset( $args[1] ) ? $args[1] : self::stdin();
		if ( ! empty( $assoc_args['json'] ) || in_array( $args[0], array( 'starterPrompts', 'themeOverrides' ), true ) ) {
			$value = self::decode( $value );
		}
		$this->save( array( $args[0] => $value ) );
	}

	/**
	 * Changes several fields from a JSON object.
	 *
	 * ## OPTIONS
	 *
	 * [<file>]
	 * : JSON file. Omit to read STDIN.
	 *
	 * ## EXAMPLES
	 *
	 *     echo '{"name":"Acme Bakery","businessDescription":"Bakery in Austin"}' | wp chatporch config update
	 *
	 * @param array $args Positional arguments.
	 */
	public function update( $args ) {
		if ( isset( $args[0] ) && ! is_readable( $args[0] ) ) {
			WP_CLI::error( 'Can\'t read ' . $args[0] );
		}
		$fields = self::decode( isset( $args[0] ) ? file_get_contents( $args[0] ) : self::stdin() ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- local CLI input file.
		if ( ! is_array( $fields ) || array() === $fields || array_keys( $fields ) === range( 0, count( $fields ) - 1 ) ) {
			WP_CLI::error( 'Expected a JSON object of fields.' );
		}
		$this->save( $fields );
	}

	/**
	 * @param array $fields Fields to PATCH.
	 */
	private function save( $fields ) {
		Chatporch_AI_Chatbot_CLI::check( chatporch_ai_chatbot_ability_update_config( $fields ) );
		WP_CLI::success( 'Saved ' . implode( ', ', array_keys( $fields ) ) . '. Live on the site within a minute.' );
	}

	/**
	 * @return string
	 */
	private static function stdin() {
		$value = file_get_contents( 'php://stdin' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- CLI input.
		return false === $value ? '' : rtrim( $value, "\r\n" );
	}

	/**
	 * @param string $raw JSON.
	 * @return mixed
	 */
	private static function decode( $raw ) {
		$value = json_decode( $raw, true );
		if ( null === $value && 'null' !== trim( $raw ) ) {
			WP_CLI::error( 'Invalid JSON: ' . json_last_error_msg() );
		}
		return $value;
	}
}

WP_CLI::add_command( 'chatporch', 'Chatporch_AI_Chatbot_CLI' );
WP_CLI::add_command( 'chatporch config', 'Chatporch_AI_Chatbot_Config_CLI' );
