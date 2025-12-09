var isRealtime = true;// reat-time variable to activate real-time updates for specific functions
var setDate = false;

// changes current date to a specific date and time of the compare date helper functions
var dateYear = 2024;
var dateMonth = 3;
var dateDay = 9;
var dateHour = 1;
var dateMinute = 25;

function getCurrentDateTime() {
    let currentDate;
    if (setDate) {
        currentDate = new Date(dateYear, dateMonth - 1, dateDay, dateHour, dateMinute);
    } else {
        currentDate = new Date();
    }
    return currentDate;
}

function getIsRealtime() {
    return isRealtime;
}

// whether user is logged
var logged = getUserData().logged;
// user information
var display = getUserData().display;
var username = getUserData().username;
var email = getUserData().email;
var img_url = getUserData().img_url;
var banner_url = getUserData().banner_url;
var bio_msg = getUserData().bio_msg;
var is_manager = getUserData().is_manager;

// don't know how to make it asynchronous yet, should not even need these when cookies and sessions are introduced
function getUserData() {
    let response = $.ajax({
        url: 'obtain-credentials',
        type: 'POST',
        async: false  // Make the AJAX request synchronous
    }).responseJSON;

    if (response.user) {
        let userObject = response.user;
        return {
            logged: true,
            display: userObject.display,
            username: userObject.username,
            email: userObject.email,
            img_url: userObject.img_url,
            banner_url: userObject.banner_url,
            bio_msg: userObject.bio_msg,
            is_manager: userObject.is_manager,
            is_admin: userObject.is_admin
        };
    } else {
        return {
            logged: false,
            display: null,
            username: null,
            email: null,
            img_url: null,
            banner_url: null,
            bio_msg: null,
            is_manager: null,
            is_admin: null
        };
    }
}

function getLogged() {
    return getUserData().logged;
}

function getDisplay() {
    return getUserData().display;
}

function getUsername() {
    return getUserData().username;
}

function getEmail() {
    return getUserData().email;
}

function getImgUrl() {
    return getUserData().img_url;
}

function getBannerUrl() {
    return getUserData().banner_url;
}

function getBioMsg() {
    return getUserData().bio_msg;
}

function getIsManager() {
    return getUserData().is_manager;
}

function getIsAdmin() {
    return getUserData().is_admin;
}

function getIsManagerOrAdmin() {
    let userData = getUserData();
    return userData.is_manager === true || userData.is_admin === true;
}

//helper function to compare date with present datetime (assume receives date type)
function isPast(date) { //DO NOT CHANGE
    if (setDate) {
        return date < new Date(dateYear, dateMonth - 1, dateDay, dateHour, dateMinute);
    } else {
        return date < new Date();
    }
}
//alert(isPast(new Date(2024, 4 - 1, 1, 9, 40))); // Example usage of isPast function (month is month - 1)


//helper function to compare date if it's within one hour in the future of the present datetime (assume receives date type)
// so if current date is 10:00: returns true if date parameter is between 9:00 and 10:00
function isWithinOneHour(date) {
    let currentDate = getCurrentDateTime();
    let oneHourAfter = new Date(currentDate);
    oneHourAfter.setHours(oneHourAfter.getHours() + 1);
    // return true if date is between one hour ago and current date
    return date < oneHourAfter && date >= currentDate;
}
//alert(isWithinOneHour(new Date(2024, 4 - 1, 1, 9, 40))); // Example usage of isWithinOneHour function (month is month - 1)

