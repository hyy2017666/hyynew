/* ===== 滚动时高亮当前导航项 ===== */
(function () {
    var links = document.querySelectorAll('.nav-links a');
    var sections = document.querySelectorAll('main section');

    function setActive(id) {
        links.forEach(function (link) {
            link.classList.toggle('active', link.dataset.target === id);
        });
    }

    function onScroll() {
        var current = 'home';
        var offsetLine = window.innerHeight * 0.35;
        sections.forEach(function (section) {
            if (section.getBoundingClientRect().top <= offsetLine) {
                current = section.id;
            }
        });
        setActive(current);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
})();

/* ===== 区块入场动画 ===== */
(function () {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
        items.forEach(function (el) { el.classList.add('is-visible'); });
        return;
    }
    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    items.forEach(function (el) { observer.observe(el); });
})();
//（注：内容由AI生成）
