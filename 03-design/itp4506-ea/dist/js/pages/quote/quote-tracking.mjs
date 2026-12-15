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
        { href: '/quote/custom-toy.html', text: 'New Custom', icon: 'request_quote' },
        { href: '/quote/quote-tracking.html', text: 'My Quotes', icon: 'emoji_people', active: true },
        { href: '/order/wishlist.html', text: 'Wishlist', icon: 'shopping_cart' },
        { href: '/order/order-tracking.html', text: 'Tracking', icon: 'order_play' },
        { href: '/logout.html', text: 'Logout', icon: 'logout' },
    ]
};
$('#navBar').replaceWith(buildNavBar(navBarConfig));
$('.sidenav').sidenav();

const user = getLoggedInUser();
const quotes = localStorageUtil.getItem('quotes') || [];
const userQuotes = quotes.filter(q => q.userEmail === user.email);

const container = $('#quoteList');
if (userQuotes.length === 0) {
    container.html('<p class="center grey-text">No quotes yet.</p>');
} else {
    userQuotes.forEach(q => {
        let statusColor = 'grey';
        if (q.status === 'Pending') {
            statusColor = 'orange';
        } else if (q.status === 'Quoted') {
            statusColor = 'blue';
        } else if (q.status === 'Accepted') {
            statusColor = 'green';
        } else if (q.status === 'Rejected') {
            statusColor = 'red';
        }

        const card = $(`
            <div class="card cursor-pointer waves-effect block hoverable">
                <div class="card-content">
                    <span class="card-title">
                        <div class="flex justify-between gap-4 items-center">
                            <strong>${q.toy.name}</strong>
                            <span>#${q.id}</span>
                        </div>
                    </span>
                    <p><strong>Requested:</strong> ${new Date(q.date).toString()}</p>
                    <p><strong>Paid type:</strong> ${q.payment}</p>

                    <div class="flex flex-col">
                        <div id="specs-detail">
                            <div class="m-2 p-4 grey lighten-4 rounded-[12px] relative">
                                <span class="absolute top-4 right-4">
                                    <span class="new badge badge-rounded badge-static grey !py-[2px] !font-[600]" data-badge-caption="Specifications"></span>
                                </span>
                                <table class="w-auto max-w-full detail-table">
                                    <tr>
                                        <td><strong>Dimension:</strong></td>
                                        <td class="!pl-4 !pb-1">${q.toy.dimensions}</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Material:</strong></td>
                                        <td class="!pl-4 !pb-1">${q.toy.material}</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Quantity:</strong></td>
                                        <td class="!pl-4 !pb-1">${q.toy.quantity}</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Color:</strong></td>
                                        <td class="!pl-4 !pb-1">${q.toy.pantone || 'Standard'}</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Notes:</strong></td>
                                        <td class="!pl-4 !pb-1">${q.toy.notes || 'None'}</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Sketch:</strong></td>
                                        <td class="!pl-4 !pb-1">${q.toy.sketch}</td>
                                    </tr>
                                </table>
                            </div>
                        </div>

                        <div id="specs-short">
                            <div class="divider my-2"></div>
                            <p><strong>Dimension:</strong> ${q.toy.dimensions}<strong> | Material:</strong> ${q.toy.material}</p>
                            <p><strong>Quantity:</strong> ${q.toy.quantity}<strong> | Color:</strong> ${q.toy.pantone || 'Standard'}</p>
                            <p><strong>Notes:</strong> ${q.toy.notes || 'None'}</p>
                            <p><strong>Sketch:</strong> ${q.toy.sketch}</p>
                            <div class="divider my-2"></div>
                        </div>
                    </div>

                    ${q.price ? `
                        <div class="flex flex-col">
                            <div id="price-detail">
                                <div class="m-2 p-4 yellow lighten-4 rounded-[12px] relative">
                                    <span class="absolute top-4 right-4">
                                        <span class="new badge badge-rounded badge-static grey !py-[2px] !font-[600]" data-badge-caption="Quote Details"></span>
                                    </span>
                                    <p><strong>Price:</strong> HK$${q.price}</p>
                                    <p><strong>Estimated Delivery Time:</strong> ${q.estDelivery} days</p>
                                </div>
                            </div>
                            <div id="price-short">
                                <p><strong>Price:</strong> HK$${q.price}<strong> | Est Delivery:</strong> ${q.estDelivery} days</p>
                                <div class="divider my-2"></div>
                            </div>
                        </div>
                    ` : ''}
                    <p>
                        <strong>Status:</strong>
                        <span class="new badge badge-rounded badge-static ${statusColor} !py-[2px]" data-badge-caption="${q.status}"></span>
                    </p>
                </div>
            </div>
        `);

        const specsShort = card.find('#specs-short');
        const specsDetail = card.find('#specs-detail');
        const priceShort = card.find('#price-short');
        const priceDetail = card.find('#price-detail');
        priceDetail.hide();
        specsDetail.hide();
        card.on('click', () => {
            if (specsDetail.is(':visible')) {
                card.removeClass('mb-8');
                specsDetail.slideUp('fast');
                specsShort.slideDown('fast');

                priceDetail.slideUp('fast');
                priceShort.slideDown('fast');
            } else {
                card.addClass('mb-8');
                specsDetail.slideDown('fast');
                specsShort.slideUp('fast');

                priceDetail.slideDown('fast');
                priceShort.slideUp('fast');
            }
        });

        container.append(card);
    });
}