(function ($) {

    "use strict";

    $(window).on('load', function () {

        $('#js-preloader').addClass('loaded');

    });

    $(window).on('load', function () {
        if ($(".wow").length) {
            var wow = new WOW({
                boxClass: 'wow',
                animateClass: 'animated',
                offset: 20,
                mobile: true,
                live: true,
            });
            wow.init();
        }
    });

    $(window).scroll(function () {
        var scroll = $(window).scrollTop();
        var box = $('.header-text').height();
        var header = $('header').height();

        if (scroll >= box - header) {
            $("header").addClass("background-header");
        } else {
            $("header").removeClass("background-header");
        }
    });

    $('.filters ul li').click(function () {
        $('.filters ul li').removeClass('active');
        $(this).addClass('active');

        var data = $(this).attr('data-filter');
        $grid.isotope({
            filter: data
        })
    });

    var $grid = $(".grid").isotope({
        itemSelector: ".all",
        percentPosition: true,
        masonry: {
            columnWidth: ".all"
        }
    })

    var width = $(window).width();
    $(window).resize(function () {
        if (width > 992 && $(window).width() < 992) {
            location.reload();
        }
        else if (width < 992 && $(window).width() > 992) {
            location.reload();
        }
    })



    $(document).on("click", ".naccs .menu div", function () {
        var numberIndex = $(this).index();

        if (!$(this).is("active")) {
            $(".naccs .menu div").removeClass("active");
            $(".naccs ul li").removeClass("active");

            $(this).addClass("active");
            $(".naccs ul").find("li:eq(" + numberIndex + ")").addClass("active");

            var listItemHeight = $(".naccs ul")
                .find("li:eq(" + numberIndex + ")")
                .innerHeight();
            $(".naccs ul").height(listItemHeight + "px");
        }
    });

    $('.owl-features').owlCarousel({
        items: 3,
        loop: true,
        dots: false,
        nav: true,
        autoplay: true,
        margin: 30,
        responsive: {
            0: {
                items: 1
            },
            600: {
                items: 2
            },
            1200: {
                items: 3
            },
            1800: {
                items: 3
            }
        }
    })

    $('.owl-collection').owlCarousel({
        items: 3,
        loop: true,
        dots: false,
        nav: true,
        autoplay: true,
        margin: 30,
        responsive: {
            0: {
                items: 1
            },
            800: {
                items: 2
            },
            1000: {
                items: 3
            }
        }
    })

    $('.owl-banner').owlCarousel({
        items: 1,
        loop: true,
        dots: false,
        nav: true,
        autoplay: true,
        margin: 30,
        responsive: {
            0: {
                items: 1
            },
            600: {
                items: 1
            },
            1000: {
                items: 1
            }
        }
    })





    // Menu Dropdown Toggle
    if ($('.menu-trigger').length) {
        $(".menu-trigger").on('click', function () {
            $(this).toggleClass('active');
            $('.header-area .nav').slideToggle(200);
        });
    }


    // Menu elevator animation
    $('.scroll-to-section a[href*=\\#]:not([href=\\#])').on('click', function () {
        if (location.pathname.replace(/^\//, '') == this.pathname.replace(/^\//, '') && location.hostname == this.hostname) {
            var target = $(this.hash);
            target = target.length ? target : $('[name=' + this.hash.slice(1) + ']');
            if (target.length) {
                var width = $(window).width();
                if (width < 991) {
                    $('.menu-trigger').removeClass('active');
                    $('.header-area .nav').slideUp(200);
                }
                $('html,body').animate({
                    scrollTop: (target.offset().top) - 80
                }, 700);
                return false;
            }
        }
    });



    $(document).ready(function () {
        $(document).on("scroll", onScroll);

        //alert(isWithinOneHour(new Date(2024, 4 - 1, 1, 16, 20)));

        //alert(isPast(new Date(2024, 4 - 1, 1, 9, 40))); // Example usage of isPast function

        let data = getUserData();
        logged = data.logged;
        // user information
        display = data.display;
        username = data.username;
        email = data.email;
        img_url = data.img_url;
        banner_url = data.banner_url;
        bio_msg = data.bio_msg;
        is_manager = data.is_manager;


        if (img_url !== "") {
            document.getElementById('navbarProfileImage').src = img_url;
            var navProfile = document.getElementById('navbarProfileImage');
            navProfile.src = img_url;
            navProfile.onerror = function () {
                this.src = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';
            };
        }

        //call test post
        /* $.ajax({
            url: 'test',
            type: 'POST'
        }); */

        // if create account success, alert and toggle login popup
        let urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('create_account') === 'success' && window.location.pathname !== '/profile') {
            togglePopup(document.getElementById('loginPopup'));
        }

        // Handle login lockout message
        if (urlParams.get('login') === 'locked') {
            const remainingMinutes = urlParams.get('minutes');
            if (remainingMinutes) {
                let message = `Account locked. Please try again in ${remainingMinutes} minute(s).`;
                const loginPopup = document.getElementById('loginPopup');
                const errorMessageDiv = document.getElementById('loginErrorMessage');
                
                // Check for last login attempt info
                const lastAttemptParam = urlParams.get('lastAttempt');
                const lastSuccessParam = urlParams.get('lastSuccess');
                
                if (lastAttemptParam) {
                    try {
                        const lastAttemptDate = new Date(decodeURIComponent(lastAttemptParam));
                        const lastSuccess = lastSuccessParam === 'true';
                        const now = new Date();
                        const timeDiff = now - lastAttemptDate;
                        const minutesDiff = Math.floor(timeDiff / (1000 * 60));
                        const hoursDiff = Math.floor(timeDiff / (1000 * 60 * 60));
                        const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
                        
                        let timeAgo = '';
                        if (daysDiff > 0) {
                            timeAgo = `${daysDiff} day(s) ago`;
                        } else if (hoursDiff > 0) {
                            timeAgo = `${hoursDiff} hour(s) ago`;
                        } else if (minutesDiff > 0) {
                            timeAgo = `${minutesDiff} minute(s) ago`;
                        } else {
                            timeAgo = 'just now';
                        }
                        
                        const attemptType = lastSuccess ? 'successful' : 'unsuccessful';
                        message = `Account locked. Please try again in ${remainingMinutes} minute(s).\n\nLast account activity: ${attemptType} login attempt ${timeAgo} (${lastAttemptDate.toLocaleString()})`;
                    } catch (e) {
                        console.error('Error parsing last login attempt:', e);
                    }
                }
                
                // Show error message in popup
                if (errorMessageDiv) {
                    errorMessageDiv.textContent = `Account locked. Please try again in ${remainingMinutes} minute(s).`;
                    errorMessageDiv.style.display = 'block';
                }
                
                // Show login popup so user can see the message
                togglePopup(loginPopup);
                
                // Also show alert as fallback
                window.alert(message);
            }
        }

        // Handle login success/failure messages
        if (urlParams.get('login') === 'success') {
            // Check for previous login attempt info
            const prevAttemptParam = urlParams.get('prevAttempt');
            const prevSuccessParam = urlParams.get('prevSuccess');
            
            // Helper function to format time ago
            function formatTimeAgo(attemptDate) {
                const now = new Date();
                const timeDiff = now - attemptDate;
                const minutesDiff = Math.floor(timeDiff / (1000 * 60));
                const hoursDiff = Math.floor(timeDiff / (1000 * 60 * 60));
                const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
                
                if (daysDiff > 0) {
                    return `${daysDiff} day(s) ago`;
                } else if (hoursDiff > 0) {
                    return `${hoursDiff} hour(s) ago`;
                } else if (minutesDiff > 0) {
                    return `${minutesDiff} minute(s) ago`;
                } else {
                    return 'just now';
                }
            }
            
            // Show current login (today) as "Last login attempt"
            const now = new Date();
            let loginMessage = `Login successful.\n\nLast login attempt: successful just now (${now.toLocaleString()})`;
            
            // Show previous login attempt (the one before today's login)
            if (prevAttemptParam) {
                try {
                    const prevAttemptDate = new Date(decodeURIComponent(prevAttemptParam));
                    const prevSuccess = prevSuccessParam === 'true';
                    const timeAgo = formatTimeAgo(prevAttemptDate);
                    const attemptType = prevSuccess ? 'successful' : 'unsuccessful';
                    
                    loginMessage += `\n\nPrevious login attempt: ${attemptType} ${timeAgo} (${prevAttemptDate.toLocaleString()})`;
                } catch (e) {
                    console.error('Error parsing previous login attempt:', e);
                    loginMessage += '\n\nPrevious login attempt: None';
                }
            } else {
                loginMessage += '\n\nPrevious login attempt: None';
            }
            
            window.alert(loginMessage);
            // Clear any error messages
            const errorMessageDiv = document.getElementById('loginErrorMessage');
            if (errorMessageDiv) {
                errorMessageDiv.style.display = 'none';
            }
        } else if (urlParams.get('login') === 'failed') {
            const loginPopup = document.getElementById('loginPopup');
            const errorMessageDiv = document.getElementById('loginErrorMessage');
            
            // Show error message in popup
            if (errorMessageDiv) {
                errorMessageDiv.textContent = 'Invalid Username or Password';
                errorMessageDiv.style.display = 'block';
            }
            
            // Show login popup so user can try again
            togglePopup(loginPopup);
            
            // Check for last login attempt info
            const lastAttemptParam = urlParams.get('lastAttempt');
            const lastSuccessParam = urlParams.get('lastSuccess');
            
            let loginMessage = 'Login failed (Invalid Username or Password)';
            
            if (lastAttemptParam) {
                try {
                    const lastAttemptDate = new Date(decodeURIComponent(lastAttemptParam));
                    const lastSuccess = lastSuccessParam === 'true';
                    const now = new Date();
                    const timeDiff = now - lastAttemptDate;
                    const minutesDiff = Math.floor(timeDiff / (1000 * 60));
                    const hoursDiff = Math.floor(timeDiff / (1000 * 60 * 60));
                    const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
                    
                    let timeAgo = '';
                    if (daysDiff > 0) {
                        timeAgo = `${daysDiff} day(s) ago`;
                    } else if (hoursDiff > 0) {
                        timeAgo = `${hoursDiff} hour(s) ago`;
                    } else if (minutesDiff > 0) {
                        timeAgo = `${minutesDiff} minute(s) ago`;
                    } else {
                        timeAgo = 'just now';
                    }
                    
                    const attemptType = lastSuccess ? 'successful' : 'unsuccessful';
                    loginMessage = `Login failed (Invalid Username or Password).\n\nLast account activity: ${attemptType} login attempt ${timeAgo} (${lastAttemptDate.toLocaleString()})`;
                } catch (e) {
                    console.error('Error parsing last login attempt:', e);
                }
            }
            
            // Also show alert as fallback
            window.alert(loginMessage);
        } else if (urlParams.get('login') === 'error') {
            const loginPopup = document.getElementById('loginPopup');
            const errorMessageDiv = document.getElementById('loginErrorMessage');
            
            // Show error message in popup
            if (errorMessageDiv) {
                errorMessageDiv.textContent = 'An error occurred during login. Please try again.';
                errorMessageDiv.style.display = 'block';
            }
            
            // Show login popup so user can try again
            togglePopup(loginPopup);
            
            // Also show alert as fallback
            window.alert('An error occurred during login. Please try again.');
        }



        if (logged) {
            document.querySelectorAll('.profileli').forEach(function (elem) {
                elem.style.display = 'block';
            });
            document.querySelectorAll('.logli').forEach(function (elem) {
                elem.style.display = 'none';
            });
        } else {
            document.querySelectorAll('.profileli').forEach(function (elem) {
                elem.style.display = 'none';
            });
            document.querySelectorAll('.logli').forEach(function (elem) {
                elem.style.display = 'block';
            });
        }

        let navbarProfileImage = document.getElementById('navbarProfileImage');
        if (navbarProfileImage) {
            // check if url is empty, if so keep default
            if (img_url !== "") {
                navbarProfileImage.src = img_url;
            }
        }


        // Change behavior based on user role
        if (is_manager) {
            document.getElementById('navbarReserve').innerText = "Reservations";
        }

        // To execute this code only when user is on the / page
        if (window.location.pathname === '/') {
            document.getElementById('navbarHome').classList.add('active');

            // Check if a tier is available and update the main redirect buttons accordingly
            let htmlText;
            for (let i = 1; i <= 3; i++) {
                (async function () {// asynchronous operation function since isTierAvailable is an asynchronous function
                    if (await isTierAvailable(i)) { // waits for the isTierAvailable function to return a value
                        htmlText = `<a href="reserve?tier=${i}">Reserve</a>`;   // Make the button redirect to the reserve page with the tier number
                    } else {
                        htmlText = '<a href="#">All Slots Full</a>';    // Make the button without a redirect
                        document.getElementById(`tier${i}MainBtn`).classList.add('border-no-active');   // Add a class to make the button look inactive (gray)
                    }
                    document.getElementById(`tier${i}MainBtn`).innerHTML = htmlText;    // Update the buttons with the new html (buttons)
                })();// <-- parentheses to call the function immediately (the async operation)
            }
        }

        // To execute this code only when user is on the /reserve page
        if (window.location.pathname === '/reserve') {
            document.getElementById('navbarReserve').classList.add('active');

            // Check if receives a redirect from a tier button
            let urlParams = new URLSearchParams(window.location.search);
            for (let i = 1; i <= 3; i++) {
                if (urlParams.has('tier') && urlParams.get('tier') == i) {
                    // The page was redirected from the button with id 'tier i' and default the select to that tier
                    document.getElementById('tierSelect').value = `tier${i}`;
                }
            }

            // Select tier based on image click
            $('.tier-image-container img').on('click', function () {
                let tierLabel = $(this).next('.tier-label').text(); // Get the tier label of the clicked image
                let tierNumber = tierLabel.match(/\d+/)[0]; // Gets tier number from label
                const tierSelect = document.getElementById('tierSelect');

                // Set flag to prevent change event listener from firing
                if (typeof isChangingTierProgrammatically !== 'undefined') {
                    isChangingTierProgrammatically = true;
                }

                tierSelect.value = `tier${tierNumber}`;

                // Reset flag
                if (typeof isChangingTierProgrammatically !== 'undefined') {
                    isChangingTierProgrammatically = false;
                }

                // Directly call the clearing and repopulation functions
                if (typeof clearSelections === 'function') {
                    clearSelections();
                }
                if (typeof checkSelectionAndPopulateTimeBlocks === 'function') {
                    checkSelectionAndPopulateTimeBlocks();
                }
            });

            if (is_manager) { // if manager, then allow to edit fields
                document.querySelector('div.reservation-form-fields-container input[name="name"]').readOnly = false;
                document.querySelector('div.reservation-form-fields-container input[name="email"]').readOnly = false;
            }

            // Check if the user is not logged in
            if (!logged) {
                // hide and disable input reservation fields
                document.querySelector('div.reservation-form-fields-container input[name="name"]').disabled = true;
                document.querySelector('div.reservation-form-fields-container input[name="email"]').disabled = true;
                $('.reservation-form-fields-container').hide();
            }

        }

        // To execute this code only when user is on the /search page
        if (window.location.pathname === '/search') {
            document.getElementById('navbarSearch').classList.add('active');
        }

        // To execute this code only when user is on the /services page
        if (window.location.pathname === '/services') {
            document.getElementById('navbarServices').classList.add('active');
        }

        // To execute this code only when user is on the /profile page
        if (window.location.pathname === '/profile') {


            if (!getLogged()) {
                window.location.href = '/';
                return;
            }

            document.getElementById('navbarProfile').classList.add('active');

            if (banner_url !== "") {
                document.getElementById('coverBannerContainer').style.backgroundImage = 'url(' + banner_url + ')';
            }

            if (img_url !== "") {
                var profileImage = document.getElementById('profileImage');
                profileImage.src = img_url;

                profileImage.onerror = function () {
                    this.src = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';
                };
            }

            const usernameContainer = document.querySelector('.username-container');
            const mainProfile = document.querySelector('.main-profile'); // Select the .main-profile element

            if (getDisplay() === undefined || getDisplay() === null || getDisplay() === '') {
                usernameContainer.innerHTML = `
                    <div class="no-display"><h4>@</h4>
                    <h4 id="userName" contenteditable="false">${username}</h4>
                    </div>
                                  
                `;
                //usernameContainer.style.flexDirection = 'row';
                if (mainProfile) {
                    mainProfile.style.marginTop = '-90px';
                }
            } else {
                document.getElementById('displayName').innerText = getDisplay();
                document.getElementById('userName').innerText = getUsername();
                usernameContainer.style.flexDirection = 'column';
                if (mainProfile) {
                    mainProfile.style.marginTop = '-95px';
                }
            }

            document.getElementById('userBio').innerText = getBioMsg();
            let role = "Member";
            if (is_manager) {
                role = "Manager";
                document.querySelector('.manager-container').style.display = 'block';
            }
            document.getElementById('roleTag').innerText = role;
        }

        // To execute this code only when user is on the /manage page
        if (window.location.pathname === '/manage') {
            // if the user is not logged and visits /profile, redirect to home page
            if (!logged) {
                window.location.href = '/';
                return;
            }
        }



        //smoothscroll
        $('.scroll-to-section a[href^="#"]').on('click', function (e) {
            e.preventDefault();
            $(document).off("scroll");

            $('.scroll-to-section a').each(function () {
                $(this).removeClass('active');
            })
            $(this).addClass('active');

            var target = this.hash,
                menu = target;
            var target = $(this.hash);
            $('html, body').stop().animate({
                scrollTop: (target.offset().top) - 79
            }, 500, 'swing', function () {
                window.location.hash = target;
                $(document).on("scroll", onScroll);
            });
        });


        // Within /profile page
        let logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            $('#logoutBtn').on('click', function (event) {
                event.preventDefault(); // Prevent default anchor behavior

                // ==== Placeholder: Logic to logout user ====
                alert('Logging out...');
                $.post('/log-out'); //kinda weird but it works
                window.location.href = '/?login=out'; // Redirect to home page
            });
        }



    }); // $(document).ready end

    // Function to check if a tier is available
    async function isTierAvailable(tierNumber) {
        let isAvailable = false;
        await $.ajax({
            url: 'tier-slots',
            type: 'POST',
            data: { tier_num: tierNumber },
            async: true,  // Make the request synchronous
            success: function (data, status) {
                if (status === 'success') {
                    isAvailable = data.isAvail;
                }
            },
            error: function () {
                //no errors :)
            }
        });

        return isAvailable;
        //return isUnavailable;
    }


    function onScroll(event) {
        var scrollPos = $(document).scrollTop();
        $('.nav a').each(function () {
            var currLink = $(this);
            var refElement = $(currLink.attr("href"));
            if (refElement.position().top <= scrollPos && refElement.position().top + refElement.height() > scrollPos) {
                $('.nav ul li a').removeClass("active");
                currLink.addClass("active");
            }
            else {
                currLink.removeClass("active");
            }
        });
    }


    // Page loading animation
    $(window).on('load', function () {
        if ($('.cover').length) {
            $('.cover').parallax({
                imageSrc: $('.cover').data('image'),
                zIndex: '1'
            });
        }

        $("#preloader").animate({
            'opacity': '0'
        }, 600, function () {
            setTimeout(function () {
                $("#preloader").css("visibility", "hidden").fadeOut();
            }, 300);
        });
    });



    const dropdownOpener = $('.main-nav ul.nav .has-sub > a');

    // Open/Close Submenus
    if (dropdownOpener.length) {
        dropdownOpener.each(function () {
            var _this = $(this);

            _this.on('tap click', function (e) {
                var thisItemParent = _this.parent('li'),
                    thisItemParentSiblingsWithDrop = thisItemParent.siblings('.has-sub');

                if (thisItemParent.hasClass('has-sub')) {
                    var submenu = thisItemParent.find('> ul.sub-menu');

                    if (submenu.is(':visible')) {
                        submenu.slideUp(450, 'easeInOutQuad');
                        thisItemParent.removeClass('is-open-sub');
                    } else {
                        thisItemParent.addClass('is-open-sub');

                        if (thisItemParentSiblingsWithDrop.length === 0) {
                            thisItemParent.find('.sub-menu').slideUp(400, 'easeInOutQuad', function () {
                                submenu.slideDown(250, 'easeInOutQuad');
                            });
                        } else {
                            thisItemParent.siblings().removeClass('is-open-sub').find('.sub-menu').slideUp(250, 'easeInOutQuad', function () {
                                submenu.slideDown(250, 'easeInOutQuad');
                            });
                        }
                    }
                }

                e.preventDefault();
            });
        });
    }

})(window.jQuery);






