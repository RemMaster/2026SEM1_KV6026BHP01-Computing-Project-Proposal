import { buildNavBar } from "../components/nav-bar.mjs";

const navBarConfig = {
    className: 'deep-purple accent-2',
    href: '/dashboard-sales.html',
    logoSrc: '/images/logo.png',
    logoAlt: 'Smile Sunshine Toy Store',
    brandText: 'Smile & Sunshine',
    showBrandTextAlways: false,
    links: [
        { href: '/chats-sales.html', text: 'Chats', icon: 'chat', active: true },
        { href: '/dashboard-sales.html', text: 'Dashboard', icon: 'dashboard' },
        { href: '/quote/sales-quotes.html', text: 'Quotes', icon: 'request_quote' },
        { href: '/order/sales-orders.html', text: 'Orders', icon: 'shopping_cart' },
        { href: '/logout.html', text: 'Logout', icon: 'logout' },
    ]
};
$('#navBar').replaceWith(buildNavBar(navBarConfig));
$('.sidenav').sidenav();

// --- Sales Chat Logic ---

// Mock Data for Incoming Chats
let chats = [
    {
        id: 1,
        customerName: 'John Doe',
        refType: 'order',
        refId: 'ORD-2025-001',
        lastMessage: 'Thank you for the update.',
        messages: [
            { sender: 'customer', text: 'Hi, when will this ship?', time: '10:00 AM' },
            { sender: 'me', text: 'Hello! It is scheduled for tomorrow.', time: '10:05 AM' },
            { sender: 'customer', text: 'Thank you for the update.', time: '10:06 AM' }
        ]
    },
    {
        id: 2,
        customerName: 'Jane Smith',
        refType: 'quote',
        refId: 'QUO-2025-885',
        lastMessage: 'Is the price negotiable?',
        messages: [
            { sender: 'system', text: 'Chat started for QUO-2025-885', time: '09:30 AM' },
            { sender: 'customer', text: 'Is the price negotiable for bulk orders?', time: '09:31 AM' }
        ]
    }
];

let currentChatId = null;

$(document).ready(function () {
    renderChatList();

    // Handle Send Message (Reply)
    $('#messageForm').submit(function (e) {
        e.preventDefault();
        const text = $('#messageInput').val().trim();
        if (!text || !currentChatId) return;

        const chat = chats.find(c => c.id === currentChatId);
        chat.messages.push({
            sender: 'me',
            text: text,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        chat.lastMessage = 'You: ' + text;

        $('#messageInput').val('');
        renderMessages(chat);
        renderChatList();
    });
});

function renderChatList() {
    const $list = $('#chatList');
    $list.empty();

    chats.forEach(chat => {
        const activeClass = chat.id === currentChatId ? 'active' : '';
        const icon = chat.refType === 'order' ? 'shopping_cart' : 'request_quote';
        const iconColor = chat.refType === 'order' ? 'blue' : 'orange';

        const html = `
            <a href="#!" class="collection-item avatar ${activeClass}" onclick="window.loadChat(${chat.id})">
                <i class="material-icons circle ${iconColor}">${icon}</i>
                <span class="title" style="font-weight:bold;">${chat.customerName}</span>
                <p class="grey-text truncate" style="font-size: 0.9rem;">
                    <span style="font-size: 0.8rem; font-weight: bold;">[${chat.refId}]</span> ${chat.lastMessage}
                </p>
            </a>
        `;
        $list.append(html);
    });
}

window.loadChat = function (id) {
    currentChatId = id;
    const chat = chats.find(c => c.id === id);

    renderChatList();

    $('#chatHeader').show();
    $('#inputArea').show();
    $('#chatTitle').text(chat.customerName);
    $('#chatRef').text(`${chat.refType.toUpperCase()} #${chat.refId}`);

    renderMessages(chat);
};

function renderMessages(chat) {
    const $area = $('#messagesArea');
    $area.empty();

    chat.messages.forEach(msg => {
        if (msg.sender === 'system') {
            $area.append(`<div class="center-align grey-text small" style="margin: 10px 0;">${msg.text}</div>`);
            return;
        }

        // Sales 'me' is sent (purple), Customer is received (grey)
        const type = msg.sender === 'me' ? 'sent' : 'received';
        const html = `
            <div class="message ${type}">
                <div>${msg.text}</div>
                <div style="font-size: 0.7rem; opacity: 0.7; text-align: right; margin-top: 4px;">${msg.time}</div>
            </div>
        `;
        $area.append(html);
    });

    $area.scrollTop($area[0].scrollHeight);
}
