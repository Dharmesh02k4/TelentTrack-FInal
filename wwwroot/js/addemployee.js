function openEmployeeModal() {
    // Reset form and validation state
    var form = document.getElementById('employeeForm');
    if (form) {
        form.reset();
        $('#EmployeeId').val('0'); // Ensure ID is reset to 0 for new employees
        $(form).find('.is-invalid').removeClass('is-invalid');
        $(form).find('.is-valid').removeClass('is-valid');
        $(form).find('.text-danger').text('');
        $('#IsActiveSwitch').prop('checked', true);
        $('#statusLabel').text('Active');
        // Reset join date to today
        $('#JoinDate').val(new Date().toISOString().split('T')[0]);
        // Reset selectpicker and validation wrappers
        if ($.fn.selectpicker) {
            $('.selectpicker').selectpicker('val', '');
            $('.selectpicker').selectpicker('refresh');
            $('.bootstrap-select').removeClass('is-invalid').removeClass('is-valid');
            $("#skillError").text(""); // Explicitly clear skill error message on open
        }
    }

    // Reset city dropdown to disabled state
    var citySelect = document.getElementById('CityId');
    citySelect.disabled = true;
    citySelect.title = 'Please select state first';
    citySelect.innerHTML = '<option value="">Select City...</option>';

    // Load dynamic dropdown data
    loadStates();
    loadSkills();

    document.getElementById('modalBackdrop').classList.add('show');
    document.getElementById('employeeModal').classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeEmployeeModal() {
    document.getElementById('modalBackdrop').classList.remove('show');
    document.getElementById('employeeModal').classList.remove('show');
    document.body.style.overflow = '';
}

// Close on Escape key
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closeEmployeeModal();
        closeEditModal();
    }
});

// --- Dynamic Dropdown Loaders ---

function loadStates() {
    $.ajax({
        url: '/Dashboard/GetStates',
        type: 'GET',
        dataType: 'json',
        success: function (data) {
            var stateSelect = $('#StateId');
            stateSelect.html('<option value="">Select State...</option>');
            $.each(data, function (i, state) {
                stateSelect.append('<option value="' + state.stateId + '">' + state.stateName + '</option>');
            });
        },
        error: function () {
            console.error('Failed to load states');
        }
    });
}

function loadSkills() {
    $.ajax({
        url: '/Dashboard/GetSkills',
        type: 'GET',
        dataType: 'json',
        success: function (data) {
            var skillSelect = $('#SkillIds');
            skillSelect.html('');
            $.each(data, function (i, skill) {
                skillSelect.append('<option value="' + skill.skillId + '">' + skill.skillName + '</option>');
            });
            if ($.fn.selectpicker) {
                skillSelect.selectpicker('refresh');
                $("#skillError").text("");
                $('.bootstrap-select').removeClass('is-invalid').removeClass('is-valid');
            }
        },
        error: function () {
            console.error('Failed to load skills');
        }
    });
}

function onStateChange() {
    // First validate the state selection
    validateState();

    var stateId = $('#StateId').val();
    var citySelect = $('#CityId');

    if (stateId && stateId !== '') {
        // State is selected — load cities
        $.ajax({
            url: '/Dashboard/GetCitiesByState',
            type: 'GET',
            data: { stateId: stateId },
            dataType: 'json',
            success: function (data) {
                citySelect.html('<option value="">Select City...</option>');
                $.each(data, function (i, city) {
                    citySelect.append('<option value="' + city.cityId + '">' + city.cityName + '</option>');
                });
                // Enable city dropdown
                citySelect.prop('disabled', false);
                citySelect.attr('title', '');
            },
            error: function () {
                console.error('Failed to load cities');
            }
        });
    } else {
        // No state selected — disable city and show tooltip
        citySelect.html('<option value="">Select City...</option>');
        citySelect.prop('disabled', true);
        citySelect.attr('title', 'Please select state first');
        citySelect.removeClass('is-valid is-invalid');
        $('#cityError').text('');
    }
}

// --- Individual Field Validators (oninput / onchange) ---

function validateFirstName() {
    let val = $("#FirstName").val();
    if (val.trim() === "") {
        $("#firstNameError").text("First name is required");
        $("#FirstName").addClass("is-invalid").removeClass("is-valid");
        return false;
    } else {
        $("#firstNameError").text("");
        $("#FirstName").removeClass("is-invalid").addClass("is-valid");
        return true;
    }
}

