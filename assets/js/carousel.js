/* Selected papers carousel: loops endlessly, with arrows, a counter and keyboard control.
   Swiping is native scrolling. A copy of the last slide sits before the first, and a copy of
   the first sits after the last. On reaching a copy, it switches to the real slide unseen. */
document.querySelectorAll('.carousel').forEach(function (carousel) {
	var track = carousel.querySelector('.carousel-track');
	var slides = Array.from(track.children);
	var total = slides.length;
	var count = carousel.querySelector('.carousel-count');
	var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
	var slot = 1; /* 1 to total are real slides, 0 and total + 1 are the copies */
	var moving = null;
	var resting = null;
	var touching = false;

	function copy(slide) {
		var c = slide.cloneNode(true);
		c.setAttribute('aria-hidden', 'true');
		c.inert = true;
		c.querySelectorAll('img').forEach(function (img) { img.loading = 'eager'; });
		return c;
	}

	track.insertBefore(copy(slides[total - 1]), slides[0]);
	track.appendChild(copy(slides[0]));

	function show() {
		var label = ((slot - 1 + total) % total + 1) + ' of ' + total;
		if (count.textContent !== label) count.textContent = label;
	}

	function jump() {
		track.scrollTo({ left: slot * track.clientWidth, behavior: 'instant' });
	}

	/* Swap a copy for the real slide. */
	function unwrap() {
		if (slot === 0) slot = total;
		else if (slot === total + 1) slot = 1;
		else return;
		jump();
	}

	function stop() {
		cancelAnimationFrame(moving);
		moving = null;
		track.style.scrollSnapType = '';
	}

	function arrive() {
		stop();
		jump();
		unwrap();
	}

	function go(step) {
		clearTimeout(resting);
		if (moving) arrive();
		unwrap();
		slot += step;
		show();
		if (calm.matches) { arrive(); return; }

		var from = track.scrollLeft;
		var start = null;
		track.style.scrollSnapType = 'none';
		moving = requestAnimationFrame(function frame(now) {
			if (start === null) start = now;
			var t = Math.min(1, (now - start) / 350);
			var eased = 1 - Math.pow(1 - t, 3);
			track.scrollLeft = from + (slot * track.clientWidth - from) * eased;
			if (t < 1) moving = requestAnimationFrame(frame);
			else arrive();
		});
	}

	function rest() {
		clearTimeout(resting);
		resting = setTimeout(function () {
			if (!touching && !moving) unwrap();
		}, 150);
	}

	carousel.querySelector('.carousel-prev').addEventListener('click', function () { go(-1); });
	carousel.querySelector('.carousel-next').addEventListener('click', function () { go(1); });

	track.addEventListener('keydown', function (e) {
		if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
		if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
	});

	/* Keep up with swiping. */
	track.addEventListener('scroll', function () {
		if (moving) return;
		slot = Math.round(track.scrollLeft / track.clientWidth);
		show();
		rest();
	}, { passive: true });

	track.addEventListener('touchstart', function () {
		touching = true;
		stop();
	}, { passive: true });

	['touchend', 'touchcancel'].forEach(function (name) {
		track.addEventListener(name, function () { touching = false; rest(); }, { passive: true });
	});

	/* Hold the current slide when the width changes. */
	new ResizeObserver(jump).observe(track);

	show();
	jump();
});
