// Integration of HAW with FastSimon - Shadow Root OPEN

/**
 * Handles integration between HAW wishlist and FastSimon search results
 * Manages shadow DOM synchronization and wishlist button functionality
 */

class HawFastSimonIntegration {
    constructor() {

        this.fastSimonRoot = null;
        this.noShadowBtns = null;
        this.mutationObserver = null;
        this.intervalId = null;
        this.isDestroyed = false;
        this.btnContainer = document.querySelector('.haw-hidden');

        if (!this.#initialize()) {
            throw new Error('Failed to initialize HAW FastSimon Integration');
        }
    }

    /**
     * Initialize the integration components
     * @returns {boolean} Success status
     */

    async #initialize() {
        try {
            this.fastSimonRoot = document.querySelector('#fast-simon-serp-app');
            this.noShadowBtns = document.querySelector('.haw-hidden');

            if (!this.fastSimonRoot?.shadowRoot || !this.noShadowBtns) {
                console.warn('Required elements not found for HAW FastSimon Integration');
                return false;
            }

            this.#pushCssToShadowDom();
            await this.#injectWishlistButtons();
            this.#setupEventListeners();
            this.#setupMutationObserver();
            this.#startPeriodicCheck();

            return true;
        } catch (error) {
            console.error('Error initializing HAW FastSimon Integration:', error);
            return false;
        }
    }

    /** 
     * Load wishlist buttons from collection.wishlist.liquid
     */

    async #injectWishlistButtons(){
        const queryCollection = window.location.pathname.split('/').at(-1);
        const hulkParam = '?view=wishlist';

        const url = `/collections/${queryCollection}${hulkParam}`;

        async function getPageCount(){
            const response = await fetch(url);
            const html = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html,'text/html');
            return JSON.parse(doc.querySelector('script').textContent).page_count;
        }

        const pageCount = await getPageCount();
        const fetch_calls = [];

        for (let i = 1; i <= pageCount; i++){
            fetch(url + `&page=${i}`)
                .then((res) => {return res.text()})
                .then((html => {
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(html,"text/html");
                    const hulkBtns = doc.querySelectorAll('[data-gridhulklist]');
                    hulkBtns.forEach((btn)=>{
                        this.btnContainer.appendChild(btn);
                    });
                }))
        }
    }

    /**
     * Set up event listeners for shadow DOM interactions
     */

    #setupEventListeners() {
        this.fastSimonRoot.shadowRoot.addEventListener('click', (e) => {
            const wishlistBtn = e.target.closest('.grid-wishlist-btn');
            if (wishlistBtn) {
                e.stopImmediatePropagation();
                e.preventDefault();
                this.#passClickToClone(wishlistBtn);
            }
        }, true);
    }

    /**
     * Set up mutation observer for DOM changes
     */

    #setupMutationObserver() {
        this.mutationObserver = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                // console.log('Change ', mutation);
                const wishlistBtn = mutation.target.closest('.grid-wishlist-btn');
                if (wishlistBtn) {
                    this.#updateShadowDom(wishlistBtn);
                }
            });
        });

        this.mutationObserver.observe(this.noShadowBtns, {
            childList: true,
            characterData: true,
            attributes: true,
            subtree: true
        });
    }

    /**
     * Start periodic check for new product cards
     */
    #startPeriodicCheck() {

        this.intervalId = setInterval(() => {
            if (!this.isDestroyed) {
                this.checkShadowDom();
            }
        }, 500);
    }

    // Utility methods

    /**
     * Get unprocessed product cards from shadow DOM
     * @returns {NodeList} Product cards that haven't been connected yet
     */

    #getProductCards() {
        try {
            return this.fastSimonRoot?.shadowRoot?.querySelectorAll('.fs-product-card:not(:has([data-gridhulklist]))') || [];
        } catch (error) {
            console.error('Error getting product cards:', error);
            return [];
        }
    }

    /**
     * Fetch variant ID with retry logic and error handling
     * @param {string} handle - Product handle URL
     * @param {number} maxRetries - Maximum number of retry attempts
     * @returns {Promise<number|null>} First available variant ID
     */
    async #getProductId (card) {
        return card.getAttribute('data-product-id');
    }

    /**
     * Inject wishlist CSS into shadow DOM
     */
    #pushCssToShadowDom() {
        try {
            const wishlistCss = document.querySelector('link[href$="hulkapps-wishlist-styles.css"]');
            if (wishlistCss && this.fastSimonRoot?.shadowRoot) {
                this.fastSimonRoot.shadowRoot.prepend(wishlistCss.cloneNode(true));
                const style = document.createElement('style');
                style.innerHTML = '.wishlist-btn[data-custom-wishlist-icon]{z-index:9!important; top:unset!important;}';
                this.fastSimonRoot.shadowRoot.prepend(style);
            }
        } catch (error) {
            console.error('Error pushing CSS to shadow DOM:', error);
        }
    }

    /**
     * Pass click event to corresponding button outside shadow DOM
     * @param {Element} target - Target button in shadow DOM
     */
    #passClickToClone(target) {
        try {
            const variantId = target.dataset?.varid;
            if (!variantId) {
                console.warn('No variant ID found on target button');
                return;
            }

            const externalBtn = document.querySelector(`.grid-wishlist-btn[data-varid="${variantId}"]`);
            externalBtn?.click();
        } catch (error) {
            console.error('Error passing click to clone:', error);
        }
    }

    /**
     * Clean up resources and event listeners
     */
    destroy() {
        this.isDestroyed = true;

        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }

        if (this.mutationObserver) {
            this.mutationObserver.disconnect();
            this.mutationObserver = null;
        }
    }

    // Util end

    // Main logic methods

    /**
     * Process product cards in batches for better performance
     * @param {NodeList} cards - Product cards to process
     */
    async crawlProductCards(cards) {
        if (!cards || cards.length === 0) return;

        cards.forEach((card)=>{
            this.#processCard((card));
        })
        
    }

    /**
     * Process individual product card
     * @param {Element} card - Product card element
     */
    async #processCard(card) {
        try {
            const hasBtn = card.querySelector('[data-gridhulklist]');
            if (hasBtn) return;

            const productId = await this.#getProductId(card);
            if (!productId) {
                console.warn(`No variant ID found for handle: ${handle}`);
                return;
            }

            card.setAttribute('data-first-available-variant', productId);

            const noShadowBtn = document.querySelector(`[data-gridhulklist][data-proid="${productId}"]`);
            if (noShadowBtn) {
                card.appendChild(noShadowBtn.cloneNode(true));
            }
        } catch (error) {
            console.error('Error processing card:', error);
        }
    }

    /**
     * Check for new unprocessed cards in shadow DOM
     */
    async checkShadowDom() {
        if (this.isDestroyed) return;

        try {
            const unprocessedCards = this.#getProductCards();
            if (unprocessedCards.length > 0) {
                // console.log('There are unprocessed cards: ', unprocessedCards);
                await this.crawlProductCards(unprocessedCards);
                window.HulkappWishlist.init();
            }
        } catch (error) {
            console.error('Error checking shadow DOM:', error);
        }
    }

    /**
     * Update shadow DOM element when external element changes
     * @param {Element} element - Changed element
     */
    #updateShadowDom(element) {
        try {
            const parentEl = element?.closest('[data-gridhulklist]');
            if (!parentEl) return;

            const variantId = parentEl.dataset?.varid;
            if (!variantId) return;

            const insideButton = this.fastSimonRoot?.shadowRoot?.querySelector(`[data-gridhulklist][data-varid="${variantId}"]`);
            if (insideButton) {
                insideButton.replaceWith(parentEl.cloneNode(true));
            }
        } catch (error) {
            console.error('Error updating shadow DOM:', error);
        }
    }
}

