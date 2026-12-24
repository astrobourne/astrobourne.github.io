/* Selected papers carousel: arrows, counter and keyboard. Swiping is native scrolling. */
document.querySelectorAll('.carousel').forEach(function (carousel) {
	var track = carousel.querySelector('.carousel-track');
	var slides = track.children;
	var prev = carousel.querySelector('.carousel-prev');
	var next = carousel.querySelector('.carousel-next');
	var count = carousel.querySelector('.carousel-count');
	var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
	var index = 0;
	var moving = null;

	function show() {
		count.textContent = (index + 1) + ' of ' + slides.length;
		prev.disabled = index === 0;
		next.disabled = index === slides.length - 1;
	}

	function jump() {
		track.scrollTo({ left: index * track.clientWidth, behavior: 'instant' });
	}

	function go(i) {
		index = Math.max(0, Math.min(slides.length - 1, i));
		show();
		clearTimeout(moving);
		if (calm.matches) { moving = null; jump(); return; }
		track.scrollTo({ left: index * track.clientWidth, behavior: 'smooth' });
		/* If the smooth scroll gets interrupted, finish the move. */
		moving = setTimeout(function () { moving = null; jump(); }, 700);
	}

	prev.addEventListener('click', function () { go(index - 1); });
	next.addEventListener('click', function () { go(index + 1); });

	track.addEventListener('keydown', function (e) {
		if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
		if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
	});

	/* Keep up with swiping. */
	track.addEventListener('scroll', function () {
		if (moving) return;
		var i = Math.round(track.scrollLeft / track.clientWidth);
		if (i !== index) { index = i; show(); }
	}, { passive: true });

	/* A swipe takes over from the arrows. */
	track.addEventListener('touchstart', function () { clearTimeout(moving); moving = null; }, { passive: true });

	window.addEventListener('resize', jump);
	show();
});
