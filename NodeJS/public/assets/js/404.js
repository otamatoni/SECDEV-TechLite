// 404 Page JavaScript - Preloader handling
(function () {
    function hidePreloader() {
        const preloader = document.getElementById('js-preloader');
        if (preloader) {
            preloader.classList.add('loaded');
            setTimeout(function () {
                preloader.style.display = 'none';
                preloader.style.visibility = 'hidden';
            }, 300);
        }
    }

    // Try to hide immediately when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', hidePreloader);
    } else {
        hidePreloader();
    }

    // Fallback: hide after window loads (or timeout)
    window.addEventListener('load', hidePreloader);

    // Ultimate fallback: hide after 1 second regardless
    setTimeout(hidePreloader, 1000);
})();
