// Pinc'Open on the Unitree G1: page behaviour.
// Started from the Academic Project Page Template (CC BY-SA 4.0).

var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Copy the BibTeX entry to the clipboard and confirm it on the button
function copyBibTeX() {
    var bibtexElement = document.getElementById('bibtex-code');
    var button = document.getElementById('copy-bibtex');
    if (!bibtexElement || !button) return;

    var copyText = button.querySelector('.copy-text');
    var status = document.getElementById('copy-status');
    var text = bibtexElement.textContent;

    function showCopied() {
        button.classList.add('copied');
        copyText.textContent = 'Copied!';
        if (status) status.textContent = 'BibTeX entry copied to the clipboard';

        clearTimeout(button.resetTimer);
        button.resetTimer = setTimeout(function() {
            button.classList.remove('copied');
            copyText.textContent = 'Copy';
            if (status) status.textContent = '';
        }, 2000);
    }

    // For browsers without the Clipboard API, and for pages not served over HTTPS
    function copyWithTextArea() {
        var textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.setAttribute('readonly', '');
        textArea.style.position = 'fixed';
        textArea.style.top = '-1000px';
        document.body.appendChild(textArea);
        textArea.select();
        var copied = false;
        try {
            copied = document.execCommand('copy');
        } catch (err) {
            copied = false;
        }
        document.body.removeChild(textArea);
        if (copied) showCopied();
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(showCopied).catch(copyWithTextArea);
    } else {
        copyWithTextArea();
    }
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: reducedMotion.matches ? 'auto' : 'smooth'
    });
}

document.addEventListener('DOMContentLoaded', function() {
    var copyButton = document.getElementById('copy-bibtex');
    if (copyButton) copyButton.addEventListener('click', copyBibTeX);

    // The scroll-to-top button appears after the first screen
    var scrollButton = document.getElementById('scroll-to-top');
    if (scrollButton) {
        scrollButton.addEventListener('click', scrollToTop);
        window.addEventListener('scroll', function() {
            scrollButton.classList.toggle('visible', window.scrollY > 300);
        });
    }

    // No autoplay: the slides hold drawings that take time to read.
    // infinite is off so the library does not clone slides (clones repeat the alt text).
    var carousels = bulmaCarousel.attach('.carousel', {
        slidesToScroll: 1,
        slidesToShow: 1,
        loop: true,
        infinite: false,
        autoplay: false,
        // The library reads this option but does not set it by default
        keyNavigation: true,
        // The library's default breakpoints show 2 slides from 481 to 640 px and 3 from 641 to 768 px
        breakpoints: [],
    });

    // A link inside a slide that is not showing can take keyboard focus. Show its slide,
    // and undo the sideways scroll the browser applies to bring the link into view.
    carousels.forEach(function(carousel) {
        var root = carousel.element;
        root.addEventListener('focusin', function(event) {
            var item = event.target.closest('.slider-item');
            if (!item) return;
            root.scrollLeft = 0;
            carousel.state.next = Number(item.dataset.sliderIndex);
            carousel.show();
        });
    });

    // The library builds its controls from plain div elements. Name them for screen readers.
    // The carousel itself takes keyboard focus and listens to the left and right arrow keys.
    document.querySelectorAll('.results-carousel .slider').forEach(function(slider) {
        slider.setAttribute('role', 'group');
        slider.setAttribute('aria-label', 'Pictures of the wrist adapter. Use the left and right arrow keys to change the picture.');
    });
    document.querySelectorAll('.slider-navigation-previous').forEach(function(control) {
        control.setAttribute('role', 'button');
        control.setAttribute('aria-label', 'Previous picture');
    });
    document.querySelectorAll('.slider-navigation-next').forEach(function(control) {
        control.setAttribute('role', 'button');
        control.setAttribute('aria-label', 'Next picture');
    });

    // The library redraws the dots when the window is resized and forgets which one is active.
    // This listener is added after the library's own, so it runs after the redraw.
    function markActiveDots() {
        carousels.forEach(function(carousel) {
            var root = carousel.wrapper || document;
            var current = Number(carousel.state.index) % carousel.state.length;
            root.querySelectorAll('.slider-page').forEach(function(page) {
                page.classList.toggle('is-active', Number(page.dataset.index) === current);
            });
        });
    }
    // The library sizes the slides in pixels when it starts, and measures again only when
    // slidesToShow changes. Measure again after every resize or rotation.
    function relayout() {
        carousels.forEach(function(carousel) {
            carousel._setDimensions();
            // Start from zero so the library's wrap-around test does not send a later slide back to the first
            carousel._transitioner._translate._position.x = 0;
            carousel._transitioner.apply(true);
        });
        markActiveDots();
    }
    window.addEventListener('resize', relayout);
    window.addEventListener('orientationchange', relayout);

    // The teaser video does not start by itself for visitors who asked for less motion
    if (reducedMotion.matches) {
        var teaser = document.querySelector('.teaser video');
        if (teaser) {
            teaser.removeAttribute('autoplay');
            teaser.pause();
        }
    }
});
