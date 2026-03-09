$("#loginForm").submit(function (e) {
    let email = $("#Email").val();
    let password = $("#Password").val();

    let valid = true;

    if (email.trim() === "") {
        //alert("Email is required");
        $("#emailError").text("Email is required");
        valid = false;
    }

    if (password.trim() === "") {
        //alert("Password is required");
        $("#passwordError").text("Password is required");
        valid = false;
    }

    if (!valid) {
        e.preventDefault();
    }
});


function validateEmail() {

    let email = $("#Email").val();

    let pattern = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
    if (email.trim() === "") {
        $("#emailError").text("Email is required");
        return false;
    }

    if (!pattern.test(email)) {
        $("#emailError").text("Please enter a valid email address");
    }else {
        $("#emailError").text("");
        return true;
    }
}

function validatePassword() {

    let password = $("#Password").val();

    let pattern = /^[A-Z](?=.*[a-z])(?=.*\d)(?=.*[@$!%*?*&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (password.trim() === "") {
        $("#passwordError").text("Password is required");
        return false;
    }
    if (!pattern.test(password)) {
        $("#passwordError").text("Password must Start With 1 uppercase, 1 lowercase, 1 number and 1 special character , Min Length 8");
        return false;
    } else {
        $("#passwordError").text("");
        return true;
    }
}

$(document).ready(function () {
    $("#Email").on("input", function () {
        if ($("#Email").val().trim() === "") {
            $("#emailError").text("Email is required");
            valid = false;
        }
        validateEmail();
    });
    $("#Password").on("input", function () {
        if ($("#Password").val().trim() === "") {
            $("#passwordError").text("Password is required");
            valid = false;
        }
        validatePassword();
    });
});