function validateLastName() {
    let val = $("#LastName").val();
    if (val.trim() === "") {
        $("#lastNameError").text("Last name is required");
        $("#LastName").addClass("is-invalid").removeClass("is-valid");
        return false;
    } else {
        $("#lastNameError").text("");
        $("#LastName").removeClass("is-invalid").addClass("is-valid");
        return true;
    }
}

function validateEmployeeEmail() {
    let val = $("#Email").val();
    let pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (val.trim() === "") {
        $("#empEmailError").text("Email is required");
        $("#Email").addClass("is-invalid").removeClass("is-valid");
        return false;
    }
    if (!pattern.test(val)) {
        $("#empEmailError").text("Please enter a valid email address");
        $("#Email").addClass("is-invalid").removeClass("is-valid");
        return false;
    } else {
        $("#empEmailError").text("");
        $("#Email").removeClass("is-invalid").addClass("is-valid");
        return true;
    }
}

function validatePhone() {
    let val = $("#PhoneNumber").val();
    let pattern = /^[0-9]{10}$/;

    if (val.trim() === "") {
        $("#phoneError").text("Mobile number is required");
        $("#PhoneNumber").addClass("is-invalid").removeClass("is-valid");
        return false;
    }
    if (!pattern.test(val)) {
        $("#phoneError").text("Please enter a valid 10-digit mobile number");
        $("#PhoneNumber").addClass("is-invalid").removeClass("is-valid");
        return false;
    } else {
        $("#phoneError").text("");
        $("#PhoneNumber").removeClass("is-invalid").addClass("is-valid");
        return true;
    }
}

function validateJoinDate() {
    let val = $("#JoinDate").val();
    if (val === "" || val == null) {
        $("#joinDateError").text("Date of joining is required");
        $("#JoinDate").addClass("is-invalid").removeClass("is-valid");
        return false;
    } else {
        $("#joinDateError").text("");
        $("#JoinDate").removeClass("is-invalid").addClass("is-valid");
        return true;
    }
}

function validateDepartment() {
    let val = $("#DepartmentId").val();
    if (val === "" || val === "0" || val == null) {
        $("#departmentError").text("Please select a department");
        $("#DepartmentId").addClass("is-invalid").removeClass("is-valid");
        return false;
    } else {
        $("#departmentError").text("");
        $("#DepartmentId").removeClass("is-invalid").addClass("is-valid");
        return true;
    }
}

function validateState() {
    let val = $("#StateId").val();
    if (val === "" || val === "0" || val == null) {
        $("#stateError").text("Please select a state");
        $("#StateId").addClass("is-invalid").removeClass("is-valid");
        return false;
    } else {
        $("#stateError").text("");
        $("#StateId").removeClass("is-invalid").addClass("is-valid");
        return true;
    }
}

function validateCity() {
    let val = $("#CityId").val();
    if (val === "" || val === "0" || val == null) {
        $("#cityError").text("Please select a city");
        $("#CityId").addClass("is-invalid").removeClass("is-valid");
        return false;
    } else {
        $("#cityError").text("");
        $("#CityId").removeClass("is-invalid").addClass("is-valid");
        return true;
    }
}

function validateSkill() {
    var skillIds = $('#SkillIds').val();
    if (!skillIds || skillIds.length === 0) {
        $("#skillError").text("Please select at least one skill");
        $('.bootstrap-select').first().addClass("is-invalid").removeClass("is-valid");
        return false;
    } else {
        $("#skillError").text("");
        $('.bootstrap-select').first().removeClass("is-invalid").addClass("is-valid");
        return true;
    }
}


// ============================================
// Edit Employee - Modal + Restore Default
// ============================================

let currentEmployeeBackup = null;

