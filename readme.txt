=== Chatporch AI Chatbot ===
Contributors: chatporch
Tags: ai chatbot, chatbot, live chat, chat widget, customer support
Requires at least: 6.3
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

An AI chatbot for your website that answers visitor questions in your words, around the clock. Free plan, no credit card.

== Description ==

Chatporch puts an AI chat button on your WordPress site. Visitors ask questions and get answers built from what you've told the bot about your business. When it doesn't know, it says so and points them to your phone, email or booking link instead of making something up.

**What you get**

* **Set up in minutes.** Paste your website address in the Chatporch dashboard and it drafts the bot's knowledge from your pages. Edit anything in plain English.
* **Answers in your words.** You write who you are, what you offer and how the bot should talk. It stays inside that.
* **Lead capture.** The bot can show a contact form or your booking calendar inside the chat, filled in from the conversation.
* **Every conversation saved.** Read what visitors ask, grouped by topic, so you know what your site is missing.
* **Looks like your site.** Set colors, the button label and three starter questions that answer instantly.
* **Your own button.** Hide the floating button and open the chat from any link or button with the `[chatporch_button]` shortcode or a `data-chatporch-open` attribute.

**Plans**

* Free: 1 bot, 50 messages a month, no credit card.
* Starter: $19/month, 500 messages, smarter model, no Chatporch branding.
* Pro: $79/month, 2,500 messages.

See [chatporch.com/pricing](https://www.chatporch.com/pricing/) for current details.

== Installation ==

1. Install and activate the plugin.
2. Go to **Settings > Chatporch**. The page shows your site's domain.
3. Sign up free at [app.chatporch.com](https://app.chatporch.com/) and add an agent for that domain. Paste your website address to have it draft the bot's answers.
4. Back in **Settings > Chatporch**, click **Save**. The chat button appears on your site.

== Frequently Asked Questions ==

= Do I need a Chatporch account? =

Yes. The bot's knowledge, settings and conversations live in your Chatporch account. **The free plan needs no credit card.**

= Will it slow my site down? =

The widget loads asynchronously after your page, so it doesn't hold up rendering. It adds nothing to pages until you've connected an agent.

= Does it work with my theme or page builder? =

Yes. The chat runs in its own isolated layer, so theme styles don't leak into it and its styles don't leak into your theme.

= Can I open the chat from my own button? =

Yes. Add `[chatporch_button label="Ask us anything"]` to any page, or add the `data-chatporch-open` attribute to any link or button. Tick **Hide the floating button** in **Settings > Chatporch** to remove the default one.

= What happens when the bot doesn't know an answer? =

It tells the visitor and sends them to whatever you choose: your phone number, email, contact form or booking link.

= Where do I edit what the bot says? =

In your [Chatporch dashboard](https://app.chatporch.com/), on the agent's System prompt tab.

== External services ==

This plugin connects your site to Chatporch (https://www.chatporch.com), the hosted service that runs the chatbot. Nothing is sent until you connect an agent on the plugin's settings page.

* **Settings check:** when you open or save **Settings > Chatporch**, your server requests `https://embed.chatporch.com/v1/config` with your agent name and your site's address, to confirm the agent exists and may run on your domain.
* **Chat widget:** once connected, each page loads the widget script from `https://embed.chatporch.com/v1/chatporch.js`. The visitor's browser then fetches the bot's settings, and when a visitor chats, sends their messages, the address of the page they're on and their IP address (used for rate limiting) to Chatporch. Conversations are stored so you can read them in your dashboard. The widget keeps the open conversation in the browser's sessionStorage, which clears when the tab closes. It sets no cookies.
* **AI model:** Chatporch generates answers with Anthropic's Claude models. Visitor messages are sent to Anthropic for that purpose.

Chatporch [Terms of Service](https://www.chatporch.com/legal/terms-of-service/) and [Privacy Policy](https://www.chatporch.com/legal/privacy-policy/).

== Screenshots ==

1. The chat on a website, answering a visitor's question.
2. Building the bot from your website in the Chatporch dashboard.
3. Matching the widget to your site's colors.
4. Conversation topics: what your visitors actually ask.
5. The plugin's settings page.

== Changelog ==

= 1.0.0 =
* First release.