/* Search */
function showSearchForm(option) {
    document.getElementById('searchMemberForm').style.display = 'none';
    document.getElementById('searchSeatsForm').style.display = 'none';
    document.getElementById('availableSeats').style.display = 'none'; // Add this line

    if (option === 'member') {
        document.getElementById('searchMemberForm').style.display = 'block';
    } else if (option === 'seats') {
        document.getElementById('searchSeatsForm').style.display = 'block';
        document.getElementById('availableSeats').style.display = 'block'; // Display available seats for this option
    }
}

function showForm() {
    document.getElementById('reservationForm').style.display = 'block';
}

function submitMemberSearch() {
    // Implement the logic to search for a member by name or ID.
    // This is a placeholder function. 
    alert('Searching for member...');
}

function submitSeatSearch() {
    // Implement the logic to search for available seats by time slot.
    // This is a placeholder function.
    alert('Searching for available seats...');
}
function filterSeatsByTime() {
    const time = document.getElementById('timeInput').value;
    if (!time) {
        alert("Please select a time to search for available seats.");
        return;
    }

    // Placeholder: Logic to fetch available seats based on time
    // This could involve fetching data from a server
    // For demonstration, we'll simulate with static data

    // Simulate fetching available seats for all tiers
    showAvailableSeats();
}

function showAvailableSeats() {
    const seatsContainer = document.getElementById('availableSeats');
    seatsContainer.innerHTML = ''; // Clear previous results

    // Simulate displaying seats for Tier 1 to Tier 3
    ['tier1', 'tier2', 'tier3'].forEach(tier => {
        const tierDiv = document.createElement('div');
        tierDiv.classList.add('tier');
        const title = document.createElement('h3');
        title.textContent = `Available Seats (${tier.toUpperCase()})`;
        tierDiv.appendChild(title);

        // Populate tier with example seats (modify as needed)
        for (let i = 1; i <= 5; i++) { // Example: 5 seats per tier
            const seat = document.createElement('button');
            seat.textContent = `Seat ${i}`;
            seat.classList.add('seat', 'available');
            seat.onclick = function () {
                showForm(); // Function to show the reservation form
            };
            tierDiv.appendChild(seat);
        }

        seatsContainer.appendChild(tierDiv);
    });
}

function showForm() {
    // Show the reservation form similar to the reserve.html functionality
    document.getElementById('reservationForm').style.display = 'block';
}

/* Service */


document.addEventListener("DOMContentLoaded", function () {
    const serviceContent = document.getElementById("serviceContent");

    document.getElementById("printFile").addEventListener("click", function () {
        serviceContent.innerHTML = `
        <div class="print-file" id="printFile">
            <h2>Print a File</h2>
            <p>Select your file to print:</p>
            <div class="file-drop-area">
                <span class="fake-btn">Choose files</span>
                <span class="file-msg">or drag and drop files here</span>
                <input class="file-input" type="file" multiple></input>
            </div>
            <button class = "submit-btn" onclick="alert('File submitted for printing')">Submit</button>
        </div>
        `;
    });



    document.getElementById("orderFood").addEventListener("click", function () {
        serviceContent.innerHTML = `
            <div class = "food-order">
            <h2>Order Food</h2>
            <p>Select items to order:</p>
            <div class="food-menu">
                <div class="food-item">
                    <img src="assets/images/Pancit_canton.png" alt="Pancit Canton">
                    <label><input type="checkbox" name="food" value="Pancit Canton - P50"> Pancit Canton - P50</label>
                </div>
                <div class="food-item">
                    <img src="assets/images/shin-cup.png" alt="Shin Ramyun">
                    <label><input type="checkbox" name="food" value="Shin Ramyun - P100"> Shin Ramyun - P100</label>
                </div>
                <div class="food-item">
                    <img src="assets/images/pizza.png" alt="Pepperoni Pizza">
                    <label><input type="checkbox" name="food" value="Pepperoni Pizza - P120"> Pepperoni Pizza - P120</label>
                </div>
                <div class="food-item">
                    <img src="assets/images/coke.webp" alt="Coke">
                    <label><input type="checkbox" name="food" value="Coke - P70"> Coke - P70</label>
                </div>
                <div class="food-item">
                    <img src="assets/images/water.webp" alt="Water">
                    <label><input type="checkbox" name="food" value="Water - P50"> Water - P50</label>
                </div>
            </div>
            <button type="button" class="food-submit-btn">Order</button>
            </div>
        `;
    });


    document.getElementById("litecoinShop").addEventListener("click", function () {
        serviceContent.innerHTML = `
        <div class="litecoin-shop" id="litecoinShop">
            <h2>Litecoin Shop</h2>
            <p>Use your litecoins to purchase rewards:</p>
            <form id="litecoinShopForm" class="litecoin-shop-form">
                <label class="litecoin-option">
                    <input type="radio" name="reward" value="100 Litecoins for $10 Credit">
                    <span>100 Litecoins for P1000 Credit</span>
                </label>
                <label class="litecoin-option">
                    <input type="radio" name="reward" value="200 Litecoins for $25 Credit">
                    <span>200 Litecoins for P2000 Credit</span>
                </label>
                <label class="litecoin-option">
                    <input type="radio" name="reward" value="500 Litecoins for $70 Credit">
                    <span>500 Litecoins for P5000 Credit</span>
                </label>
            <button type="button" class="litecoin-submit-btn">Purchase</button>
            </form>
        </div>
        `;
    });
});

