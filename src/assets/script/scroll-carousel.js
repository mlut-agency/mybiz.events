import Swiper from 'https://cdn.jsdelivr.net/npm/swiper@12/swiper-bundle.min.mjs';

const swiperCss = 'https://cdn.jsdelivr.net/npm/swiper@12/swiper-bundle.min.css';

if (!document.querySelector('link[href*="swiper-bundle.min.css"]')) {
	const link = document.createElement('link');
	link.rel = 'stylesheet';
	link.href = swiperCss;
	document.head.appendChild(link);
}

class ScrollCarousel extends HTMLElement {
	constructor() {
		super();
		this._restoreTimer = null;
	}

	connectedCallback() {
		const swiper = this.querySelector('.swiper');

		if (!swiper) {
			return;
		}

		this.prevBtn = this.querySelector('.prev');
		this.nextBtn = this.querySelector('.next');
		this._autoSpeed = 1500; // 1.5 сек на переход слайда — «неспешно»
		this._buttonSpeed = 500;
		this._touchSpeed = 300;

		const restore = () => {
			this.swiper.params.speed = this._autoSpeed;
		};

		this.swiper = new Swiper(swiper, {
			loop: true,
			speed: this._autoSpeed,
			autoplay: {
				delay: 3000, // 3 сек паузы между слайдами
				disableOnInteraction: false, // не останавливаться после свайпа
			},

			slidesPerView: 'auto', // карточки сохраняют свою ширину
			spaceBetween: 16, // наш Gap4u между карточками

			// — Чувствительность свайпа —
			threshold: 10,
			longSwipesRatio: 0.25,
			longSwipesMs: 200,
			touchRatio: 1.1,
			resistanceRatio: 0.7,
			followFinger: true,
			shortSwipes: true,
			longSwipes: true,

			observer: true,
			observeParents: true,
			resizeObserver: true,
			updateOnWindowResize: true,

			allowTouchMove: true,
			grabCursor: false,
			on: {
				init: () => {
					this.querySelector('.swiper-wrapper')?.classList.remove('scroll-track');
					this.querySelectorAll('.swiper-slide').forEach((s) => s.classList.remove('scroll-slide'));
					this.classList.remove('no-js');
				},
				touchStart: () => {
					clearTimeout(this._restoreTimer);
					this.swiper.autoplay.stop();
					this.swiper.params.speed = this._touchSpeed;
				},

				touchEnd: () => {
					this.swiper.once('transitionEnd', restore);
					this._restoreTimer = setTimeout(restore, 1000);
					this.swiper.autoplay.start();
				},

				touchCancel: () => {
					this._restoreTimer = setTimeout(restore, 1000);
					this.swiper.autoplay.start();
				},
			},
		});

		this._onPrev = () => this.swiper.slidePrev(this._buttonSpeed);
		this._onNext = () => this.swiper.slideNext(this._buttonSpeed);
		this.prevBtn?.addEventListener('click', this._onPrev);
		this.nextBtn?.addEventListener('click', this._onNext);

		// Пауза при наведении на слайды или стрелки
		const pause = () => this.swiper.autoplay.stop();
		const resume = () => this.swiper.autoplay.start();

		this.addEventListener('mouseenter', pause);
		this.addEventListener('mouseleave', resume);

		// Пауза вне вьюпорта
		this._observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				resume();
			} else {
				pause();
			}
		}, { threshold: 0.1 });
		this._observer.observe(this);
	}

	disconnectedCallback() {
		clearTimeout(this._restoreTimer);
		this._observer?.disconnect();
		this.swiper?.destroy(true, true);
		this.prevBtn?.removeEventListener('click', this._onPrev);
		this.nextBtn?.removeEventListener('click', this._onNext);
	}
}

customElements.define('scroll-carousel', ScrollCarousel);