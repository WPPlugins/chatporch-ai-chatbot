<?php
/**
 * Removes the plugin's settings when it is deleted.
 *
 * @package ChatporchAiChatbot
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'chatporch_ai_chatbot_settings' );
