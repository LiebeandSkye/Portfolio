export function isVisualPreviewable(language: string, code: string): boolean {
	const lang = (language || '').toLowerCase();
	if (['html', 'svg', 'sandbox', 'preview', 'ui'].includes(lang)) {
		return true;
	}
	if (lang === 'xml' && /<svg[\s>]/i.test(code)) {
		return true;
	}
	if (
		(lang === 'javascript' || lang === 'js' || lang === 'markup') &&
		/^\s*<!DOCTYPE html>|^\s*<(?:div|section|main|button|canvas|svg|style|form)\b/i.test(code)
	) {
		return true;
	}
	return false;
}

export function isJsConsoleRunnable(language: string, code: string): boolean {
	const lang = (language || '').toLowerCase();
	if (!['javascript', 'js'].includes(lang)) return false;
	if (/^\s*import\s+.*from\s+['"][^'"]+['"]/m.test(code)) return false;
	return true;
}

export function buildSandboxSrcDoc(rawCode: string, language?: string): string {
	const lang = (language || 'html').toLowerCase();
	const trimmed = (rawCode || '').trim();

	if (/<!DOCTYPE html>|<html[\s>]/i.test(trimmed)) {
		return trimmed;
	}

	const isSvg = lang === 'svg' || (/^<svg[\s>]/i.test(trimmed) && !/<script/i.test(trimmed));

	return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<script src="https://cdn.tailwindcss.com"></script>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 16px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, sans-serif;
    background-color: #0d1117;
    color: #e6edf3;
    min-height: 100vh;
    ${isSvg ? 'display: flex; align-items: center; justify-content: center;' : ''}
  }
</style>
</head>
<body>
${trimmed}
<script>
  window.addEventListener('error', function(e) {
    var errEl = document.getElementById('__saku_err');
    if (!errEl) {
      errEl = document.createElement('div');
      errEl.id = '__saku_err';
      errEl.style.cssText = 'position:fixed;bottom:8px;left:8px;right:8px;background:rgba(220,38,38,0.15);border:1px solid rgba(239,68,68,0.5);color:#fca5a5;padding:8px 12px;border-radius:8px;font-family:monospace;font-size:12px;z-index:50;';
      document.body.appendChild(errEl);
    }
    errEl.textContent = 'Runtime Error: ' + e.message;
  });
</script>
</body>
</html>`;
}
