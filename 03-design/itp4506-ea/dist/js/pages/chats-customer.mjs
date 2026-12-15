import { buildNavBar } from "../components/nav-bar.mjs";

const navBarConfig = {
    className: 'pink accent-2',
    href: '/dashboard-customer.html',
    logoSrc: '/images/logo.png',
    logoAlt: 'Smile Sunshine Toy Store',
    brandText: 'Smile & Sunshine',
    showBrandTextAlways: false,
    links: [
        { href: '/chats-customer.html', text: 'Chats', icon: 'chat', active: true },
        { href: '/quote/custom-toy.html', text: 'New Custom', icon: 'request_quote' },
        { href: '/quote/quote-tracking.html', text: 'My Quotes', icon: 'emoji_people' },
        { href: '/order/wishlist.html', text: 'Wishlist', icon: 'shopping_cart' },
        { href: '/order/order-tracking.html', text: 'Tracking', icon: 'order_play' },
        { href: '/logout.html', text: 'Logout', icon: 'logout' },
    ]
};
$('#navBar').replaceWith(buildNavBar(navBarConfig));
$('.sidenav').sidenav();

// --- Chat Logic Implementation ---

// Mock Data for Context Selection
const mockOrders = [
    { id: 'ORD-2025-001', date: '2025-12-01', status: 'Processing' },
    { id: 'ORD-2025-002', date: '2025-12-03', status: 'Shipped' }
];

const mockQuotes = [
    { id: 'QUO-2025-881', date: '2025-11-28', status: 'Pending' },
    { id: 'QUO-2025-885', date: '2025-12-04', status: 'Approved' }
];

// Mock Data for Existing Chats
let chats = [
    {
        id: 1,
        salesName: 'Sales Rep: Alice',
        refType: 'order',
        refId: 'ORD-2025-001',
        lastMessage: 'Thank you for the update.',
        messages: [
            { sender: 'me', text: 'Hi, when will this ship?', time: '10:00 AM' },
            { sender: 'sales', text: 'Hello! It is scheduled for tomorrow.', time: '10:05 AM' },
            { sender: 'me', text: 'Thank you for the update.', time: '10:06 AM' }
        ]
    }
];

let currentChatId = null;

$(document).ready(function() {
    // Initialize Materialize components
    $('.modal').modal();
    $('select').formSelect();

    renderChatList();

    // Handle Reference Type Change in Modal
    $('#referenceType').change(function() {
        const type = $(this).val();
        const $refSelect = $('#referenceId');
        $refSelect.empty().append('<option value="" disabled selected>Select Item</option>');
        
        let items = [];
        if (type === 'order') items = mockOrders;
        else if (type === 'quote') items = mockQuotes;

        items.forEach(item => {
            $refSelect.append(`<option value="${item.id}">${item.id} (${item.status})</option>`);
        });

        $refSelect.prop('disabled', false);
        $refSelect.formSelect();
    });

    // Enable Start Button when ID selected
    $('#referenceId').change(function() {
        $('#btnStartChat').removeClass('disabled');
    });

    // Handle Start New Chat
    $('#btnStartChat').click(function() {
        const refType = $('#referenceType').val();
        const refId = $('#referenceId').val();

        // Check if chat already exists
        const existingChat = chats.find(c => c.refType === refType && c.refId === refId);
        
        if (existingChat) {
            loadChat(existingChat.id);
        } else {
            const newChat = {
                id: Date.now(),
                salesName: 'Sales Support', // Default placeholder
                refType: refType,
                refId: refId,
                lastMessage: 'Chat started',
                messages: [
                    { sender: 'system', text: `Chat started for ${refType.toUpperCase()} #${refId}`, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }
                ]
            };
            chats.unshift(newChat);
            renderChatList();
            loadChat(newChat.id);
        }
        
        $('.modal').modal('close');
    });

    // Handle Send Message
    $('#messageForm').submit(function(e) {
        e.preventDefault();
        const text = $('#messageInput').val().trim();
        if (!text || !currentChatId) return;

        const chat = chats.find(c => c.id === currentChatId);
        chat.messages.push({
            sender: 'me',
            text: text,
            time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
        });
        chat.lastMessage = text;

        $('#messageInput').val('');
        renderMessages(chat);
        renderChatList(); // Update last message in sidebar
        
        // Simulate Sales Reply
        setTimeout(() => {
            chat.messages.push({
                sender: 'sales',
                text: 'We have received your message regarding ' + chat.refId,
                time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
            });
            chat.lastMessage = 'We have received your message...';
            if(currentChatId === chat.id) renderMessages(chat);
            renderChatList();
        }, 1500);
    });
});

function renderChatList() {
    const $list = $('#chatList');
    $list.empty();

    chats.forEach(chat => {
        const activeClass = chat.id === currentChatId ? 'active' : '';
        const icon = chat.refType === 'order' ? 'shopping_cart' : 'request_quote';
        
        const html = `
            <a href="#!" class="collection-item avatar ${activeClass}" onclick="window.loadChat(${chat.id})">
                <i class="material-icons circle pink accent-2">${icon}</i>
                <span class="title" style="font-weight:bold;">${chat.salesName}</span>
                <p class="grey-text truncate" style="font-size: 0.9rem;">
                    <span style="font-size: 0.8rem; font-weight: bold;">[${chat.refId}]</span> ${chat.lastMessage}
                </p>
            </a>
        `;
        $list.append(html);
    });
}

// Export to window for onclick access
window.loadChat = function(id) {
    currentChatId = id;
    const chat = chats.find(c => c.id === id);
    
    renderChatList(); // Refresh active state
    
    $('#chatHeader').show();
    $('#inputArea').show();
    $('#chatTitle').text(chat.salesName);
    $('#chatRef').text(`${chat.refType.toUpperCase()} #${chat.refId}`);
    
    renderMessages(chat);
};

function renderMessages(chat) {
    const $area = $('#messagesArea');
    $area.empty();

    chat.messages.forEach(msg => {
        if(msg.sender === 'system') {
            $area.append(`<div class="center-align grey-text small" style="margin: 10px 0;">${msg.text}</div>`);
            return;
        }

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
