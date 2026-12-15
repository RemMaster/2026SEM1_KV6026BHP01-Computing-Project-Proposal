import { buildNavBar } from "../../components/nav-bar.mjs";
import { localStorageUtil } from "../../utils/local-storage.mjs";

const navBarConfig = {
    className: 'deep-purple accent-2',
    href: '/dashboard-sales.html',
    logoSrc: '/images/logo.png',
    logoAlt: 'Smile Sunshine Toy Store',
    brandText: 'Smile & Sunshine',
    showBrandTextAlways: false,
    links: [
        { href: '/chats-sales.html', text: 'Chats', icon: 'chat' },
        { href: '/dashboard-sales.html', text: 'Dashboard', icon: 'dashboard' },
        { href: '/quote/sales-quotes.html', text: 'Quotes', icon: 'request_quote' },
        { href: '/order/sales-orders.html', text: 'Orders', icon: 'shopping_cart', active: true },
        { href: '/logout.html', text: 'Logout', icon: 'logout' },
    ]
};
$('#navBar').replaceWith(buildNavBar(navBarConfig));
$('.sidenav').sidenav();

const orders = localStorageUtil.getItem('orders') || [];
const container = $('#salesOrders');

orders.forEach(order => {
    const card = $(`
        <div class="card cursor-pointer hoverable">
            <div class="card-content">
                <div class="row valign-wrapper !mb-0">
                    <div class="col s8">

                        <div class="flex justify-between gap-4 items-center">
                            <strong class="text-xl">Order</strong>
                            <p class="text-xl"><strong>#${order.id}</strong></p>
                        </div>
                        <p class="!mb-2"><strong>By:</strong> ${order.userEmail}</p>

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

                        <p class="absolute right-6 bottom-4 text-xl"><strong>Total:</strong> HK$${order.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}</p>
                    </div>
                    <div class="col s4" id="action-section">
                        <select id="status-select">
                            <option ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option ${order.status === 'Processing' ? 'selected' : ''}>Processing</option>
                            <option ${order.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                            <option ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    `);

    const itemsShort = card.find('#items-short');
    const itemsDetail = card.find('#items-detail');
    itemsDetail.hide();
    card.on('click', (e) => {
        if ($(e.target).parents('#action-section').length) {
            return;
        }

        if (itemsDetail.is(':visible')) {
            card.removeClass('mb-8');
            itemsDetail.slideUp('fast');
            itemsShort.fadeIn('fast');
        } else {
            card.addClass('mb-8');
            itemsDetail.slideDown('fast');
            itemsShort.fadeOut('fast');
        }
    });

    card.find('#status-select').on('change', function () {
        updateStatus(order.id, this.value);
    });

    container.append(card);
});

$('select').formSelect();

function updateStatus(orderId, newStatus) {
    const orders = localStorageUtil.getItem('orders') || [];
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        localStorageUtil.setItem('orders', orders);
        M.toast({ html: `Order ${orderId} updated to ${newStatus}` });
    }
}
