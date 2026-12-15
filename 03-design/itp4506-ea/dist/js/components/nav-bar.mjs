const _exampleConfig = {
    className: 'pink accent-2',
    href: '#!',
    logoSrc: '/images/logo.png',
    logoAlt: 'Smile Sunshine Toy Store',
    brandText: 'Smile & Sunshine',
    showBrandTextAlways: false,
    links: [
        { href: '/quote/sales-quotes.html', text: 'Quotes', icon: 'request_quote', active: true },
        { href: '/order/sales-orders.html', text: 'Orders', icon: 'shopping_cart' },
        { href: '/chats-sales.html', text: 'Chats', icon: 'chat' },
        { href: '/dashboard-sales.html', text: 'Dashboard', icon: 'dashboard' },
        { href: '/logout.html', text: 'Logout', icon: 'logout' },
    ]
};

const buildNavBar = (config) => {
    const navBar = $(`
        <div class="pb-[56px] sm:pb-[64px]">
            <ul id="slide-out" class="sidenav">
                <li class="mb-4">
                    <a class="sidenav-close" href="#!">
                        <i class="material-icons notranslate right !mr-0">close</i>
                        <span class="text-xl leading-[inherit]">${config.brandText}</span>
                    </a>
                </li>

                ${config.links.map(link => `
                    <li class="${link.active ? 'active' : ''}">
                        <a href="${link.href}" class="waves-effect block">
                            ${link.icon ? `
                                <i class="material-icons notranslate left">${link.icon}</i>
                            ` : ''}
                            <span>${link.text}</span>
                        </a>
                    </li>
                `).join('')}
            </ul>
            <nav class="${config.className} fixed top-0 z-[50]">
                <div class="nav-wrapper container">
                    <a href="#" data-target="slide-out" class="sidenav-trigger right waves-effect waves-light px-[18px] !mx-0">
                        <i class="material-icons notranslate">menu</i>
                    </a>

                    <a href="${config.href}" class="brand-logo left flex items-center h-full">
                        <img src="${config.logoSrc}" alt="${config.logoAlt}" class="w-[48px] mr-2">
                        <span class="!text-xl ml-5 ${config.showBrandTextAlways ? '' : 'hidden'} show-on-medium-and-down">${config.brandText}</span>
                    </a>

                    <ul class="right hide-on-med-and-down">
                        ${config.links.map(link => `
                            <li class="${link.active ? 'active' : ''}">
                                <a href="${link.href}" class="waves-effect waves-light block">
                                    ${link.icon ? `
                                        <i class="material-icons notranslate left !mr-2">${link.icon}</i>
                                    ` : ''}
                                    <span>${link.text}</span>
                                </a>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            </nav>
        </div>
    `);

    return navBar;
};

export { buildNavBar };
