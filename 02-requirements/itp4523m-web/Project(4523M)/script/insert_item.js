document.addEventListener('DOMContentLoaded', function() {
    let items = [
        { 
            id: 1, 
            name: 'Robot', 
            image: '../source/material/4.jpg', 
            description: 'Industrial robot arm', 
            stock: 50, 
            price: 149,
            insert_date: '2023-01-15'
        },
        { 
            id: 2, 
            name: 'Car Model', 
            image: '../source/material/5.jpg', 
            description: 'RC electric car', 
            stock: 100, 
            price: 89,
            insert_date: '2023-01-24'
        },
        { 
            id: 3, 
            name: 'Airplane', 
            image: '../source/material/3.jpg', 
            description: 'wood airplane', 
            stock: 100, 
            price: 89,
            insert_date: '2023-02-23'
        },
        { 
            id: 4, 
            name: 'Cat doll', 
            image: '../source/material/2.jpg', 
            description: 'cat electric doll', 
            stock: 100, 
            price: 89,
            insert_date: '2023-04-10'
        },
        { 
            id: 5, 
            name: 'plane', 
            image: '../source/material/1.jpg', 
            description: 'plane', 
            stock: 100, 
            price: 89,
            insert_date: '2023-03-20'
        }
    ];

    window.sortOrders = function() {
        const sortOption = document.getElementById('sortOptions').value;
        let sortedItems = [...items];
        
        sortedItems.sort((a, b) => {
            switch(sortOption) {
                case 'delivery_date_asc':
                    return new Date(a.insert_date) - new Date(b.insert_date);
                case 'delivery_date_desc':
                    return new Date(b.insert_date) - new Date(a.insert_date);
                case 'order_date_asc':
                    return a.price - b.price;
                case 'order_date_desc':
                    return b.price - a.price;
                default:
                    return 0;
            }
        });
        
        renderItemTable(sortedItems);
    };

    function renderItemTable(data) {
        const tableBody = document.getElementById('orderTableBody');
        tableBody.innerHTML = '';
        data.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.id}</td>
                <td><img src="${item.image}" alt="${item.name}" class="item-img" width="120" height="120"></td>
                <td>${item.description}</td>
                <td>${item.stock}</td>
                <td>$${item.price}</td>
                <td>
                    <button class="detail-btn" onclick="showDetail(${item.id})">Detail</button>
                    <button class="edit-btn" onclick="showEdit(${item.id})">Edit</button>
                    <button class="delete-btn" onclick="deleteItem(${item.id})">Delete</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }

    window.showDetail = function(itemId) {
        const item = items.find(i => i.id === itemId);
        const modalTableBody = document.getElementById('modalDetailTableBody');
        modalTableBody.innerHTML = `
            <tr>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.stock}</td>
                <td>Supplier-${item.id.toString().padStart(3, '0')}</td>
            </tr>
        `;
        document.getElementById('detailModal').style.display = 'block';
    };

    window.showEdit = function(itemId) {
        const item = items.find(i => i.id === itemId);
        document.getElementById('editOrderId').value = item.id;
        document.getElementById('editDeliveryAddress').value = item.price;
        document.getElementById('editDeliveryDate').value = item.insert_date;
        document.getElementById('editModal').style.display = 'block';
    };

    window.closeModal = function() {
        document.querySelectorAll('.custom-modal').forEach(modal => {
            modal.style.display = 'none';
        });
    };

    window.saveEdit = function() {
        const itemId = parseInt(document.getElementById('editOrderId').value);
        const newPrice = parseFloat(document.getElementById('editDeliveryAddress').value);
        const newDate = document.getElementById('editDeliveryDate').value;
        
        const item = items.find(i => i.id === itemId);
        item.price = newPrice;
        item.insert_date = newDate;
        
        renderItemTable(items);
        closeModal();
    };

    window.deleteItem = function(itemId) {
        if (confirm('Are you sure you want to delete this item?')) {
            items = items.filter(i => i.id !== itemId);
            renderItemTable(items);
        }
    };

    items.sort((a, b) => new Date(a.insert_date) - new Date(b.insert_date));
    renderItemTable(items);
});