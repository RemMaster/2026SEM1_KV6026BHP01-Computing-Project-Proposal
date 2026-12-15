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
        { href: '/quote/sales-quotes.html', text: 'Quotes', icon: 'request_quote', active: true },
        { href: '/order/sales-orders.html', text: 'Orders', icon: 'shopping_cart' },
        { href: '/logout.html', text: 'Logout', icon: 'logout' },
    ]
};
$('#navBar').replaceWith(buildNavBar(navBarConfig));
$('.sidenav').sidenav();

// === SALES QUOTE MANAGEMENT ===
if ($('#salesQuoteList').length) {
    const quotes = localStorageUtil.getItem('quotes') || [];
    const container = $('#salesQuoteList');

    quotes.forEach(q => {
        const card = $(`
            <div class="card cursor-pointer hoverable">
                <div class="card-content">
                    <div class="row valign-wrapper !mb-0">
                        <div class="col s8">

                            <div class="flex justify-between gap-4 items-center">
                                <strong class="text-xl">${q.toy.name}</strong>
                                <p class="text-xl"><strong>#${q.id}</strong></p>
                            </div>
                            <p class="!mb-2"><strong>By:</strong> ${q.userEmail}</p>
                            
                            <p><strong>Requested:</strong> ${new Date(q.date).toString()}</p>
                            <p><strong>Paid type:</strong> ${q.payment}</p>

                            <div>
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
                                </div>
                            </div>

                        </div>

                        <div class="col s4" id="action-section">
                            ${q.status === 'Pending' ? `
                            <button class="btn-small pink accent-2 waves-effect waves-light !rounded-full" id="gen-quote-btn">Generate quote</button>
                            ` : `
                            <p><strong class="text-xl">HK$${q.price}</strong><br><small><strong>Est Delivery: </strong>${q.estDelivery} days</small></p>
                            `}
                            <div class="input-field">
                                <select id="status-select">
                                    <option ${q.status === 'Pending' ? 'selected' : ''}>Pending</option>
                                    <option ${q.status === 'Quoted' ? 'selected' : ''}>Quoted</option>
                                    <option ${q.status === 'Accepted' ? 'selected' : ''}>Accepted</option>
                                    <option ${q.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `);

        const specsShort = card.find('#specs-short');
        const specsDetail = card.find('#specs-detail');
        specsDetail.hide();
        card.on('click', (e) => {
            if ($(e.target).parents('#action-section').length) {
                return;
            }

            if (specsDetail.is(':visible')) {
                card.removeClass('mb-8');
                specsDetail.slideUp('fast');
                specsShort.slideDown('fast');
            } else {
                card.addClass('mb-8');
                specsDetail.slideDown('fast');
                specsShort.slideUp('fast');
            }
        });

        card.find('#gen-quote-btn').on('click', () => {
            generateQuote(q.id);
        });

        card.find('#status-select').on('change', function () {
            updateQuoteStatus(q.id, this.value);
        });

        container.append(card);
    });

    $('select').formSelect();
}

// === SALES: Generate Quote ===
function generateQuote(quoteId) {
    const price = prompt("Enter quote price (HK$):");
    const delivery = prompt("Estimated delivery (e.g. 14 days):");
    if (price && delivery) {
        let quotes = localStorageUtil.getItem('quotes') || [];
        const q = quotes.find(x => x.id === quoteId);
        if (q) {
            q.price = price;
            q.estDelivery = delivery;
            q.status = 'Quoted';
            localStorageUtil.setItem('quotes', quotes);
            M.toast({ html: 'Quote generated!' });
            setTimeout(() => location.reload(), 1000);
        }
    } else {
        M.toast({ html: 'Quote generation cancelled.' });
    }
}

// === Update Status ===
function updateQuoteStatus(quoteId, status) {
    const quotes = localStorageUtil.getItem('quotes') || [];
    const q = quotes.find(x => x.id === quoteId);
    if (q) {
        q.status = status;
        localStorageUtil.setItem('quotes', quotes);
        M.toast({ html: `Status updated to ${status}` });
    }
}
