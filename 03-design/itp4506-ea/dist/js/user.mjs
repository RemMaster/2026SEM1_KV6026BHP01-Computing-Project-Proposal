import { localStorageUtil } from "./utils/local-storage.mjs";

const tryGetLoggedInUser = () => {
    const allUsers = localStorageUtil.getItem('loggedInUser') || {};
    return allUsers[window.sid] || null;
}

const getLoggedInUser = () => {
    const allUsers = localStorageUtil.getItem('loggedInUser') || {};
    if (!(window.sid in allUsers)) {
        const urlParams = new URLSearchParams(location.search);
        urlParams.delete('sid');

        const oldSearch = urlParams.toString();
        urlParams.set('backto', encodeURIComponent(location.pathname + (oldSearch ? '?' + oldSearch : '') + location.hash));

        window.goto('/index.html' + '?' + urlParams.toString());
        throw new Error('No logged-in user for current session.');
    }
    return allUsers[window.sid];
}

const addLoggedInUser = (user) => {
    const allUsers = localStorageUtil.getItem('loggedInUser') || {};
    allUsers[window.sid] = user;
    localStorageUtil.setItem('loggedInUser', allUsers);
}

const removeLoggedInUser = () => {
    const allUsers = localStorageUtil.getItem('loggedInUser') || {};
    delete allUsers[window.sid];
    localStorageUtil.setItem('loggedInUser', allUsers);
}

export {
    tryGetLoggedInUser,
    getLoggedInUser,
    addLoggedInUser,
    removeLoggedInUser
}
