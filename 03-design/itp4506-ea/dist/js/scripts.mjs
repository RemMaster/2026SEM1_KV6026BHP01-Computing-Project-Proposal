import { SessionIdManager } from './session.mjs';
import { pagePath } from './utils/page-path.mjs';

// Initialize it
const mgr = new SessionIdManager('sid');  // → adds ?sid=abc123 to URL and keeps it forever
window.sid = mgr.sessionId;

$(() => {
    const currentPage = pagePath();
    console.log(`Current page path: ${currentPage}`);
    import(`./pages${currentPage}.mjs`).then((module) => {
        if (module && module.init) {
            module.init();
        }
    }).catch((error) => {
        const expected = import.meta.resolve(`./pages${currentPage}.mjs`);
        const pathOnly = expected.replace(location.origin, '');
        console.warn(`Please create ${pathOnly} to handle this page's specific scripts.`);
        console.error(error);
    });
});
