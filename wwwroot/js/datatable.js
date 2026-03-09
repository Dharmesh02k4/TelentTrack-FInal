// ============================================
// DataTable Initialization - Employee Table
// ============================================

$(document).ready(function () {
    if ($('#employeeTable').length) {
        $('#employeeTable').DataTable({
            scrollX: true,
            autoWidth: false,
            pageLength: 5,
            lengthMenu: [5, 10, 25],
            language: {
                search: "Search:",
                lengthMenu: "_MENU_ entries per page"
            },
            drawCallback: function (settings) {
                var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
                var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
                    return new bootstrap.Tooltip(tooltipTriggerEl);
                });
            }
        });
    }
});