document.addEventListener("DOMContentLoaded", function () {
    var fileInput = document.querySelector(".file-input");
    var dropArea = document.querySelector(".file-drop-area");
    var fileMsg = document.querySelector(".file-msg");

    dropArea.addEventListener("dragover", function (e) {
        e.preventDefault();
        dropArea.classList.add("active");
        fileMsg.textContent = "Release to upload files";
    });

    dropArea.addEventListener("dragleave", function (e) {
        dropArea.classList.remove("active");
        fileMsg.textContent = "or drag and drop files here";
    });

    dropArea.addEventListener("drop", function (e) {
        e.preventDefault();
        dropArea.classList.remove("active");
        fileInput.files = e.dataTransfer.files;
        // Assuming you want to list the file names
        var filesList = Array.from(e.dataTransfer.files).map(file => file.name).join(", ");
        fileMsg.textContent = filesList || "or drag and drop files here";
    });

    fileInput.addEventListener("change", function () {
        // Assuming you want to list the file names
        var filesList = Array.from(fileInput.files).map(file => file.name).join(", ");
        fileMsg.textContent = filesList || "or drag and drop files here";
    });
});


function submitOrder() {
    const selectedItems = document.querySelectorAll('#foodOrderForm input[name="food"]:checked');
    const selectedValues = Array.from(selectedItems).map(item => item.value);
    if (selectedValues.length > 0) {
        alert('Order successfully placed for: ' + selectedValues.join(', '));
    } else {
        alert('No items selected. Please select at least one item to order.');
    }
}

function purchaseReward() {
    const selectedReward = document.querySelector('#litecoinShopForm input[name="reward"]:checked');
    if (selectedReward) {
        alert(`Reward successfully purchased: ${selectedReward.value}`);
    } else {
        alert('No reward selected. Please select a reward to purchase.');
    }
}

// Function to toggle popups
function togglePopup(popup) {
    const body = document.body;

    if (popup.style.display === "block") {
        popup.style.display = "none";
        body.classList.remove("body-no-scroll");
    } else {
        popup.style.display = "block";
        body.classList.add("body-no-scroll");

        popup.style.pointerEvents = "all";
    }
}

