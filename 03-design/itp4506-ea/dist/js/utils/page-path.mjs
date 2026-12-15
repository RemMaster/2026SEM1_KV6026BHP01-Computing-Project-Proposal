const pagePath = () => {
    const path = window.location.pathname.split('.');
    const last = path.pop();
    if (last !== 'html') {
        let string = last;
        if (!string.endsWith('/')) {
            string += '/';
        }
        string += 'index';
        path.push(string);
    }
    return path.join('.');
}

export { pagePath };
