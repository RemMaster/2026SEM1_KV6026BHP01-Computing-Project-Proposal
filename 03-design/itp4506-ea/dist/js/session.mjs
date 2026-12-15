class SessionIdManager {
    constructor(paramName = 'sid') {
        this.paramName = paramName;
        this.sessionId = this.getOrCreateSessionId();

        // Step 1: Ensure SID is in current URL immediately
        this.ensureSidInUrl();

        // Step 2: Monkey-patch your custom window.goto()
        this.patchWindowGoto();

        // Step 3: Hook all <a> clicks (same-origin only)
        this.hookAnchorClicks();
    }

    // Get SID from URL → localStorage → generate new
    getOrCreateSessionId() {
        const params = new URLSearchParams(location.search);
        let sid = params.get(this.paramName);

        if (!sid) {
            sid = this.generateId();
        }

        return sid;
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    }

    // Always add/replace the SID in current URL (silently)
    ensureSidInUrl() {
        if (new URLSearchParams(location.search).has(this.paramName)) return;

        const url = new URL(location.href);
        url.searchParams.set(this.paramName, this.sessionId);
        history.replaceState(null, '', url.pathname + url.search + url.hash);
    }

    // Patch your custom redirect function
    patchWindowGoto() {
        const originalGoto = window.goto;
        const manager = this;

        window.goto = function (url) {
            const finalUrl = manager.appendSidToUrl(url);
            // Use replace() to avoid polluting history with sid-added entries
            location.replace(finalUrl);
        };

        // Preserve name for debugging
        try { Object.defineProperty(window.goto, 'name', { value: 'goto' }); } catch (e) { }
    }

    // Hook all <a> clicks that stay on same origin
    hookAnchorClicks() {
        document.addEventListener('click', (e) => {
            const a = e.target.closest('a');
            if (!a || a.target || a.hasAttribute('download') || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;

            const href = a.getAttribute('href');
            if (!href || href.startsWith('http') && !href.startsWith(location.origin)) return; // external

            if (href.startsWith('#') || (href.startsWith(location.pathname + '#'))) return; // same-page anchor

            // Internal link → rewrite URL with SID just before navigation
            const finalUrl = this.appendSidToUrl(href);
            if (finalUrl !== href) {
                e.preventDefault();
                location.href = finalUrl;  // or location.replace() if you don't want back button clutter
            }
        }, true); // useCapture = true to catch early
    }

    // Helper: always return URL with ?sid=xxx (preserves hash, existing params)
    appendSidToUrl(url) {
        const absUrl = new URL(url, location.href);
        absUrl.searchParams.set(this.paramName, this.sessionId);
        return absUrl.href;
    }
}

export {
    SessionIdManager
}