document.addEventListener("DOMContentLoaded", function () {
    let loginBtn = document.getElementById('loginBtn');
    let loginPopup = document.getElementById('loginPopup');
    let createAccountPopup = document.getElementById('createAccountPopup');
    let confirmationPopup = document.getElementById('confirmationPopup');
    let closeBtns = document.querySelectorAll('.login-popup .close, .create-account-popup .close');
    let createAccountLink = document.getElementById('createAccountLink');
    let loginLink = document.getElementById('loginLink');
    let forms = document.querySelectorAll('form');

    // Setup email validation for all email inputs
    setupEmailValidation();

    // Show the login popup when login button is clicked
    if (loginBtn) {
        loginBtn.addEventListener('click', function (event) {
            event.preventDefault(); // Prevent default anchor behavior
            togglePopup(loginPopup);
        });
    }

    // Close popups when close button is clicked
    closeBtns.forEach(function (btn) {
        btn.addEventListener('click', function (event) {
            event.preventDefault(); // Prevent default anchor behavior
            togglePopup(this.closest('.login-popup') || this.closest('.create-account-popup') || this.closest('.confirmation-popup'));

            // clears the form within the popup div when close button is clicked
            // Find the closest div and then find the form within that div
            let closestDiv = this.closest('div');
            if (closestDiv) {
                let formInClosestDiv = closestDiv.querySelector('form');
                // Reset the form if it exists
                if (formInClosestDiv) {
                    formInClosestDiv.reset();
                }
                // Clear error messages when closing popup
                let errorMessageDiv = closestDiv.querySelector('#loginErrorMessage');
                if (errorMessageDiv) {
                    errorMessageDiv.style.display = 'none';
                }
            }
        });
    });


    // Show the create account popup when "Create here" is clicked
    createAccountLink.addEventListener('click', function (event) {
        event.preventDefault(); // Prevent default anchor behavior
        togglePopup(loginPopup); // Close the login popup
        togglePopup(createAccountPopup); // Open the create account popup
    });

    loginLink.addEventListener('click', function (event) {
        event.preventDefault(); // Prevent default anchor behavior
        togglePopup(createAccountPopup); // Close the create account popup
        togglePopup(loginPopup); // Open the login popup
    });

    // Forgot password link
    let forgotPasswordLink = document.getElementById('forgotPasswordLink');
    let forgotPasswordPopup = document.getElementById('forgotPasswordPopup');
    let backToLoginLink = document.getElementById('backToLoginLink');
    let backToForgotPasswordLink = document.getElementById('backToForgotPasswordLink');

    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function (event) {
            event.preventDefault();
            togglePopup(loginPopup); // Close login popup
            togglePopup(forgotPasswordPopup); // Open forgot password popup
            // Reset to step 1
            document.getElementById('forgotPasswordStep1').style.display = 'block';
            document.getElementById('forgotPasswordStep2').style.display = 'none';
            document.getElementById('forgotPasswordForm').reset();
            document.getElementById('resetPasswordForm').reset();
            const errorDiv = document.getElementById('forgotPasswordErrorMessage');
            if (errorDiv) {
                errorDiv.style.display = 'none';
            }
        });
    }

    if (backToLoginLink) {
        backToLoginLink.addEventListener('click', function (event) {
            event.preventDefault();
            togglePopup(forgotPasswordPopup); // Close forgot password popup
            togglePopup(loginPopup); // Open login popup
        });
    }

    if (backToForgotPasswordLink) {
        backToForgotPasswordLink.addEventListener('click', function (event) {
            event.preventDefault();
            // Go back to step 1
            document.getElementById('forgotPasswordStep1').style.display = 'block';
            document.getElementById('forgotPasswordStep2').style.display = 'none';
            document.getElementById('resetPasswordForm').reset();
            const errorDiv = document.getElementById('forgotPasswordErrorMessage');
            if (errorDiv) {
                errorDiv.style.display = 'none';
            }
        });
    }

    // Close forgot password popup
    let forgotPasswordCloseBtn = forgotPasswordPopup ? forgotPasswordPopup.querySelector('.close') : null;
    if (forgotPasswordCloseBtn) {
        forgotPasswordCloseBtn.addEventListener('click', function (event) {
            event.preventDefault();
            togglePopup(forgotPasswordPopup);
            // Reset to step 1
            document.getElementById('forgotPasswordStep1').style.display = 'block';
            document.getElementById('forgotPasswordStep2').style.display = 'none';
            document.getElementById('forgotPasswordForm').reset();
            document.getElementById('resetPasswordForm').reset();
            const errorDiv = document.getElementById('forgotPasswordErrorMessage');
            if (errorDiv) {
                errorDiv.style.display = 'none';
            }
        });
    }

    // Load security questions when page loads
    loadSecurityQuestions();

    // Ensure security questions are different
    let securityQuestion1Select = document.getElementById('securityQuestion1');
    let securityQuestion2Select = document.getElementById('securityQuestion2');
    
    if (securityQuestion1Select && securityQuestion2Select) {
        securityQuestion1Select.addEventListener('change', function() {
            if (this.value === securityQuestion2Select.value && this.value !== '') {
                alert('Security questions must be different. Please select a different question.');
                this.value = '';
            }
        });
        
        securityQuestion2Select.addEventListener('change', function() {
            if (this.value === securityQuestion1Select.value && this.value !== '') {
                alert('Security questions must be different. Please select a different question.');
                this.value = '';
            }
        });
    }

    //Reservation page form confirmation popup handler
    let reservationForm = document.forms["reservationForm"];
    if (reservationForm) {
        let submitBool = false;
        let h4Element = document.querySelector('#confirmationPopup h4');

        // Add an event listener for the form's submit event
        reservationForm.addEventListener('submit', function (event) {
            // Prevent the form from being submitted
            event.preventDefault();

            // Get the submit button
            let submitBtn = reservationForm.elements['submitBtn'];

            let submitValue = submitBtn.value;

            if (submitValue == 'Edit') {
                if (logged) {// Show the popup confirmation
                    // Replace the HTML of the h4 element
                    h4Element.innerHTML = 'Proceed to Edit Reservation';
                    // Show the confirmation popup

                    // Select the #timeBlocksContainer div

                    let divElement = document.querySelector('#timeBlocksContainer');

                    // Select all child elements within the div
                    let childElements = divElement.querySelectorAll('*');
                    let time = null;
                    // Loop through the child elements and check their color
                    childElements.forEach(function (childElement) {
                        let blockElements = childElement.querySelectorAll('button');
                        blockElements.forEach(function (blockElement) {
                            if (compareBackgroundColorHex(blockElement, "#4CAF50")) { // rgb(76, 175, 80) is the RGB equivalent of #4CAF50
                                time = blockElement.innerText;
                            }
                        });
                    });



                    // seats
                    divElement = document.querySelector('#seatsContainer');
                    // Select all child elements within the div
                    childElements = divElement.querySelectorAll('*');
                    let seat = null;
                    childElements.forEach(function (childElement) {
                        let blockElements = childElement.querySelectorAll('button');
                        blockElements.forEach(function (blockElement) {
                            if (compareBackgroundColorHex(blockElement, "#FFFFFF")) { // rgb(76, 175, 80) is the RGB equivalent of #4CAF50
                                seat = blockElement.innerText;
                            }
                        });

                    });

                    // Select the dropdowns
                    let tierSelect = document.querySelector('#tierSelect');
                    let daySelect = document.querySelector('#daySelect');

                    // Get the selected values
                    let selectedTier = tierSelect.value.match(/\d+/)[0]; // gets integer part only
                    let selectedDay = daySelect.value;

                    console.log('Selected Tier:', selectedTier);
                    console.log('Selected Day:', selectedDay);

                    // Get the input values
                    let reserveUsername = reservationForm.elements['name'].value;
                    let reserveEmail = reservationForm.elements['email'].value;

                    if (getIsManager()) {
                        if (reserveUsername == "") {
                            reserveUsername = "Walk-in";
                        }
                        if (reserveEmail == "") {
                            reserveEmail = "Walk-in";
                        }
                    }

                    h4Element.insertAdjacentHTML('afterend', `<p>Username: ${reserveUsername}</p><p>Email: ${reserveEmail}</p><p>Selected Tier: ${selectedTier}</p><p>Selected Day: ${selectedDay}</p><p>Selected Time/s: ${time}</p><p>Selected Seat: ${seat}</p>`);
                    // replace values of the hidden inputs
                    reservationForm.elements["submitType"].value = "edit";
                    reservationForm.elements['selectedTier'].value = selectedTier;
                    reservationForm.elements['selectedDay'].value = selectedDay;
                    reservationForm.elements['time'].value = time;
                    reservationForm.elements['seat'].value = seat.match(/\d+/)[0];
                    reservationForm.elements['reserveManager'].value = getIsManager();
                    reservationForm.elements['reserverName'].value = getUsername(); // not needed
                    reservationForm.elements['reserverEmail'].value = getEmail();   // not needed
                    reservationForm.action = 'edit-reservation';

                    togglePopup(confirmationPopup);
                }
            } else {

                submitBool = true;

                if (logged) {// Show the popup confirmation
                    // Replace the HTML of the h4 element
                    h4Element.innerHTML = 'Confirm Reservation';
                    // Show the confirmation popup

                    // Select the #timeBlocksContainer div
                    let divElement = document.querySelector('#timeBlocksContainer');

                    // Select all child elements within the div
                    let childElements = divElement.querySelectorAll('*');
                    let time = "";
                    childElements.forEach(function (childElement) {
                        if (compareBackgroundColorHex(childElement, "#FFFFFF")) {
                            time = time + childElement.innerText + " ";
                        }
                    });


                    // seats
                    divElement = document.querySelector('#seatsContainer');
                    // Select all child elements within the div
                    childElements = divElement.querySelectorAll('*');
                    let seat = null;
                    childElements.forEach(function (childElement) {
                        let blockElements = childElement.querySelectorAll('button');
                        blockElements.forEach(function (blockElement) {
                            if (compareBackgroundColorHex(blockElement, "#FFFFFF")) { // rgb(76, 175, 80) is the RGB equivalent of #4CAF50
                                seat = blockElement.innerText;
                            }
                        });

                    });

                    // Select the dropdowns
                    let tierSelect = document.querySelector('#tierSelect');
                    let daySelect = document.querySelector('#daySelect');

                    // Get the selected values
                    let selectedTier = tierSelect.value.match(/\d+/)[0]; // gets integer part only
                    let selectedDay = daySelect.value;

                    console.log('Selected Tier:', selectedTier);
                    console.log('Selected Day:', selectedDay);

                    // Get the input values
                    let reserveUsername = reservationForm.elements['name'].value;
                    let reserveEmail = reservationForm.elements['email'].value;

                    if (getIsManager()) {
                        if (reserveUsername == "") {
                            reserveUsername = "Walk-in";
                        }
                        if (reserveEmail == "") {
                            reserveEmail = "Walk-in";
                        }
                    }

                    h4Element.insertAdjacentHTML('afterend', `<p>Username: ${reserveUsername}</p><p>Email: ${reserveEmail}</p><p>Selected Tier: ${selectedTier}</p><p>Selected Day: ${selectedDay}</p><p>Selected Time/s: ${time}</p><p>Selected Seat: ${seat}</p>`);
                    // replace values of the hidden inputs
                    /* <input type="hidden" name="selectedTier" id="selectedTier">
                    <input type="hidden" name="selectedDay" id="selectedDay">
                    <input type="hidden" name="time" id="time">
                    <input type="hidden" name="seat" id="seat"></input> */
                    reservationForm.elements['selectedTier'].value = selectedTier;
                    reservationForm.elements['selectedDay'].value = selectedDay;
                    reservationForm.elements['time'].value = time;
                    reservationForm.elements['seat'].value = seat.match(/\d+/)[0];
                    reservationForm.elements['reserveManager'].value = getIsManager();
                    reservationForm.elements['reserverName'].value = getUsername();
                    reservationForm.elements['reserverEmail'].value = getEmail();

                    togglePopup(confirmationPopup);
                } else {
                    togglePopup(loginPopup);
                }
            }
        });

        // Select the delete button
        let deleteButton = document.getElementById('deleteButtonRes');

        // Add an event listener for the delete button's click event
        deleteButton.addEventListener('click', function (event) {


            if (logged) {


                // Show the confirmation popup

                // Replace the HTML of the h4 element
                h4Element.innerHTML = 'Confirm Deletion';

                // Select the #timeBlocksContainer div
                let divElement = document.querySelector('#timeBlocksContainer');

                // Select all child elements within the div
                let childElements = divElement.querySelectorAll('*');
                let time = null;
                // Loop through the child elements and check their color
                childElements.forEach(function (childElement) {
                    let blockElements = childElement.querySelectorAll('button');
                    blockElements.forEach(function (blockElement) {
                        if (compareBackgroundColorHex(blockElement, "#4CAF50")) { // rgb(76, 175, 80) is the RGB equivalent of #4CAF50
                            time = blockElement.innerText;
                        }
                    });

                });


                // seats
                divElement = document.querySelector('#seatsContainer');
                // Select all child elements within the div
                childElements = divElement.querySelectorAll('*');
                let seat = null;
                childElements.forEach(function (childElement) {
                    let blockElements = childElement.querySelectorAll('button');
                    blockElements.forEach(function (blockElement) {
                        if (compareBackgroundColorHex(blockElement, "#FFFFFF")) { // rgb(76, 175, 80) is the RGB equivalent of #4CAF50
                            seat = blockElement.innerText;
                        }
                    });

                });

                // Select the dropdowns
                let tierSelect = document.querySelector('#tierSelect');
                let daySelect = document.querySelector('#daySelect');

                // Get the selected values
                let selectedTier = tierSelect.value.match(/\d+/)[0];
                let selectedDay = daySelect.value;

                console.log('Selected Tier:', selectedTier);
                console.log('Selected Day:', selectedDay);

                //alert(time);

                const details = unavailableTimeSlots[time];
                const delUsername = details.name;
                const delEmail = details.email;

                h4Element.insertAdjacentHTML('afterend', `<p>Username: ${delUsername}</p><p>Email: ${delEmail}</p><p>Selected Tier: ${selectedTier}</p><p>Selected Day: ${selectedDay}</p><p>Selected Time: ${time}</p><p>Selected Seat: ${seat}</p>`);


                reservationForm.elements["submitType"].value = "delete";
                reservationForm.elements['selectedTier'].value = selectedTier;
                reservationForm.elements['selectedDay'].value = selectedDay;
                reservationForm.elements['time'].value = time;
                reservationForm.elements['seat'].value = seat.match(/\d+/)[0];
                reservationForm.elements['reserveManager'].value = getIsManager();
                reservationForm.elements['reserverName'].value = getUsername();
                reservationForm.elements['reserverEmail'].value = getEmail();
                togglePopup(confirmationPopup);
            } else {
                // Show the login popup
                togglePopup(loginPopup);
            }
        });

        // Select the confirmation button
        let confirmationButton = document.getElementById('confirm-confirmation');
        // Add an event listener for the confirmation button's click event
        confirmationButton.addEventListener('click', function (event) {
            // Prevent the button's default action
            event.preventDefault();

            // Submit the form manually
            if (submitBool == true) {
                submitBool = false;
                reservationForm.submit();
            } else {
                reservationForm.submit();
                // window.location.href = '/reserve?delete=true';
                // for delete popup function
            }
        });

        // Select the cancel button
        let cancelButton = document.getElementById('cancel-confirmation');

        // Add an event listener for the cancel button's click event
        cancelButton.addEventListener('click', function (event) {
            submitBool = false;
            // Prevent the button's default action
            event.preventDefault();


            togglePopup(confirmationPopup);

            // clears confirmation popup details
            // Hide the popup confirmation
            // Select the confirmationdiv
            let divElement = document.querySelector('#confirmationPopup');

            // Select all p elements within the div
            let pElements = divElement.querySelectorAll('p');

            // Loop through the p elements and remove each one
            pElements.forEach(function (pElement) {
                pElement.remove();
            });
        });

        // Select the close button
        let closeButton = document.querySelector('#confirmationPopup .close');
        // Add an event listener for the close button's click event
        closeButton.addEventListener('click', function (event) {
            submitBool = false;

            // Prevent the button's default action
            event.preventDefault();

            // Hide the popup confirmation
            togglePopup(confirmationPopup);

            // clears confirmation popup details
            // Hide the popup confirmation
            // Select the confirmationdiv
            let divElement = document.querySelector('#confirmationPopup');

            // Select all p elements within the div
            let pElements = divElement.querySelectorAll('p');

            // Loop through the p elements and remove each one
            pElements.forEach(function (pElement) {
                pElement.remove();
            });
        });
    } //Reservation page confirmation popup handler END

});

/* === Manage === */

// Placeholder data to simulate backend response
const reservationDetails = {
    userName: "John Doe",
    userEmail: "johndoe@example.com",
    tierSelected: "tier2",
    selectedDate: "2024-03-15", // Example date
    selectedSeat: 5, // Example seat number
    selectedTimeBlocks: ["09:00", "09:30"] // Example selected time blocks
};

