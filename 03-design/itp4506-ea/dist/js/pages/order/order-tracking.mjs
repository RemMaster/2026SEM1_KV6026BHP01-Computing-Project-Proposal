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
        { href: '/quote/quote-tracking.html', text: 'My Quotes', icon: 'emoji_people' },
        { href: '/order/wishlist.html', text: 'Wishlist', icon: 'shopping_cart' },
        { href: '/order/order-tracking.html', text: 'Tracking', icon: 'order_play', active: true },
        { href: '/logout.html', text: 'Logout', icon: 'logout' },
    ]
};
$('#navBar').replaceWith(buildNavBar(navBarConfig));
$('.sidenav').sidenav();

const user = getLoggedInUser();
const orders = localStorageUtil.getItem('orders') || [];
const userOrders = orders.filter(o => o.userEmail === user.email);

const container = $('#orderList');
if (userOrders.length === 0) {
    container.html('<p class="center grey-text">No orders yet.</p>');
} else {
    userOrders.forEach(order => {
        const statusColor = order.status === 'Pending' ? 'orange' : order.status === 'Processing' ? 'blue' : 'green';
        const item = $(`
            <div class="card cursor-pointer waves-effect block hoverable">
                <div class="card-content relative">
                    <span class="card-title">
                        <div class="flex justify-between gap-4 items-center">
                            <strong>Order</strong>
                            <span>#${order.id}</span>
                        </div>
                    </span>
                    <p><strong>Date:</strong> ${new Date(order.orderDate).toDateString()}</p>
                    <p><strong>Items:</strong>
                        <span id="items-short">${order.items.map(i => i.name).join(', ')}</span>
                        <div id="items-detail">
                            <div class="m-2 p-4 grey lighten-4 rounded-[12px]">
                                <div class="flex flex-col gap-4">
                                    ${order.items.map(i => `
                                        <div class="flex gap-4">
                                            <div class="flex-shrink-0">
                                                <img src="${i.image}" alt="${i.name}" class="!z-[initial] w-16 h-16 object-cover rounded-[8px]"/>
                                            </div>
                                            <div class="flex flex-col gap-2 flex-grow">
                                                <span class="font-[600] text-lg">${i.name}</span>
                                                <span class="text-sm grey-text text-darken-1"
                                                >${i.customNotes || ''}</span>
                                                <span class="flex gap-4 justify-between">
                                                    <span>Qty: ${i.quantity}</span>
                                                    <span>HK$${(i.price * i.quantity).toFixed(2)}</span>
                                                </span>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        </div>
                    </p>
                    
                    <p><strong>Pay with:</strong> ${order.payment}</p>
                    <p><strong>Preferred At:</strong> ${order.deliveryDate || 'N/A'}</p>
                    <p>
                        <strong>Status:</strong>
                        <span class="new badge badge-rounded badge-static ${statusColor} !py-[2px]" data-badge-caption="${order.status}"></span>
                    </p>

                    <p class="absolute right-6 bottom-4 text-xl"><strong>Total:</strong> HK$${order.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}</p>
                </div>
            </div>
        `);
        const itemsShort = item.find('#items-short');
        const itemsDetail = item.find('#items-detail');
        itemsDetail.hide();
        item.on('click', () => {
            if (itemsDetail.is(':visible')) {
                item.removeClass('mb-8');
                itemsDetail.slideUp('fast');
                itemsShort.fadeIn('fast');
            } else {
                item.addClass('mb-8');
                itemsDetail.slideDown('fast');
                itemsShort.fadeOut('fast');
            }
        });
        container.append(item);
    });
}