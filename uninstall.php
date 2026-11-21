<?php
/**
 * On delete: revokes this site's Chatporch token, then removes the plugin's settings.
 *
 * @package ChatporchAiChatbot
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

require_once __DIR__ . '/chatporch-ai-chatbot.php';

/**
 * Cleans up the current blog.
 */
function chatporch_ai_chatbot_uninstall_blog() {
	chatporch_ai_chatbot_revoke();
	delete_option( CHATPORCH_AI_CHATBOT_OPTION );
	delete_option( CHATPORCH_AI_CHATBOT_SITE_OPTION );
	delete_transient( CHATPORCH_AI_CHATBOT_SETUP_TRANSIENT );
}

if ( is_multisite() ) {
	foreach ( get_sites( array( 'fields' => 'ids', 'number' => 0 ) ) as $chatporch_ai_chatbot_blog_id ) {
		switch_to_blog( $chatporch_ai_chatbot_blog_id );
		chatporch_ai_chatbot_uninstall_blog();
		restore_current_blog();
	}
} else {
	chatporch_ai_chatbot_uninstall_blog();
}
