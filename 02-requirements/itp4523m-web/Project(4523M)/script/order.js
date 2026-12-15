document.addEventListener('DOMContentLoaded', function() {
    // 商品數據
    let products = [
        { id: 6, name: 'Car (1 pc)', image: 'product/1.jpg', price: 52.9, stock: 1000 },
        { id: 2, name: 'Airplane (1 pc)', image: 'product/2.jpg', price: 25.9, stock: 800 },
        { id: 1, name: 'Robot (1 pc)', image: 'product/3.jpg', price: 129.9, stock: 5000 },
        { id: 4, name: 'AirRobot (1 pc)', image: 'product/4.jpg', price: 39.9, stock: 2500 },
        { id: 5, name: 'Cat Doll (1 pc)', image: 'product/5.jpg', price: 79.9, stock: 2300 },
    ];

    // 渲染商品表格
    function renderTable(data) {
        const tableBody = document.getElementById('productTableBody');
        tableBody.innerHTML = '';
        data.forEach(product => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${product.id}</td>
                <td><img src="../source/${product.image}" width="50" alt="${product.name}"> ${product.name}</td>
                <td>$${product.price}</td>
                <td>${product.stock}</td>
                <td><input type="number" min="0" max="${product}" value="0" onchange="calculateTotal()"></td>
            `;
            tableBody.appendChild(row);
        });
    }

    
    // 初始渲染（按價格降序）
    products.sort((a, b) => b.price - a.price);
    renderTable(products);

    // 排序功能
    window.sortProducts = function() {
        const sortOption = document.getElementById('sortOptions').value;
        let sortedProducts = [...products];
        if (sortOption === 'price_desc') {
            sortedProducts.sort((a, b) => b.price - a.price);
        } else if (sortOption === 'price_asc') {
            sortedProducts.sort((a, b) => a.price - b.price);
        } else if (sortOption === 'stock_desc') {
            sortedProducts.sort((a, b) => b.stock - a.stock);
        } else if (sortOption === 'stock_asc') {
            sortedProducts.sort((a, b) => a.stock - b.stock);
        }
        renderTable(sortedProducts);
    };

    // 計算總金額
    window.calculateTotal = function() {
        const rows = document.querySelectorAll('#productTableBody tr');
        let total = 0;
        rows.forEach(row => {
            const price = parseFloat(row.cells[2].textContent.replace('$', ''));
            const quantity = parseInt(row.cells[4].querySelector('input').value);
            total += price * quantity;
        });
        document.getElementById('totalAmount').textContent = total;
    };

    // 提交訂單
    window.submitOrder = function() {
        const address = document.getElementById('deliveryAddress').value;
        const date = document.getElementById('deliveryDate').value;
        if (address && date) {
            alert('Order submitted successfully!');
            // 之後加入後端 API 調用
        } else {
            alert('Please fill in Delivery Address and Date.');
        }
    };
});