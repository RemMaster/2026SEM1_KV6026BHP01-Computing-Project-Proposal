import { addLoggedInUser } from "../user.mjs";

M.updateTextFields(); // For file selector and pre-filled inputs

$('#loginForm').submit(function (e) {
    e.preventDefault();
    const email = $('#loginEmail').val().trim();
    const password = $('#loginPassword').val();

    $.getJSON('../data/users.json', function (users) {
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            addLoggedInUser(user);

            if (new URLSearchParams(location.search).has('backto')) {
                const backto = decodeURIComponent(new URLSearchParams(location.search).get('backto'));
                window.goto(backto);
                return;
            }

            if (user.type === 'customer') {
                window.goto('./dashboard-customer.html');
            } else {
                window.goto('./dashboard-sales.html');
            }
        } else {
            $('#loginError').fadeIn();
        }
    });
});