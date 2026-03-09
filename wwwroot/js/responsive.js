/* ===============================================================
   RESPONSIVE JS - Using jQuery
   ===============================================================
   Hamburger menu and sidebar toggle functionality
   =============================================================== */

$(document).ready(function() {
    console.log('=== jQuery Responsive JS Loaded ===');
    
    // Debug: Check if elements exist
    console.log('Hamburger button exists:', $('#hamburgerBtn').length);
    console.log('Sidebar exists:', $('#sidebar').length);
    console.log('Overlay exists:', $('#sidebarOverlay').length);
    
    // ============================================================
    // HAMBURGER TOGGLE FUNCTIONALITY
    // ============================================================

    // Toggle sidebar when hamburger is clicked
    $('#hamburgerBtn').on('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('>>> HAMBURGER CLICKED <<<');
        toggleSidebar();
    });

    // Close sidebar when overlay is clicked
    $('#sidebarOverlay').on('click', function(e) {
        e.stopPropagation();
        console.log('>>> OVERLAY CLICKED <<<');
        closeSidebar();
    });

    // Close sidebar when nav link is clicked
    $('.sidebar .nav-link').on('click', function(e) {
        var width = $(window).width();
        console.log('Nav link clicked, window width: ' + width);
        if (width < 1024) {
            closeSidebar();
        }
    });

    // Close sidebar when logout is clicked
    $('.sidebar .log-out').on('click', function(e) {
        var width = $(window).width();
        console.log('Logout clicked, window width: ' + width);
        if (width < 1024) {
            closeSidebar();
        }
    });

    // Close sidebar on ESC key
    $(document).on('keydown', function(e) {
        if (e.key === 'Escape') {
            var $sidebar = $('#sidebar');
            if ($sidebar.hasClass('active')) {
                console.log('>>> ESC KEY - CLOSING SIDEBAR <<<');
                closeSidebar();
            }
        }
    });

    // Responsive behavior on window resize
    $(window).on('resize', function() {
        var width = $(window).width();
        console.log('Window resized to: ' + width);
        if (width >= 1024) {
            console.log('Desktop size detected - closing drawer');
            closeSidebar();
        }
    });

    console.log('=== Initialization Complete ===');
});

// ================================================================
// TOGGLE SIDEBAR FUNCTION
// ================================================================

function toggleSidebar() {
    console.log('>>> toggleSidebar() CALLED <<<');
    
    var $sidebar = $('#sidebar');
    var $overlay = $('#sidebarOverlay');
    var $hamburger = $('#hamburgerBtn');

    // Check if sidebar is currently active
    var isActive = $sidebar.hasClass('active');
    console.log('Sidebar currently: ' + (isActive ? 'ACTIVE' : 'INACTIVE'));

    // Toggle active class
    $sidebar.toggleClass('active');
    $overlay.toggleClass('active');
    $hamburger.toggleClass('active');

    // Check new state
    var newState = $sidebar.hasClass('active');
    console.log('Sidebar NOW: ' + (newState ? 'ACTIVE (Visible)' : 'INACTIVE (Hidden)'));
    console.log('Active class on sidebar:', $sidebar.attr('class'));

    // Prevent body scroll when sidebar is open
    if (newState) {
        $('body').css('overflow', 'hidden');
    } else {
        $('body').css('overflow', '');
    }
}

// ================================================================
// CLOSE SIDEBAR FUNCTION
// ================================================================

function closeSidebar() {
    console.log('>>> closeSidebar() CALLED <<<');
    
    var $sidebar = $('#sidebar');
    var $overlay = $('#sidebarOverlay');
    var $hamburger = $('#hamburgerBtn');

    // Remove active classes
    $sidebar.removeClass('active');
    $overlay.removeClass('active');
    $hamburger.removeClass('active');

    console.log('>>> SIDEBAR NOW CLOSED <<<');

    // Restore body scroll
    $('body').css('overflow', '');
}


