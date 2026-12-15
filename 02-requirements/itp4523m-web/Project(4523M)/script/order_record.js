document.addEventListener('DOMContentLoaded', function() {
    let orders = [
        { id: 2, order_date: '2022-07-10 08:08:10', address: 'Hong Kong', delivery_date: '2023-01-15', amount: 600 },
        { id: 4, order_date: '2022-02-03 19:28:18', address: 'VTC', delivery_date: '2023-07-04', amount: 10440 },
        { id: 1, order_date: '2021-01-24 15:17:53', address: 'IVE', delivery_date: '2023-09-18', amount: 5029 },
        { id: 3, order_date: '2021-03-08 11:02:22', address: 'IVE', delivery_date: '2023-02-24', amount: 1234 },
        { id: 5, order_date: '2021-05-14 18:11:38', address: 'IVE', delivery_date: '2023-04-01', amount: 2234 },
    ];

    let orderDetails = [
        { order_id: 2, item_id: 1, item_name: 'Robot (1 pc)', quantity: 500, supplier_id: 's001' },
        { order_id: 2, item_id: 6, item_name: 'Car (1 pc)', quantity: 500, supplier_id: 's003' },
        { order_id: 4, item_id: 1, item_name: 'Robot (1 pc)', quantity: 500, supplier_id: 's001' },
        { order_id: 4, item_id: 6, item_name: 'Car (1 pc)', quantity: 500, supplier_id: 's003' },
    ];

    // 排序功能
    window.sortOrders = function() {
        const sortOption = document.getElementById('sortOptions').value;
        let sortedOrders = [...orders];
        
        sortedOrders.sort((a, b) => {
            switch(sortOption) {
                case 'delivery_date_asc':
                    return new Date(a.delivery_date) - new Date(b.delivery_date);
                case 'delivery_date_desc':
                    return new Date(b.delivery_date) - new Date(a.delivery_date);
                case 'order_date_asc':
                    return new Date(a.order_date) - new Date(b.order_date);
                case 'order_date_desc':
                    return new Date(b.order_date) - new Date(a.order_date);
                default:
                    return 0;
            }
        });
        
        renderOrderTable(sortedOrders);
    };

    function renderOrderTable(data) {
        const tableBody = document.getElementById('orderTableBody');
        tableBody.innerHTML = '';
        data.forEach(order => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${order.id}</td>
                <td>${order.order_date}</td>
                <td>${order.address}</td>
                <td>${order.delivery_date}</td>
                <td>$${order.amount}</td>
                <td><button class="detail-btn" onclick="showDetail(${order.id})">Detail</button></td>
                <td><button class="edit-btn" onclick="showEdit(${order.id})">Edit</button></td>
                <td><button class="delete-btn" onclick="deleteOrder(${order.id})">Delete</button></td>
            `;
            tableBody.appendChild(row);
        });
    }

    window.showDetail = function(orderId) {
        const details = orderDetails.filter(detail => detail.order_id === orderId);
        const modalTableBody = document.getElementById('modalDetailTableBody');
        modalTableBody.innerHTML = '';
        details.forEach(detail => {
            const row = document.createElement('tr');

            row.innerHTML = `
                <td>${detail.item_id}</td>
                <td>${detail.item_name}</td>
                <td>${detail.quantity}</td>
                <td>${detail.supplier_id}</td>
            `;
            modalTableBody.appendChild(row);
        });
        document.getElementById('detailModal').style.display = 'block';
    };

    window.showEdit = function(orderId) {
        const order = orders.find(o => o.id === orderId);
        document.getElementById('editOrderId').value = order.id;
        document.getElementById('editDeliveryAddress').value = order.address;
        document.getElementById('editDeliveryDate').value = order.delivery_date;
        document.getElementById('editModal').style.display = 'block';
    };

    window.closeModal = function() {
        document.querySelectorAll('.custom-modal').forEach(modal => {
            modal.style.display = 'none';
        });
    };

    window.saveEdit = function() {
        const orderId = parseInt(document.getElementById('editOrderId').value);
        const newAddress = document.getElementById('editDeliveryAddress').value;
        const newDate = document.getElementById('editDeliveryDate').value;
        const order = orders.find(o => o.id === orderId);
        order.address = newAddress;
        order.delivery_date = newDate;
        renderOrderTable(orders);
        closeModal();
    };

    window.deleteOrder = function(orderId) {
        if (confirm('Are you sure delete this order?')) {
            orders = orders.filter(o => o.id !== orderId);
            renderOrderTable(orders);
        }
    };

    // 初始排序(按交貨日期升序)
    orders.sort((a, b) => new Date(a.delivery_date) - new Date(b.delivery_date));
    renderOrderTable(orders);
});