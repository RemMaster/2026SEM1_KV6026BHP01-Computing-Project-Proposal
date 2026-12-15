import { buildNavBar } from "../../components/nav-bar.mjs";
import { getLoggedInUser } from "../../user.mjs";
import { localStorageUtil } from "../../utils/local-storage.mjs";

const navBarConfig = {
    className: 'pink accent-2',
    href: '/dashboard-customer.html',
    logoSrc: '/images/logo.png',
    logoAlt: 'Smile Sunshine Toy Store',
    brandText: 'Smile & Sunshine',
    showBrandTextAlways: false,
    links: [
        { href: '/chats-customer.html', text: 'Chats', icon: 'chat' },
        { href: '/quote/custom-toy.html', text: 'New Custom', icon: 'request_quote', active: true },
        { href: '/quote/quote-tracking.html', text: 'My Quotes', icon: 'emoji_people' },
        { href: '/order/wishlist.html', text: 'Wishlist', icon: 'shopping_cart' },
        { href: '/order/order-tracking.html', text: 'Tracking', icon: 'order_play' },
        { href: '/logout.html', text: 'Logout', icon: 'logout' },
    ]
};
$('#navBar').replaceWith(buildNavBar(navBarConfig));
$('.sidenav').sidenav();

const user = getLoggedInUser();

const toy = localStorageUtil.getItem('customToy');
$('#toySummary').html(`
    <table class="w-auto max-w-full detail-table">
        <tr>
            <td><strong>Name:</strong></td>
            <td class="!pl-4 !pb-1 text-xl">${toy.name}</td>
        </tr>
        <tr>
            <td><strong>Dimension:</strong></td>
            <td class="!pl-4 !pb-1">${toy.dimensions}</td>
        </tr>
        <tr>
            <td><strong>Material:</strong></td>
            <td class="!pl-4 !pb-1">${toy.material}</td>
        </tr>
        <tr>
            <td><strong>Quantity:</strong></td>
            <td class="!pl-4 !pb-1">${toy.quantity}</td>
        </tr>
        <tr>
            <td><strong>Color:</strong></td>
            <td class="!pl-4 !pb-1">${toy.pantone || 'Standard'}</td>
        </tr>
        <tr>
            <td><strong>Notes:</strong></td>
            <td class="!pl-4 !pb-1">${toy.notes || 'None'}</td>
        </tr>
        <tr>
            <td><strong>Sketch:</strong></td>
            <td class="!pl-4 !pb-1">${toy.sketch}</td>
        </tr>
    </table>
`);

$('#quotePaymentForm').submit(function (e) {
    e.preventDefault();
    const quote = {
        id: 'Q' + Date.now(),
        userEmail: user.email,
        toy: toy,
        payment: $('input[name=payment]:checked').val(),
        status: 'Pending',
        date: new Date().toISOString(),
        price: null,
        estDelivery: null
    };

    let quotes = localStorageUtil.getItem('quotes') || [];
    quotes.push(quote);
    localStorageUtil.setItem('quotes', quotes);
    localStorageUtil.removeItem('customToy');

    M.toast({ html: 'Quote request sent!' });
    setTimeout(() => window.goto('./quote-tracking.html'), 1500);
});