function openEditModal() {
    document.getElementById('modalBackdrop').classList.add('show');
    document.getElementById('editEmployeeModal').classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeEditModal() {
    document.getElementById('modalBackdrop').classList.remove('show');
    document.getElementById('editEmployeeModal').classList.remove('show');
    document.body.style.overflow = '';
}

function editEmployee(id) {
    $.ajax({
        url: '/Dashboard/GetEmployeeById',
        type: 'GET',
        data: { id: id },
        success: function (data) {
            currentEmployeeBackup = data;
            populateEditForm(data);
            openEditModal();
        },
        error: function () {
            alert("Failed to fetch employee details.");
        }
    });
}

function restoreDefault() {
    if (currentEmployeeBackup) {
        populateEditForm(currentEmployeeBackup);
    }
}

function populateEditForm(data) {
    $('#EditEmployeeId').val(data.employeeId);
    $('#EditFirstName').val(data.firstName).removeClass('is-invalid is-valid');
    $('#EditLastName').val(data.lastName).removeClass('is-invalid is-valid');
    $('#EditEmail').val(data.email).removeClass('is-invalid is-valid');
    $('#EditPhoneNumber').val(data.phoneNumber).removeClass('is-invalid is-valid');

    if (data.joinDate) {
        $('#EditJoinDate').val(data.joinDate.split('T')[0]).removeClass('is-invalid is-valid');
    }

    $('#EditDepartmentId').val(data.departmentId).removeClass('is-invalid is-valid');
    $('#EditIsActiveSwitch').prop('checked', data.isActive);
    $('#editStatusLabel').text(data.isActive ? 'Active' : 'Inactive');

    $('#editEmployeeForm').find('.text-danger').text('');

    loadEditStates(data.stateId, data.cityId);
    loadEditSkills(data.skillIds);
}

function loadEditStates(selectedStateId, selectedCityId) {
    $.ajax({
        url: '/Dashboard/GetStates',
        type: 'GET',
        success: function (data) {
            var stateSelect = $('#EditStateId');
            stateSelect.html('<option value="">Select State...</option>');
            $.each(data, function (i, state) {
                stateSelect.append('<option value="' + state.stateId + '">' + state.stateName + '</option>');
            });
            stateSelect.val(selectedStateId).removeClass('is-invalid is-valid');
            onEditStateChange(selectedCityId);
        }
    });
}

function onEditStateChange(selectedCityId) {
    var stateId = $('#EditStateId').val();
    var citySelect = $('#EditCityId');
    if (stateId) {
        $.ajax({
            url: '/Dashboard/GetCitiesByState',
            type: 'GET',
            data: { stateId: stateId },
            success: function (data) {
                citySelect.html('<option value="">Select City...</option>');
                $.each(data, function (i, city) {
                    citySelect.append('<option value="' + city.cityId + '">' + city.cityName + '</option>');
                });
                if (selectedCityId) {
                    citySelect.val(selectedCityId);
                }
                citySelect.prop('disabled', false).removeClass('is-invalid is-valid');
            }
        });
    } else {
        citySelect.html('<option value="">Select City...</option>').prop('disabled', true);
    }
}

function loadEditSkills(selectedSkillIds) {
    $.ajax({
        url: '/Dashboard/GetSkills',
        type: 'GET',
        success: function (data) {
            var skillSelect = $('#EditSkillIds');
            skillSelect.html('');
            $.each(data, function (i, skill) {
                skillSelect.append('<option value="' + skill.skillId + '">' + skill.skillName + '</option>');
            });
            if ($.fn.selectpicker) {
                skillSelect.selectpicker('refresh');
                skillSelect.selectpicker('val', selectedSkillIds);
            }
            $("#editSkillError").text("");
            $('#editEmployeeForm').find('.bootstrap-select').removeClass('is-invalid is-valid');
        }
    });
}

function validateEditFirstName() {
    let val = $("#EditFirstName").val();
    let valid = val.trim() !== "";
    $("#EditFirstName").toggleClass("is-invalid", !valid).toggleClass("is-valid", valid);
    $("#editFirstNameError").text(valid ? "" : "First name is required");
    return valid;
}

function validateEditLastName() {
    let val = $("#EditLastName").val();
    let valid = val.trim() !== "";
    $("#EditLastName").toggleClass("is-invalid", !valid).toggleClass("is-valid", valid);
    $("#editLastNameError").text(valid ? "" : "Last name is required");
    return valid;
}

function validateEditEmail() {
    let val = $("#EditEmail").val();
    let pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    let valid = val.trim() !== "" && pattern.test(val);
    $("#EditEmail").toggleClass("is-invalid", !valid).toggleClass("is-valid", valid);
    $("#editEmailError").text(valid ? "" : "Enter a valid email address");
    return valid;
}

function validateEditPhone() {
    let val = $("#EditPhoneNumber").val();
    let valid = /^[0-9]{10}$/.test(val);
    $("#EditPhoneNumber").toggleClass("is-invalid", !valid).toggleClass("is-valid", valid);
    $("#editPhoneError").text(valid ? "" : "Enter 10-digit number");
    return valid;
}

function validateEditJoinDate() {
    let val = $("#EditJoinDate").val();
    let valid = val !== "";
    $("#EditJoinDate").toggleClass("is-invalid", !valid).toggleClass("is-valid", valid);
    $("#editJoinDateError").text(valid ? "" : "Required");
    return valid;
}

function validateEditDepartment() {
    let val = $("#EditDepartmentId").val();
    let valid = val !== "" && val !== "0" && val != null;
    $("#EditDepartmentId").toggleClass("is-invalid", !valid).toggleClass("is-valid", valid);
    $("#editDepartmentError").text(valid ? "" : "Select department");
    return valid;
}

function validateEditState() {
    let val = $("#EditStateId").val();
    let valid = val !== "" && val !== "0" && val != null;
    $("#EditStateId").toggleClass("is-invalid", !valid).toggleClass("is-valid", valid);
    $("#editStateError").text(valid ? "" : "Select state");
    return valid;
}

function validateEditCity() {
    let val = $("#EditCityId").val();
    let valid = val !== "" && val !== "0" && val != null;
    $("#EditCityId").toggleClass("is-invalid", !valid).toggleClass("is-valid", valid);
    $("#editCityError").text(valid ? "" : "Select city");
    return valid;
}

function validateEditSkill() {
    let val = $('#EditSkillIds').val();
    let valid = val && val.length > 0;
    $('#editEmployeeForm').find('.bootstrap-select').toggleClass("is-invalid", !valid).toggleClass("is-valid", valid);
    $("#editSkillError").text(valid ? "" : "Select at least one skill");
    return valid;
}

// --- Initialization ---

$(document).ready(function () {
    // Add Form Listeners
    $("#FirstName").on("input", validateFirstName);
    $("#LastName").on("input", validateLastName);
    $("#Email").on("input", validateEmployeeEmail);
    $("#PhoneNumber").on("input", validatePhone);
    $("#JoinDate").on("input change", validateJoinDate);
    $("#DepartmentId").on("change", validateDepartment);
    $("#StateId").on("change", onStateChange);
    $("#CityId").on("change", validateCity);
    $('#SkillIds').on('changed.bs.select', validateSkill);
    $("#IsActiveSwitch").on("change", function () { $("#statusLabel").text(this.checked ? "Active" : "Inactive"); });

    $("#employeeForm").submit(function (e) {
        let valid = true;
        if (!validateFirstName()) valid = false;
        if (!validateLastName()) valid = false;
        if (!validateEmployeeEmail()) valid = false;
        if (!validatePhone()) valid = false;
        if (!validateJoinDate()) valid = false;
        if (!validateDepartment()) valid = false;
        if (!validateState()) valid = false;
        if (!validateCity()) valid = false;
        if (!validateSkill()) valid = false;
        if (!valid) e.preventDefault();
    });

    // Edit Form Listeners
    $("#EditFirstName").on("input", validateEditFirstName);
    $("#EditLastName").on("input", validateEditLastName);
    $("#EditEmail").on("input", validateEditEmail);
    $("#EditPhoneNumber").on("input", validateEditPhone);
    $("#EditJoinDate").on("input change", validateEditJoinDate);
    $("#EditDepartmentId").on("change", validateEditDepartment);
    $("#EditStateId").on("change", function () { onEditStateChange(); validateEditState(); });
    $("#EditCityId").on("change", validateEditCity);
    $('#EditSkillIds').on('changed.bs.select', validateEditSkill);
    $("#EditIsActiveSwitch").on("change", function () { $("#editStatusLabel").text(this.checked ? "Active" : "Inactive"); });

    $("#editEmployeeForm").submit(function (e) {
        let v = true;
        if (!validateEditFirstName()) v = false;
        if (!validateEditLastName()) v = false;
        if (!validateEditEmail()) v = false;
        if (!validateEditPhone()) v = false;
        if (!validateEditJoinDate()) v = false;
        if (!validateEditDepartment()) v = false;
        if (!validateEditState()) v = false;
        if (!validateEditCity()) v = false;
        if (!validateEditSkill()) v = false;
        if (!v) e.preventDefault();
    });
});
