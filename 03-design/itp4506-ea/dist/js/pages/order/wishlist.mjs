import { buildNavBar } from "../../components/nav-bar.mjs";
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

// Load toys
let toyList = [];
$.getJSON('../data/toys.json', function (toys) {
    toyList = toys;
    const catalog = $('#toyCatalog');
    toys.forEach(toy => {
        const item = $(`
            <div class="col s12 m6 l4">
                <div class="card hoverable">
                    <div class="card-image">
                        <img src="${toy.image}" class="materialboxed !rounded-t-[12px] overflow-hidden" onerror="this.src='https://placehold.co/300?text=${toy.name}'">
                        <a class="btn-floating btn-large halfway-fab waves-effect waves-light pink" data-id="${toy.id}" id="add-to-wishlist-btn">
                            <i class="material-icons">add_shopping_cart</i>
                        </a>
                    </div>
                    <div class="card-content">
                        <span class="card-title">${toy.name}</span>
                        <p class="item-price">$${toy.price}</p>
                        <p class="grey-text">${toy.description}</p>
                        ${toy.customizable ? `
                            <div class="flex justify-end mt-2">
                                <span class="new badge badge-rounded pink badge-static" data-badge-caption="">
                                    <div class="flex items-center gap-1">
                                        <i class="material-icons !text-[16px] align-middle">build</i>
                                        <span class="item-custom">Customizable</span>
                                    </div>
                                </span>
                            </div>
                            ` : ''}
                    </div>
                </div>
            </div>
        `);

        const addToWishlistBtn = item.find('#add-to-wishlist-btn');

        const isInWishlist = wishlist.some(item => item.id === toy.id);
        if (isInWishlist) {
            updateWishlistBtn(addToWishlistBtn, true);
        }

        addToWishlistBtn.on('click', () => addToWishlist(toy.id));

        catalog.append(item);
    });
    $('.materialboxed').materialbox();
    updateWishlistUI();
});

const searchInput = $('#searchInput');
const clearSearchBtn = $('#clearSearchBtn');

searchInput.on('input', function () {
    const query = $(this).val().toLowerCase();
    $('#toyCatalog .card').each(function () {
        const card = $(this);
        console.log(card);
        const title = card.find('.card-title').text().toLowerCase();
        const description = card.find('.card-content p.grey-text').text().toLowerCase();
        const price = card.find('.item-price').text().toLowerCase();
        const custom = card.find('.item-custom').text().toLowerCase();
        if (title.includes(query) || description.includes(query) || price.includes(query) || custom.includes(query)) {
            card.parent().show();
        } else {
            card.parent().hide();
        }
    });
});

clearSearchBtn.on('click', function () {
    searchInput.val('');
    searchInput.trigger('input');
    // resize
    M.updateTextFields();
});

const updateWishlistBtn = (btn, inWishlist) => {
    if (inWishlist) {
        btn.removeClass('pink').children('i').text('check');
    } else {
        btn.addClass('pink').children('i').text('add_shopping_cart');
    }
}

function addToWishlist(toyId) {
    const isInWishlist = wishlist.some(item => item.id === toyId);

    if (isInWishlist) {
        const index = wishlist.findIndex(item => item.id === toyId);
        wishlist.splice(index, 1);
        localStorageUtil.setItem('wishlist', wishlist);
        updateWishlistBtn($(`[data-id="${toyId}"]#add-to-wishlist-btn`), false);
        M.toast({ html: `Removed from wishlist` });

    } else {
        const toy = toyList.find(t => t.id === toyId);
        wishlist.push({ ...toy, quantity: 1, customNotes: '' });
        localStorageUtil.setItem('wishlist', wishlist);
        updateWishlistBtn($(`[data-id="${toyId}"]#add-to-wishlist-btn`), true);
        M.toast({ html: `${toy.name} added to wishlist!` });
    }

    updateWishlistUI();
}

function updateWishlistUI(init = false) {
    // $('#goToOrderBtn').toggleClass('hidden', !(wishlist.length > 0));

    if (init) {
        $('#goToOrderBtn').removeClass('hidden');
    }

    if (wishlist.length > 0) {
        $('#goToOrderBtn').fadeIn(init ? 0 : 'fast');
    } else {
        $('#goToOrderBtn').fadeOut(init ? 0 : 'fast');
    }
}

// Initialize
updateWishlistUI(true);
