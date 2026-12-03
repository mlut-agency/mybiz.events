class NavLinks extends HTMLElement {
	constructor() {
		super();
		this._burger = null;
	}

	connectedCallback() {
		this._burger = this.querySelector('#menu-toggle');
		this._header = this.closest('.header');
		this.bgCss = this.getAttribute('bg-css');

		this._handleResize();
		window.addEventListener('resize', this._handleResize);

		this.addEventListener('click', (e) => {
			const link = e.target.closest('a');

			if (link !== null) {
				this._burger.checked = false;
				document.body.classList.remove('Ov-h');
				this._syncHeaderBg();
			}
		});

		this._burger.addEventListener('change', () => {
			document.body.classList.toggle('Ov-h', this._burger.checked);
			this._syncHeaderBg();
		});
	}

	disconnectedCallback() {
		window.removeEventListener('resize', this._handleResize);
	}

	_handleResize = () => {
		if (window.innerWidth > 768 && this._burger && this._burger.checked) {
			this._burger.checked = false;
			document.body.classList.remove('Ov-h');
			this._syncHeaderBg();
		}
	};

	_syncHeaderBg = () => {
		this._header?.classList.toggle(this.bgCss, this._burger.checked);
	};
}

customElements.define('nav-links', NavLinks);