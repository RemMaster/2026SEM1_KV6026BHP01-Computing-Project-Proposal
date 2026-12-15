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
        { href: '/order/wishlist.html', text: 'Wishlist', icon: 'shopping_cart', active: true },
        { href: '/order/order-tracking.html', text: 'Tracking', icon: 'order_play' },
        { href: '/logout.html', text: 'Logout', icon: 'logout' },
    ]
};
$('#navBar').replaceWith(buildNavBar(navBarConfig));
$('.sidenav').sidenav();

const wishlist = localStorageUtil.getItem('wishlist') || [];
const user = getLoggedInUser();

$('.datepicker').datepicker({
    minDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    format: 'yyyy-mm-dd'
});

// Display wishlist
const container = $('#wishlistItems');
let total = 0;

wishlist.forEach((item, index) => {
    total += item.price * item.quantity;

    const current = $(`
    <div class="card">
        <div class="card-content">
            <div class="flex gap-7 !mb-0">
                <div class="flex-shrink-0">
                    <img src="${item.image}" class="responsive-img object-cover !w-32 !h-32 rounded-[12px] overflow-hidden" alt="${item.name}" />
                </div>
                <div class="w-full">
                    <p class="!mb-4"><strong class="text-xl">${item.name}</strong></p>
                    <p class="!mb-4">
                        <span><strong>Qty:</strong></span>
                        <button class="waves-circle btn-flat !p-0" id="increase-btn"><i class="material-icons">remove</i></button>
                        <span id="qty-${index}" class="align-middle font-[600]">${item.quantity}</span>
                        <button class="waves-circle btn-flat !p-0" id="decrease-btn"><i class="material-icons">add</i></button>

                        <span class="py-2 right"><strong id="price-${index}">HK$${(item.price * item.quantity).toFixed(2)}</strong></span>
                    </p>
                    
                    ${item.customizable ? `
                        <div class="input-field">
                        <textarea id="notes-${index}" class="materialize-textarea" placeholder="Custom notes (color, size, etc.)"></textarea>
                        </div>` : ''}
                    
                    <p class="flex justify-end w-full">
                        <button class="pink-text btn-flat btn-underline !rounded-full" id="remove-btn">Remove</button>
                    </p>
                </div>
            </div>
        </div>
    </div>`);

    current.find(`#increase-btn`).on('click', () => {
        updateQty(item.id, -1);
        const quantity = getWishlistValue(item.id, 'quantity');
        const amount = getWishlistValue(item.id, 'price') * quantity;
        current.find(`#qty-${index}`).text(getWishlistValue(item.id, 'quantity'));
        current.find(`#price-${index}`).text(`HK$${amount.toFixed(2)}`);
    });
    current.find(`#decrease-btn`).on('click', () => {
        updateQty(item.id, 1);
        const quantity = getWishlistValue(item.id, 'quantity');
        const amount = getWishlistValue(item.id, 'price') * quantity;
        current.find(`#qty-${index}`).text(getWishlistValue(item.id, 'quantity'));
        current.find(`#price-${index}`).text(`HK$${amount.toFixed(2)}`);
    });
    current.find(`#remove-btn`).on('click', () => {
        removeItem(item.id);
        current.remove();
    });
    if (item.customizable) {
        current.find(`#notes-${index}`).val(item.customNotes);
        current.find(`#notes-${index}`).on('input', (e) => {
            const itemIndex = wishlist.findIndex(i => i.id === item.id);
            if (itemIndex !== -1) {
                wishlist[itemIndex].customNotes = e.target.value;
                localStorageUtil.setItem('wishlist', wishlist);
            }
        });
    }

    container.append(current);
});

const getWishlistValue = (id, field) => {
    const item = wishlist.find(i => i.id === id);
    return item ? item[field] : null;
}

const updateQty = (id, change) => {
    const itemIndex = wishlist.findIndex(i => i.id === id);
    if (itemIndex !== -1) {
        wishlist[itemIndex].quantity = Math.max(1, wishlist[itemIndex].quantity + change);
    }
    localStorageUtil.setItem('wishlist', wishlist);
    updateSummaryUI();
}

const removeItem = (id) => {
    const itemIndex = wishlist.findIndex(i => i.id === id);
    if (itemIndex !== -1) {
        wishlist.splice(itemIndex, 1);
    }
    localStorageUtil.setItem('wishlist', wishlist);
    updateSummaryUI();
}

const updateSummaryUI = () => {
    total = 0;
    wishlist.forEach((item) => {
        total += item.price * item.quantity;
    });

    const subtotalAmount = $('#subtotalAmount');
    const deliveryFee = $('#deliveryFee');
    const totalAmount = $('#totalAmount');

    subtotalAmount.text(`HK$${total.toFixed(2)}`);
    const shipping = 0;
    deliveryFee.text(`HK$${shipping.toFixed(2)}`);
    totalAmount.text(`HK$${(total + shipping).toFixed(2)}`);
}

updateSummaryUI();

// Submit order
$('#paymentForm').on('submit', function (e) {
    e.preventDefault();
    const order = {
        id: 'ORD' + Date.now(),
        userEmail: user.email,
        items: wishlist,
        payment: $('input[name=payment]:checked').val(),
        deliveryDate: $('#deliveryDate').val(),
        status: 'Pending',
        orderDate: new Date().toISOString()
    };

    let orders = localStorageUtil.getItem('orders') || [];
    orders.push(order);
    localStorageUtil.setItem('orders', orders);
    localStorageUtil.removeItem('wishlist');

    M.toast({ html: 'Order confirmed! Redirecting...' });
    setTimeout(() => window.goto('./order-tracking.html'), 1500);
});