document.addEventListener('DOMContentLoaded', () => {
    // To execute this code only when user is not on the /manage page
    if (!(window.location.pathname === '/manage')) {
        //loadReservationDetails();
        lockSelections();
    }

});

function loadReservationDetails() {
    // Load user details
    document.getElementById('userName').value = reservationDetails.userName;
    document.getElementById('userEmail').value = reservationDetails.userEmail;

    // Select and lock the tier
    const tierSelect = document.getElementById('tierSelect');
    tierSelect.value = reservationDetails.tierSelected;
    tierSelect.disabled = true; // Lock the tier selection

    // Populate and lock date selection (assuming you have a function to populate dates)
    populateDates(); // This function should populate your date select options
    const dateSelect = document.getElementById('daySelect');
    dateSelect.value = reservationDetails.selectedDate;
    dateSelect.disabled = true; // Optionally lock the date selection

    // Mark the selected seat as selected
    // This should ideally run after your seat generation code
    markSelectedSeat(reservationDetails.selectedSeat);

    // Populate and mark selected time blocks
    populateTimeBlocks(reservationDetails.selectedTimeBlocks);
}

function populateDates() {
    // Populate your date options here, similar to how you populate time blocks
    const daySelect = document.getElementById('daySelect');
    // Example: Populate with dates. This should be dynamic based on your requirements.
    const option = document.createElement('option');
    option.value = reservationDetails.selectedDate; // Use the placeholder date
    option.textContent = reservationDetails.selectedDate; // Same as above
    daySelect.appendChild(option);
}

function markSelectedSeat(seatNumber) {
    // Assuming seats are already generated and have IDs or data attributes to identify them
    const selectedSeat = document.querySelector(`.seat[data-seat-number="${seatNumber}"]`);
    if (selectedSeat) {
        selectedSeat.classList.add('selected');
        selectedSeat.disabled = true; // Disable the button to prevent changing the selection
    }
}

//not used
function populateTimeBlocks(selectedTimes = []) {
    const isManagePage = document.getElementById('managePage') !== null;
    const timeBlocksContainer = document.getElementById('timeBlocksContainer');
    timeBlocksContainer.innerHTML = ''; // Clear previous time blocks
    timeBlocksContainer.style.display = 'block'; // Ensure the container is visible

    // Generate time blocks
    for (let hour = 0; hour < 24; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
            const timeBlock = document.createElement('button');
            timeBlock.classList.add('time-block', 'available'); // 'available' for styling
            const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            timeBlock.textContent = timeString;
            timeBlock.value = timeString;

            if (isManagePage) {
                // For manage.html, disable the time blocks and mark selected ones
                timeBlock.disabled = true; // Disable the buttons to prevent changing the selection
                if (selectedTimes.includes(timeString)) {
                    timeBlock.classList.add('selected');
                }
            } else {
                // For reserve.html, keep the time blocks interactive
                timeBlock.addEventListener('click', function () {
                    // Toggle selection logic here
                });
            }

            timeBlocksContainer.appendChild(timeBlock);
        }
    }
}


// Call this function after your seat and time block generation logic to lock the selections
function lockSelections() {
    // Additional logic to lock selections, if not already handled in the above functions
}


function fetchReservationDetails() {
    fetch('path/to/your/api/endpoint')
        .then(response => response.json())
        .then(data => {
            document.getElementById('userName').value = data.userName;
            document.getElementById('userEmail').value = data.userEmail;
            document.getElementById('tierText').textContent = data.tierSelected;
            // Process additional data as needed
        })
        .catch(error => console.error('Error loading reservation details:', error));
}

/* === Manage END ===*/


// === Forms ===

async function checkLogin() {
    let form = $('form[name="login"]'); // Selects the form with the name 'login'
    return await checkCredentials(form, 'Login');
}

// make the funciton to be async with async keyword (required by await keyword)
// at the form [ onsubmit="event.preventDefault(); checkLogin().then(valid => { if (valid) this.submit(); })" ]
// ^^ supports for asynchronous operations --- checkLogin() is assumed to be a function that returns a Promise. This Promise represents the ongoing AJAX request to check the login credentials.
// ^^ The .then(valid => { if (valid) this.submit(); }) part is a Promise chain. When the Promise returned by checkLogin() resolves, the function passed to .then() is called with the resolved value. 
// ^^ If the resolved value (valid) is truthy, the form is manually submitted with this.submit().
async function checkCredentials(form, prompt) {

    let username = form.find('input[name="username"]').val(); // Gets the value of the input with the name 'username'
    let password = form.find('input[name="password"]').val(); // Gets the value of the input with the name 'password'

    let valid = false;
    let user = null;
    let lockoutMessage = null;

    try {
        // uses await to wait for the response from the server instead of forcing synchronousity
        let response = await $.ajax({   // returns a JSON with user element object
            url: '/check-login',    // basically to check username and password field credentials
            type: 'POST',
            data: {
                username: username,
                password: password
            }
        });

        valid = response.valid;
        
        // Check for lockout information
        if (response.locked && response.remainingMinutes) {
            lockoutMessage = `Account locked. Please try again in ${response.remainingMinutes} minute(s).`;
        } else if (response.reason) {
            lockoutMessage = response.reason;
        }
    } catch (error) {
        console.error('Error:', error);
    }

    // Display appropriate message
    const errorMessageDiv = document.getElementById('loginErrorMessage');
    
    if (valid) {
        // Clear error message on success
        if (errorMessageDiv) {
            errorMessageDiv.style.display = 'none';
        }
        window.alert(prompt + " successful");
    } else {
        // Show error message in popup
        if (errorMessageDiv) {
            if (lockoutMessage) {
                errorMessageDiv.textContent = lockoutMessage;
            } else {
                errorMessageDiv.textContent = 'Invalid Username or Password';
            }
            errorMessageDiv.style.display = 'block';
        }
        
        // Also show alert
        if (lockoutMessage) {
            window.alert(lockoutMessage);
        } else {
            window.alert(prompt + ' failed (Invalid Username or Password)');
        }
    }

    return valid;
}

// Setup email validation for all email inputs
function setupEmailValidation() {
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

    // Find all email inputs
    const emailInputs = document.querySelectorAll('input[type="email"], input[name="email"], input[id="AccountEmail"]');

    emailInputs.forEach(function (emailInput) {
        // Find or create error message element
        let errorMessage = emailInput.nextElementSibling;
        if (!errorMessage || !errorMessage.classList.contains('email-error-message')) {
            errorMessage = document.createElement('small');
            errorMessage.className = 'email-error-message';
            errorMessage.style.cssText = 'display: none; color: #db3636; font-size: 12px; margin-top: 5px;';
            errorMessage.textContent = 'Invalid email format';
            emailInput.parentNode.insertBefore(errorMessage, emailInput.nextSibling);
        }

        // Validate on input
        emailInput.addEventListener('input', function (e) {
            const value = e.target.value.trim();

            if (value === '') {
                errorMessage.style.display = 'none';
                emailInput.style.borderColor = '';
                return;
            }

            if (!emailRegex.test(value)) {
                errorMessage.style.display = 'block';
                emailInput.style.borderColor = '#db3636';
            } else {
                errorMessage.style.display = 'none';
                emailInput.style.borderColor = '';
            }
        });

        // Validate on blur
        emailInput.addEventListener('blur', function (e) {
            const value = e.target.value.trim();

            if (value === '') {
                errorMessage.style.display = 'none';
                emailInput.style.borderColor = '';
                return;
            }

            if (!emailRegex.test(value)) {
                errorMessage.style.display = 'block';
                emailInput.style.borderColor = '#db3636';
            } else {
                errorMessage.style.display = 'none';
                emailInput.style.borderColor = '';
            }
        });
    });
}

// client-side validation for creating an account
function validateCreateUser() {
    // Get form values
    let form = $('form[name="createUser"]');

    return validateUserCreateCredentials(form);
}

// client-side validation for creating an account (Manager tools)
function validateCreateUserM() {
    // Get form values
    let form = $('form[name="createUserM"]');

    return validateUserCreateCredentials(form);
}

function validateUserCreateCredentials(form) {
    let username = form.find('input[name="newUsername"]').val();
    let email = form.find('input[name="email"]').val();
    let password = form.find('input[name="newPassword"]').val();
    let confirmPassword = form.find('input[name="confirmPassword"]').val();
    let securityQuestion1 = form.find('select[name="securityQuestion1"]').val();
    let securityAnswer1 = form.find('input[name="securityAnswer1"]').val();
    let securityQuestion2 = form.find('select[name="securityQuestion2"]').val();
    let securityAnswer2 = form.find('input[name="securityAnswer2"]').val();

    // Validate form values
    if (username == "" || email == "" || password == "" || confirmPassword == "") {
        alert("All fields must be filled out");
        return false;
    }

    // Validate security questions
    if (!securityQuestion1 || !securityAnswer1 || !securityQuestion2 || !securityAnswer2) {
        alert("Security questions and answers are required");
        return false;
    }

    if (securityQuestion1 === securityQuestion2) {
        alert("Security questions must be different");
        return false;
    }

    if (securityAnswer1.trim().length < 2 || securityAnswer2.trim().length < 2) {
        alert("Security answers must be at least 2 characters long");
        return false;
    }

    if (securityAnswer1.trim().length > 255 || securityAnswer2.trim().length > 255) {
        alert("Security answers must be at most 255 characters long");
        return false;
    }

    // Username validation
    let usernameRegex = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
    if (!usernameRegex.test(username)) {
        alert("Username must only contain letters, numbers, and underscores, and must start with a letter or underscore.");
        return false;
    }

    // Email validation
    let emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(email)) {
        alert("Invalid email format");
        return false;
    }

    if (password != confirmPassword) {
        alert("Passwords do not match");
        return false;
    }

    // Password validation
    let passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
        alert("Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 numeric, and 1 special character.");
        return false;
    }

    // If all validation passes, return true to allow the form to continue submitting
    return true;
}

