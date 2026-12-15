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
        { href: '/quote/custom-toy.html', text: 'New Custom', icon: 'request_quote', active: true },
        { href: '/quote/quote-tracking.html', text: 'My Quotes', icon: 'emoji_people' },
        { href: '/order/wishlist.html', text: 'Wishlist', icon: 'shopping_cart' },
        { href: '/order/order-tracking.html', text: 'Tracking', icon: 'order_play' },
        { href: '/logout.html', text: 'Logout', icon: 'logout' },
    ]
};
$('#navBar').replaceWith(buildNavBar(navBarConfig));
$('.sidenav').sidenav();


const customToy = localStorageUtil.getItem('customToy');
if (customToy) {
    $('#toyName').val(customToy.name);
    $('#dimensions').val(customToy.dimensions);
    $('#pantone').val(customToy.pantone);
    $('#material').val(customToy.material);
    $('#quantity').val(customToy.quantity);
    $('#notes').val(customToy.notes);
}

$('select').formSelect();
M.updateTextFields(); // For file selector and pre-filled inputs

$('.materialize-textarea').each(function () {
    const textarea = $(this);
    const observer = new ResizeObserver(() => {
        console.log('Resizing textarea');
        M.textareaAutoResize(textarea);
    });
    observer.observe(this);
});

$('#submit-btn').on('click', function () {
    if ($('#material').val() === null) {
        M.toast({ html: 'Please select a material.' });
    }
});

$('#customToyForm').on('submit', function (e) {
    e.preventDefault();

    const toy = {
        name: $('#toyName').val().trim(),
        dimensions: $('#dimensions').val().trim(),
        pantone: $('#pantone').val().trim(),
        material: $('#material').val(),
        quantity: $('#quantity').val(),
        notes: $('#notes').val().trim(),
        sketch: $('#sketch')[0].files[0] ? 'Attached' : 'None'
    };
    localStorageUtil.setItem('customToy', toy);
    window.goto('./quote-form.html');
});
