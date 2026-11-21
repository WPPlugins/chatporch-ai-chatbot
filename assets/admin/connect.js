/**
 * Chatporch admin page: the connect flow, then mounting the editor bundle
 * (chatporch-admin.js). Config comes from window.chatporchConnect (includes/admin.php).
 */
(function () {
	'use strict';

	var cfg = window.chatporchConnect;
	if (!cfg) {
		return;
	}
	var S = cfg.strings;
	var card = document.getElementById('chatporch-connect');
	var form = document.getElementById('chatporch-connect-form');
	var statusEl = document.getElementById('chatporch-connect-status');
	var alertEl = document.getElementById('chatporch-connect-alert');
	var appEl = document.getElementById('chatporch-app');
	var manual = document.querySelector('.chatporch-manual');
	var timer = null;
	var unauthorized = false;

	function fmt(s) {
		var args = Array.prototype.slice.call(arguments, 1);
		var i = 0;
		return s.replace(/%s/g, function () {
			var v = args[i++];
			return v === undefined || v === null ? '' : String(v);
		});
	}

	function el(tag, props, children) {
		var node = document.createElement(tag);
		Object.keys(props || {}).forEach(function (k) {
			if (k === 'onclick') {
				node.addEventListener('click', props[k]);
			} else if (k === 'text') {
				node.textContent = props[k];
			} else {
				node.setAttribute(k, props[k]);
			}
		});
		(children || []).forEach(function (c) {
			node.append(c);
		});
		return node;
	}

	function p(text, cls) {
		return el('p', cls ? { class: cls, text: text } : { text: text });
	}

	function ajax(action, data) {
		var body = new URLSearchParams(Object.assign({ action: action, _ajax_nonce: cfg.nonce }, data || {}));
		return fetch(cfg.ajaxUrl, { method: 'POST', credentials: 'same-origin', body: body }).then(function (res) {
			return res.json().catch(function () {
				throw new Error('HTTP ' + res.status);
			});
		});
	}

	function stop() {
		clearTimeout(timer);
		timer = null;
	}

	function schedule(ms) {
		stop();
		timer = setTimeout(poll, ms);
	}

	function setAlert(nodes, type) {
		alertEl.replaceChildren.apply(alertEl, nodes || []);
		alertEl.className = 'chatporch-alert notice inline notice-' + (type || 'error');
		alertEl.hidden = !nodes || !nodes.length;
	}

	function showForm(alertNodes, type) {
		stop();
		setAlert(alertNodes, type);
		form.hidden = false;
		statusEl.hidden = true;
		if (manual) {
			manual.hidden = false;
		}
		card.hidden = false;
		var btn = form.querySelector('[type=submit]');
		if (btn) {
			btn.disabled = false;
		}
	}

	function showStatus(nodes) {
		setAlert(null);
		form.hidden = true;
		if (manual) {
			manual.hidden = true;
		}
		statusEl.replaceChildren.apply(statusEl, nodes);
		statusEl.hidden = false;
		card.hidden = false;
	}

	function spinner(text) {
		return el('p', { class: 'chatporch-working' }, [el('span', { class: 'spinner is-active' }), text]);
	}

	function previewOffer() {
		return [
			p(S.previewOffer),
			el('p', {}, [
				el('button', {
					type: 'button',
					class: 'button',
					text: S.usePreview,
					onclick: function () {
						connect(true);
					},
				}),
			]),
		];
	}

	// What support needs, in one copyable block. The request ID and cf-ray
	// let Chatporch find the failed check and the site's blocking rule.
	function helpNodes(d) {
		var details = [
			'Chatporch setup check failed',
			'Site: ' + cfg.siteUrl,
			'Error: ' + (d.code || 'unknown'),
			d.detail ? 'What Chatporch saw: ' + d.detail : '',
			'Time: ' + new Date(d.failedAt || Date.now()).toISOString(),
			d.requestId ? 'Request: ' + d.requestId : '',
			cfg.env,
		]
			.filter(Boolean)
			.join('\n');
		var box = el('textarea', { class: 'large-text code', rows: '8', readonly: 'readonly' });
		box.value = details;
		var copyBtn = el('button', {
			type: 'button',
			class: 'button',
			text: S.copyDetails,
			onclick: function () {
				var legacy = function () {
					box.select();
					document.execCommand('copy');
				};
				var done = navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(details).catch(legacy) : Promise.resolve(legacy());
				done.then(function () {
					copyBtn.textContent = S.copied;
				});
			},
		});
		var mail = el('a', {
			class: 'button',
			href: 'mailto:hi@chatporch.com?subject=' + encodeURIComponent('Chatporch setup: ' + cfg.host) + '&body=' + encodeURIComponent(details),
			text: S.emailUs,
		});
		return [p(S.stuck), box, el('p', {}, [copyBtn, ' ', mail])];
	}

	function failureNodes(d) {
		switch (d.code) {
			case 'verify_unreachable':
				return [p(fmt(S.verifyUnreachable, cfg.host))].concat(d.error ? [p(d.error, 'description')] : [], previewOffer(), helpNodes(d));
			case 'verify_blocked':
				return [p(d.cloudflare ? S.cloudflareSteps : S.verifyBlocked)].concat(helpNodes(d));
			case 'verify_mismatch':
				return [p(S.verifyMismatch)].concat(helpNodes(d));
			case 'server_error':
				return [p(d.error || fmt(S.network, d.code))].concat(helpNodes(d));
			case 'agent_managed':
				if (manual) {
					manual.open = true;
				}
				return [p(fmt(S.agentManaged, cfg.host))];
			case 'upgrade_required':
				return [p(S.upgrade)];
			case 'network':
				return [p(fmt(S.network, d.error))];
			default:
				return [p(d.error || fmt(S.network, d.code || ''))];
		}
	}

	function connect(preview) {
		preview = preview || cfg.local;
		var agree = form.querySelector('[name=agree]');
		if (preview ? !agree.reportValidity() : !form.reportValidity()) {
			return;
		}
		var email = form.querySelector('[name=email]');
		showStatus([spinner(S.working)]);
		ajax('chatporch_ai_chatbot_connect', {
			email: email ? email.value : '',
			agree: agree.checked ? '1' : '',
			preview: preview ? '1' : '',
		})
			.then(function (r) {
				if (!r.success) {
					showForm(failureNodes(r.data || {}));
					return;
				}
				render(r.data);
			})
			.catch(function (e) {
				showForm(failureNodes({ code: 'network', error: e.message }));
			});
	}

	function poll() {
		ajax('chatporch_ai_chatbot_poll')
			.then(function (r) {
				render(r.success ? r.data : Object.assign({ status: 'failed' }, r.data || {}));
			})
			.catch(function () {
				render({ status: 'retry' });
			});
	}

	function expires(at) {
		var t = typeof at === 'number' ? at : Date.parse(at);
		if (!at || isNaN(t)) {
			return null;
		}
		return p(fmt(S.pendingExpires, new Date(t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })), 'description');
	}

	function render(d) {
		switch (d.status) {
			case 'verifying':
				showStatus([spinner(S.verifying)]);
				schedule(3000);
				break;
			case 'pending_approval':
				showStatus(
					[
						el('h2', { text: fmt(S.pendingTitle, d.approverHint) }),
						p(S.pendingBody),
						p(fmt(S.pendingExisting, cfg.host)),
						expires(d.expiresAt),
						el('p', {}, [
							el('button', {
								type: 'button',
								class: 'button',
								text: S.cancel,
								onclick: function () {
									stop();
									ajax('chatporch_ai_chatbot_cancel').finally(function () {
										showForm();
									});
								},
							}),
						]),
					].filter(Boolean)
				);
				schedule(10000);
				break;
			case 'connected':
				stop();
				showStatus([spinner(S.connected)]);
				location.replace(cleanUrl());
				break;
			case 'claimed':
				stop();
				showStatus([
					p(S.claimed),
					el('p', {}, [
						el('button', {
							type: 'button',
							class: 'button button-primary',
							text: S.tryAgain,
							onclick: function () {
								location.replace(cleanUrl());
							},
						}),
					]),
				]);
				break;
			case 'none':
				showForm();
				break;
			case 'denied':
				showForm([p(S.denied)]);
				break;
			case 'expired':
				showForm([p(S.expired)]);
				break;
			case 'failed':
				showForm(failureNodes(d));
				break;
			default:
				// 'retry' or a status this version doesn't know: keep whatever is shown and try later.
				if (statusEl.hidden) {
					showStatus([spinner(S.retrying)]);
				}
				schedule(10000);
		}
	}

	function cleanUrl() {
		var u = new URL(location.href);
		u.searchParams.delete('chatporch_notice');
		u.searchParams.delete('chatporch_billing');
		return u.toString();
	}

	function onUnauthorized(reason) {
		if (unauthorized) {
			return;
		}
		unauthorized = true;
		if (appEl) {
			appEl.hidden = true;
		}
		if (reason === 'token_invalid') {
			ajax('chatporch_ai_chatbot_forget').catch(function () {});
			showForm([p(S.disconnected)]);
		} else {
			showForm([p(S.mismatch)], 'warning');
		}
	}

	form.addEventListener('submit', function (e) {
		e.preventDefault();
		connect(false);
	});

	var reconnect = document.getElementById('chatporch-reconnect');
	if (reconnect) {
		reconnect.addEventListener('click', function () {
			reconnect.parentNode.hidden = true;
			showForm();
			card.scrollIntoView({ behavior: 'smooth', block: 'start' });
		});
	}

	if (location.search.indexOf('chatporch_billing') !== -1 || location.search.indexOf('chatporch_notice') !== -1) {
		history.replaceState(null, '', cleanUrl());
	}

	if (cfg.app && appEl && window.ChatporchAdmin) {
		var opts = Object.assign({}, cfg.app, { onUnauthorized: onUnauthorized });
		delete opts.mode;
		window.ChatporchAdmin.mount(appEl, opts);
	}

	if (cfg.pending) {
		showStatus([spinner(S.verifying)]);
		poll();
	}
})();