async function checkCreateUser() {
    let form = $('form[name="createUser"]'); // Selects the form with the name 'createUser'
    let is_manager = false;

    return await checkCreateNewAccount(form, is_manager);
}

async function checkCreateFromManager() {
    let form = $('form[name="createUserM"]'); // Selects the form with the name 'createUser'
    let account_type = form.find('select[name="accountType"]').val(); // Gets the value of the input with the name 'accountType'
    let is_manager = (account_type == "manager");

    return await checkCreateNewAccount(form, is_manager);
}

async function checkCreateNewAccount(form, is_manager) {
    let username = form.find('input[name="newUsername"]').val(); // Gets the value of the input with the name 'newUsername'
    let email = form.find('input[name="email"]').val(); // Gets the value of the input with the name 'email'
    let displayname = form.find('input[name="displayName"]').val(); // Gets the value of the input with the name 'displayName'
    let password = form.find('input[name="newPassword"]').val(); // Gets the value of the input with the name 'newPassword'
    let confirmPassword = form.find('input[name="confirmPassword"]').val(); // Gets the value of the input with the name 'password
    let securityQuestion1 = form.find('select[name="securityQuestion1"]').val();
    let securityAnswer1 = form.find('input[name="securityAnswer1"]').val();
    let securityQuestion2 = form.find('select[name="securityQuestion2"]').val();
    let securityAnswer2 = form.find('input[name="securityAnswer2"]').val();

    let data = {
        username: username,
        email: email,
        display: displayname,
        password: password,
        confirmPassword: confirmPassword,
        is_manager: is_manager,
        securityQuestion1: securityQuestion1,
        securityAnswer1: securityAnswer1,
        securityQuestion2: securityQuestion2,
        securityAnswer2: securityAnswer2
    };

    return await checkCreateAccount(data);
}

async function checkCreateAccount(data) {
    let valid = false;
    let reason = "Account Creation Failed";

    // will String and valid boolean; the String is used in window.alert
    try {
        // uses await to wait for the response from the server instead of forcing synchronousity
        let response = await $.ajax({   // returns a JSON with user element object
            url: '/create-account',
            type: 'POST',
            data: data
        });

        valid = response.valid;
        reason = response.reason;
        window.alert(reason);
        return valid;
    } catch (error) {
        window.alert('Error:', error);
    }
}

document.addEventListener('DOMContentLoaded', function () {
    var editBtn = document.getElementById('editProfileBtn');
    var displayName = document.getElementById('displayName');
    var userBio = document.getElementById('userBio');
    var profileImageContainer = document.getElementById('profileImageContainer');
    var coverImageContainer = document.getElementById('coverBannerContainer');
    var imageOverlay = document.getElementById('imageOverlay');
    var coverOverlay = document.getElementById('coverOverlay');
    var profileImageInput = document.getElementById('profileImageInput');
    var coverImageInput = document.getElementById('coverImageInput');
    var editIcon = document.getElementById('editIcon');
    var mainProfile = document.getElementById('main-profile');
    var addDisplay = document.getElementById('addDisplayBtn');
    var addDisplayContainer = document.getElementById('addDisplayContainer');

    var editing = false;

    function toggleEditMode() {
        if (document.getElementById('displayName')) {
            displayName = document.getElementById('displayName');
        }

        editing = !editing;
        userBio.contentEditable = editing;
        displayName.contentEditable = editing;

        if (editing) {
            addedDisplay = false;
            if (getDisplay()) {
                displayName.focus();
            } else {
                addDisplayContainer.innerHTML = `
                    <button class="add-display" id="addDisplayBtn" onclick="updateUsernameContainer()">
                    <li class="fa fa-plus"></li> Add Display Name
                    </button>`;
            }
            displayName.classList.add('editable');
            userBio.classList.add('editable');
            editIcon.className = 'fa fa-check';
            imageOverlay.classList.add('cursor-pointer');
            coverOverlay.classList.add('cursor-pointer');
        } else {
            addedDisplay = false;
            addDisplayContainer.innerHTML = ``;
            displayName.classList.remove('editable');
            userBio.classList.remove('editable');
            editIcon.className = 'fa fa-pencil';
            imageOverlay.classList.remove('cursor-pointer');
            coverOverlay.classList.remove('cursor-pointer');
            console.log(getDisplay()); //important for some reason; breaks otherwise
        }
        profileImageContainer.classList.toggle('with-overlay', editing);
        coverImageContainer.classList.toggle('with-overlay', editing);
    }

    var displayNameMaxLength = 25;
    var userBioMaxLength = 255;

    // Pattern for displayName: only letters, numbers, and special characters @$!%*?& 
    var displayNamePattern = /^[A-Za-z\d@$!%*?&\s]*$/;
    // Pattern for bio: only letters, numbers, spaces, and special characters @$!%*?&
    var bioPattern = /^[A-Za-z\d@$!%*?&\s]*$/;

    // Prevent input if it would exceed maxlength (but allow deletion and other non-insert operations)
    displayName.addEventListener('beforeinput', function (e) {
        // Allow deletion, formatting, and other non-insert operations
        if (e.inputType === 'deleteContentBackward' ||
            e.inputType === 'deleteContentForward' ||
            e.inputType === 'deleteByDrag' ||
            e.inputType === 'deleteByCut' ||
            e.inputType.startsWith('format')) {
            return;
        }

        var currentLength = displayName.textContent.length;
        var inputLength = 0;

        if (e.inputType === 'insertText' || e.inputType === 'insertCompositionText') {
            inputLength = e.data ? e.data.length : 1;
        } else if (e.inputType === 'insertFromPaste' || e.inputType === 'insertFromDrop') {
            // For paste/drop, check the clipboard data length
            var pasteData = '';
            if (e.dataTransfer) {
                pasteData = e.dataTransfer.getData('text/plain');
            } else if (e.clipboardData) {
                pasteData = e.clipboardData.getData('text/plain');
            }
            inputLength = pasteData ? pasteData.length : 0;
        } else if (e.inputType === 'insertReplacementText') {
            inputLength = e.data ? e.data.length : 1;
        } else {
            inputLength = 1;
        }

        // Only prevent if adding would exceed maxlength
        if (currentLength + inputLength > displayNameMaxLength) {
            e.preventDefault();
            return false;
        }
    });

    displayName.addEventListener('keypress', function (e) {
        // Allow backspace, delete, arrow keys, etc.
        if (e.key === 'Backspace' || e.key === 'Delete' || e.key.startsWith('Arrow') || e.key === 'Tab') {
            return;
        }

        if (displayName.textContent.length >= displayNameMaxLength) {
            e.preventDefault();
            return false;
        }
        // Validate character pattern (no spaces for display name)
        var char = String.fromCharCode(e.which || e.keyCode);
        if (!displayNamePattern.test(char)) {
            e.preventDefault();
            return false;
        }
    });

    // Check length after input (for paste, drag-drop, etc.) - only truncate length, don't sanitize pattern
    displayName.addEventListener('input', function (e) {
        if (displayName.textContent.length > displayNameMaxLength) {
            displayName.textContent = displayName.textContent.substring(0, displayNameMaxLength);
        }
    });

    // Prevent input if it would exceed maxlength (but allow deletion and other non-insert operations)
    userBio.addEventListener('beforeinput', function (e) {
        // Allow deletion, formatting, and other non-insert operations
        if (e.inputType === 'deleteContentBackward' ||
            e.inputType === 'deleteContentForward' ||
            e.inputType === 'deleteByDrag' ||
            e.inputType === 'deleteByCut' ||
            e.inputType.startsWith('format')) {
            return;
        }

        var currentLength = userBio.textContent.length;
        var inputLength = 0;

        if (e.inputType === 'insertText' || e.inputType === 'insertCompositionText') {
            inputLength = e.data ? e.data.length : 1;
        } else if (e.inputType === 'insertFromPaste' || e.inputType === 'insertFromDrop') {
            // For paste/drop, check the clipboard data length
            var pasteData = '';
            if (e.dataTransfer) {
                pasteData = e.dataTransfer.getData('text/plain');
            } else if (e.clipboardData) {
                pasteData = e.clipboardData.getData('text/plain');
            }
            inputLength = pasteData ? pasteData.length : 0;
        } else if (e.inputType === 'insertReplacementText') {
            inputLength = e.data ? e.data.length : 1;
        } else {
            inputLength = 1;
        }

        // Only prevent if adding would exceed maxlength
        if (currentLength + inputLength > userBioMaxLength) {
            e.preventDefault();
            return false;
        }
    });

    userBio.addEventListener('keypress', function (e) {
        // Allow backspace, delete, arrow keys, etc.
        if (e.key === 'Backspace' || e.key === 'Delete' || e.key.startsWith('Arrow') || e.key === 'Tab') {
            return;
        }

        if (userBio.textContent.length >= userBioMaxLength) {
            e.preventDefault();
            return false;
        }
        // Validate character pattern (allow space for bio)
        var char = String.fromCharCode(e.which || e.keyCode);
        if (!bioPattern.test(char)) {
            e.preventDefault();
            return false;
        }
    });

    // Check length after input (for paste, drag-drop, etc.) - only truncate length, don't sanitize pattern
    userBio.addEventListener('input', function (e) {
        if (userBio.textContent.length > userBioMaxLength) {
            userBio.textContent = userBio.textContent.substring(0, userBioMaxLength);
        }
    });

    displayName.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
        }
    });

    userBio.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
        }
    });

    editBtn.addEventListener('click', function (e) {
        e.preventDefault();
        if (editing) {
            saveProfileChanges();
        }
        toggleEditMode();
    });

    function handleProfileImageUpload(e) {
        e.stopPropagation();
        if (editing) {
            profileImageInput.click();
        }
    }

    function handleCoverImageUpload(e) {
        e.stopPropagation();
        if (editing) {
            coverImageInput.click();
        }
    }

    imageOverlay.addEventListener('click', handleProfileImageUpload);
    coverOverlay.addEventListener('click', handleCoverImageUpload);

    profileImageInput.addEventListener('change', function () {
        if (this.files && this.files[0]) {
            var reader = new FileReader();
            reader.onload = function (e) {
                document.getElementById('profileImage').src = e.target.result;
                document.getElementById('navbarProfileImage').src = e.target.result;
            };
            reader.readAsDataURL(this.files[0]);
        }
    });

    coverImageInput.addEventListener('change', function () {
        if (this.files && this.files[0]) {
            var reader = new FileReader();
            reader.onload = function (e) {
                coverImageContainer.style.backgroundImage = 'url(' + e.target.result + ')';
            };
            reader.readAsDataURL(this.files[0]);
        }
    });

});

