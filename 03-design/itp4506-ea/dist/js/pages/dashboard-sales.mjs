import { getLoggedInUser } from "../user.mjs";
import { buildNavBar } from "../components/nav-bar.mjs";
import { localStorageUtil } from "../utils/local-storage.mjs";

const navBarConfig = {
    className: 'deep-purple accent-2',
    href: '/dashboard-sales.html',
    logoSrc: '/images/logo.png',
    logoAlt: 'Smile Sunshine Toy Store',
    brandText: 'Smile & Sunshine',
    showBrandTextAlways: false,
    links: [
        { href: '/chats-sales.html', text: 'Chats', icon: 'chat' },
        { href: '/dashboard-sales.html', text: 'Dashboard', icon: 'dashboard' , active: true},
        { href: '/quote/sales-quotes.html', text: 'Quotes', icon: 'request_quote' },
        { href: '/order/sales-orders.html', text: 'Orders', icon: 'shopping_cart' },
        { href: '/logout.html', text: 'Logout', icon: 'logout' },
    ]
};
$('#navBar').replaceWith(buildNavBar(navBarConfig));

$('.sidenav').sidenav();

// Get logged-in user
const user = getLoggedInUser();
if (user && user.type === 'sales') {
    $('#staffName').text(user.name);
} else {
    window.goto('/index.html');
}

// Load orders
const orders = localStorageUtil.getItem('orders') || [];
const statusCount = { Pending: 0, Processing: 0, Shipped: 0, Delivered: 0 };
const recentOrders = orders.slice(-5).reverse(); // Last 5

orders.forEach(o => statusCount[o.status]++);

// Update counters
$('#pendingCount').text(statusCount.Pending);
$('#processingCount').text(statusCount.Processing);
$('#shippedCount').text(statusCount.Shipped);
$('#deliveredCount').text(statusCount.Delivered);

// Chart
const ctx = document.getElementById('orderChart').getContext('2d');
new Chart(ctx, {
    type: 'doughnut',
    data: {
        labels: ['Pending', 'Processing', 'Shipped', 'Delivered'],
        datasets: [{
            data: Object.values(statusCount),
            backgroundColor: ['#FF9800', '#2196F3', '#00BCD4', '#4CAF50'],
            borderWidth: 2,
            borderColor: '#fff'
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: { position: 'bottom' }
        },
        animation: {
            animateScale: true,
            animateRotate: true
        }
    }
});

const qctx = document.getElementById('quoteChart').getContext('2d');
const qdata = { Pending: 0, Quoted: 0, Accepted: 0, Rejected: 0 };
localStorageUtil.getItem('quotes')?.forEach(q => qdata[q.status]++);

new Chart(qctx, {
    type: 'bar',
    data: {
        labels: Object.keys(qdata),
        datasets: [{
            label: 'Quotes',
            data: Object.values(qdata),
            backgroundColor: ['#FF9800', '#2196F3', '#4CAF50', '#F44336']
        }]
    },
    options: { responsive: true, scales: { y: { beginAtZero: true } } }
});

// Recent Orders List
const recentList = $('#recentOrders');
if (recentOrders.length === 0) {
    recentList.append('<li class="collection-item center grey-text">No orders yet</li>');
} else {
    recentOrders.forEach(order => {
        const badgeClass = {
            'Pending': 'orange',
            'Processing': 'blue',
            'Shipped': 'teal',
            'Delivered': 'green'
        }[order.status];

        recentList.append(`
            <li class="collection-item avatar">
                <i class="material-icons circle pink accent-2">shopping_bag</i>
                <span class="title"><strong>#${order.id}</strong></span>
                <p>${order.userEmail}<br>
                    ${order.items.length} item(s) • ${order.deliveryDate || 'TBD'}
                </p>
                <a class="secondary-content">
                    <span class="new badge badge-rounded ${badgeClass}" data-badge-caption="${order.status}"></span>
                </a>
            </li>
        `);
    });
}