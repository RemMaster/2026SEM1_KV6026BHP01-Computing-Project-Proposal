M.updateTextFields(); // For file selector and pre-filled inputs

const showError = (id) => {
    $('#' + id).fadeIn();
}

const resetErrors = () => {
    $('.error-msg').hide();
    $('#successMsg').hide();
    $('#loginError').hide();
}

const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

let currentRole = 'customer'; // Default role

$('.role-btn').click(function () {
    $('.role-btn').removeClass('active');
    $(this).addClass('active');
    currentRole = $(this).data('role');
    if (currentRole === 'sales') {
        $('#staffField').show('fast');
    } else {
        $('#staffField').hide('fast');
    }
});

$('#registerForm').submit(function (e) {
    e.preventDefault();
    resetErrors();

    const name = $('#name').val().trim();
    const email = $('#email').val().trim();
    const phone = $('#phone').val().trim();
    const password = $('#password').val();
    const confirm = $('#confirmPassword').val();
    const terms = $('#terms').is(':checked');
    const staffNumber = currentRole === 'sales' ? $('#staffNumber').val().trim() : null;

    let valid = true;

    if (!name) {
        showError('nameError');
        valid = false;
    }
    if (!validateEmail(email)) {
        showError('emailError');
        valid = false;
    }
    if (!/^\d{8}$/.test(phone)) {
        showError('phoneError');
        valid = false;
    }
    if (password.length < 6) {
        showError('passError');
        valid = false;
    }
    if (password !== confirm) {
        showError('confirmError');
        valid = false;
    }
    if (!terms) {
        M.toast({ html: 'You must agree to terms' });
        valid = false;
    }
    if (currentRole === 'sales' && !staffNumber) {
        showError('staffError');
        valid = false;
    }

    if (valid) {
        // Simulate saving (just redirect)
        $('#successMsg').fadeIn();
        setTimeout(() => {
            window.Geolocation('./index.html');
        }, 1500);
    }
});