// Global instance management
let hawIntegrationInstance = null;

/**
 * Initialize HAW FastSimon integration when ready
 */
function initializeHawIntegration() {
    try {
        // Clean up existing instance if any
        if (hawIntegrationInstance) {
            hawIntegrationInstance.destroy();
            hawIntegrationInstance = null;
        }

        hawIntegrationInstance = new HawFastSimonIntegration();
        console.log('HAW FastSimon Integration initialized successfully');
    } catch (error) {
        console.error('Failed to initialize HAW FastSimon Integration:', error);
    }
}

/**
 * Check if FastSimon is ready and has product cards
 * @returns {boolean} Whether FastSimon is ready
 */
function isFastSimonReady() {
    const fastSimonElement = document.querySelector('#fast-simon-serp-app');
    const productCardsCount = fastSimonElement?.shadowRoot?.querySelectorAll('.fs-product-card').length || 0;
    return productCardsCount > 0;
}

document.addEventListener('readystatechange', ()=>{
    if (document.readyState === 'interactive'){
        let attemptCount = 0;
        const maxAttempts = 50; // Maximum 5 seconds (50 * 100ms)
        
        const initializationTimer = setInterval(() => {
            attemptCount++;
        
            if (isFastSimonReady()) {
                initializeHawIntegration();
                clearInterval(initializationTimer);
            } else if (attemptCount >= maxAttempts) {
                console.warn('FastSimon initialization timeout - no product cards found after 5 seconds');
                clearInterval(initializationTimer);
            }
        }, 100);
    }
})

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (hawIntegrationInstance) {
        hawIntegrationInstance.destroy();
        hawIntegrationInstance = null;
    }
});