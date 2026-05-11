class bazarToggleDescription {

    constructor(contentId = 'desc', buttonId = 'btn-show-content', wrapperSelector = '.guide-collapsible') {
        this.contentId = contentId;
        this.buttonId = buttonId;
        this.wrapperSelector = wrapperSelector;

        this.LABEL_MORE = 'Exibir mais';
        this.LABEL_LESS = 'Exibir menos';

        this.content = null;
        this.button = null;
        this.wrapper = null;
        this._resizeTimer = null;

        try {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.init());
            } else {
                this.init();
            }
        } catch (e) {
            console.error('bazarToggleDescription: Error in constructor:', e);
        }
    }

    init() {
        try {
            this.content = document.getElementById(this.contentId);
            this.button = document.getElementById(this.buttonId);
            this.wrapper = this.content ? this.content.closest(this.wrapperSelector) : null;

            if (!this.content || !this.button || !this.wrapper) {
                return;
            }

            this.attachEventListeners();
            this.checkOverflow();
        } catch (e) {
            console.error('bazarToggleDescription: Error in init:', e);
        }
    }

    attachEventListeners() {
        this.button.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggle();
        });

        window.addEventListener('resize', () => {
            clearTimeout(this._resizeTimer);
            this._resizeTimer = setTimeout(() => this.checkOverflow(), 200);
        });
    }

    /**
     * Verifica se o conteúdo realmente excede a altura truncada.
     * Se não excede, esconde o botão e remove a classe de truncamento.
     */
    checkOverflow() {
        try {
            const truncatedHeight = this.content.clientHeight;
            this.content.classList.remove('truncated-text');
            const fullHeight = this.content.scrollHeight;

            const wasExpanded = this.wrapper.classList.contains('is-expanded');
            if (!wasExpanded) {
                this.content.classList.add('truncated-text');
            }

            if (fullHeight > truncatedHeight + 8) {
                this.button.hidden = false;
            } else {
                this.button.hidden = true;
                this.content.classList.remove('truncated-text');
            }
        } catch (e) {
            console.error('bazarToggleDescription: Error in checkOverflow:', e);
        }
    }

    toggle() {
        const expanded = this.wrapper.classList.toggle('is-expanded');
        this.content.classList.toggle('truncated-text', !expanded);
        this.button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        this.button.textContent = expanded ? this.LABEL_LESS : this.LABEL_MORE;

        if (!expanded) {
            this.wrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
}