var addedDisplay = false;

function updateUsernameContainer() {
    const usernameContainer = document.querySelector('.username-container');
    var addDisplayContainer = document.getElementById('addDisplayContainer');

    if (usernameContainer) {
        addedDisplay = true;
        usernameContainer.innerHTML = `
            <div><h4 id="displayName" class="editable" contenteditable="true">Display Name</h4></div>
            <div><h2><span>@</span><span id="userName" contenteditable="false"></span></h2></div>
        `;
        addDisplayContainer.innerHTML = ``;
        document.getElementById('userName').innerText = getUsername();

        var displayName = document.getElementById('displayName');

        displayName.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
            }
        });

    } else {
        console.log("no container");
    }
}

function saveProfileChanges() {
    var displayName = '';
    var userBio = document.getElementById('userBio').innerText;
    var username = getUsername();
    var displayNameE = document.getElementById('displayName');
    const formData = new FormData();

    formData.append('username', username);
    formData.append('bio', userBio);
    formData.append('profileImage', document.getElementById('profileImageInput').files[0]);
    formData.append('coverImage', document.getElementById('coverImageInput').files[0]);

    if (getDisplay()) {
        addedDisplay = true;
    }
    if (addedDisplay) {
        displayName = document.getElementById('displayName').innerText;
    }
    /*
        if(addedDisplay){
            displayName = document.getElementById('displayName').innerText;
        } else {
            console.log("save profile changes 1: " + getDisplay());
            if (getDisplay()) {
                displayName = document.getElementById('displayName').innerText;
            }
        }
    */
    const usernameContainer = document.querySelector('.username-container');
    const mainProfile = document.querySelector('.main-profile'); // Select the .main-profile element

    if (displayName == '') {
        usernameContainer.innerHTML = `
            <div class="no-display"><h4>@</h4>
            <h4 id="userName" contenteditable="false">${username}</h4>
            </div>
        `;

        if (mainProfile) {
            mainProfile.style.marginTop = '-90px';
        }
        addedDisplay = false;
    }
    if (displayName != '' && displayNameE.classList.contains('editable')) {
        displayNameE.classList.remove('editable');
    }

    formData.append('displayName', displayName);

    fetch('/update-profile', {
        method: 'POST',
        body: formData,
    })
        .then(response => response.json())
        .then(data => console.log(data))
        .catch(error => console.error('Error:', error));
}

// Account Tools
document.addEventListener('DOMContentLoaded', function () {
    let createBtn = document.getElementById('managerCreate');
    let popup = document.getElementById('managerCreatePopup');
    let closeBtn = popup.querySelector('.close');

    if (createBtn) {
        createBtn.addEventListener('click', function () {
            togglePopup(popup);
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', function (e) {
            e.preventDefault();
            popup.style.display = 'none';
        });
    }

    let changePasswordBtn = document.getElementById('changePassword');
    let changePassPopup = document.getElementById('changePassPopup');
    let changePassClose = changePassPopup.querySelector('.close');


    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', function () {
            togglePopup(changePassPopup);
        });
    }

    if (changePassClose) {
        changePassClose.addEventListener('click', function (e) {
            e.preventDefault();
            changePassPopup.style.display = 'none';
        });
    }

    let deleteAccountBtn = document.getElementById('deleteAccount');
    let deleteAccountPopup = document.getElementById('deleteAccountPopup');
    let deleteAccountClose = deleteAccountPopup.querySelector('.close');

    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener('click', function () {
            togglePopup(deleteAccountPopup);
        });
    }

    if (deleteAccountClose) {
        deleteAccountClose.addEventListener('click', function (e) {
            e.preventDefault();
            deleteAccountPopup.style.display = 'none';
        });
    }


    let modifyAccountPopup = document.getElementById('modifyAccountPopup');
    let modifyAccountClose = modifyAccountPopup.querySelector('.close');

    if (modifyAccountClose) {
        modifyAccountClose.addEventListener('click', function (e) {
            e.preventDefault();
            modifyAccountPopup.style.display = 'none';
        });
    }
});




// Delete Account Action
function deleteAccount(username, email) {

    if (delConfirmation()) {
        // Delete the account
        alert('Account deleted successfully');
    }
}

function delConfirmation() {
    return confirm('Are you sure you want to delete your account?');
}

// ---------------------------------------------------------------------------
// FORGOT PASSWORD & SECURITY QUESTIONS
// ---------------------------------------------------------------------------

// Load security questions for account creation
async function loadSecurityQuestions() {
    try {
        const response = await $.ajax({
            url: '/security-questions',
            type: 'GET'
        });

        if (response.questions) {
            const question1Select = document.getElementById('securityQuestion1');
            const question2Select = document.getElementById('securityQuestion2');
            
            if (question1Select && question2Select) {
                // Clear existing options except the first one
                question1Select.innerHTML = '<option value="">Select a security question</option>';
                question2Select.innerHTML = '<option value="">Select a security question</option>';
                
                // Add questions to both selects
                response.questions.forEach(function(question) {
                    const option1 = document.createElement('option');
                    option1.value = question;
                    option1.textContent = question;
                    question1Select.appendChild(option1);
                    
                    const option2 = document.createElement('option');
                    option2.value = question;
                    option2.textContent = question;
                    question2Select.appendChild(option2);
                });
            }
        }
    } catch (error) {
        console.error('Error loading security questions:', error);
    }
}

// Handle forgot password step 1 - get security questions
async function handleForgotPasswordStep1() {
    const form = document.getElementById('forgotPasswordForm');
    const username = form.querySelector('input[name="username"]').value.trim();
    const errorDiv = document.getElementById('forgotPasswordErrorMessage');
    
    if (!username) {
        if (errorDiv) {
            errorDiv.textContent = 'Please enter your username or email';
            errorDiv.style.display = 'block';
        }
        return;
    }

    try {
        const response = await $.ajax({
            url: '/forgot-password',
            type: 'POST',
            data: { username: username }
        });

        if (response.valid) {
            // Hide step 1, show step 2
            document.getElementById('forgotPasswordStep1').style.display = 'none';
            document.getElementById('forgotPasswordStep2').style.display = 'block';
            
            // Set username in hidden field
            document.getElementById('resetPasswordUsername').value = response.username;
            
            // Display security questions
            document.getElementById('securityQuestion1Label').textContent = response.securityQuestion1;
            document.getElementById('securityQuestion2Label').textContent = response.securityQuestion2;
            
            // Clear error message
            if (errorDiv) {
                errorDiv.style.display = 'none';
            }
        } else {
            if (errorDiv) {
                errorDiv.textContent = response.reason || 'An error occurred';
                errorDiv.style.display = 'block';
            }
        }
    } catch (error) {
        console.error('Error in forgot password:', error);
        if (errorDiv) {
            errorDiv.textContent = 'An error occurred. Please try again.';
            errorDiv.style.display = 'block';
        }
    }
}

// Handle password reset
async function handleResetPassword() {
    const form = document.getElementById('resetPasswordForm');
    const formData = {
        username: form.querySelector('#resetPasswordUsername').value,
        securityAnswer1: form.querySelector('input[name="securityAnswer1"]').value.trim(),
        securityAnswer2: form.querySelector('input[name="securityAnswer2"]').value.trim(),
        newPassword: form.querySelector('input[name="newPassword"]').value,
        confirmNewPassword: form.querySelector('input[name="confirmNewPassword"]').value
    };
    
    const errorDiv = document.getElementById('forgotPasswordErrorMessage');
    
    // Basic validation
    if (!formData.securityAnswer1 || !formData.securityAnswer2 || !formData.newPassword || !formData.confirmNewPassword) {
        if (errorDiv) {
            errorDiv.textContent = 'All fields are required';
            errorDiv.style.display = 'block';
        }
        return;
    }

    if (formData.newPassword !== formData.confirmNewPassword) {
        if (errorDiv) {
            errorDiv.textContent = 'Passwords do not match';
            errorDiv.style.display = 'block';
        }
        return;
    }

    try {
        const response = await $.ajax({
            url: '/reset-password',
            type: 'POST',
            data: formData
        });

        if (response.valid) {
            window.alert(response.reason || 'Password reset successfully! You can now log in with your new password.');
            // Close popup and show login
            togglePopup(document.getElementById('forgotPasswordPopup'));
            togglePopup(document.getElementById('loginPopup'));
            // Clear form
            form.reset();
        } else {
            if (errorDiv) {
                errorDiv.textContent = response.reason || 'An error occurred';
                errorDiv.style.display = 'block';
            }
        }
    } catch (error) {
        console.error('Error resetting password:', error);
        if (errorDiv) {
            errorDiv.textContent = 'An error occurred. Please try again.';
            errorDiv.style.display = 'block';
        }
    }
}