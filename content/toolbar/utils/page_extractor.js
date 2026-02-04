// content/toolbar/utils/page_extractor.js

(function() {
    /**
     * Page Text Extractor
     * Extracts main text content from the current webpage
     */
    class PageTextExtractor {
        /**
         * Extract main text content from the page
         * Filters out scripts, styles, and other non-readable content
         */
        static extractPageText() {
            const clone = document.documentElement.cloneNode(true);

            // Remove script and style elements
            const scripts = clone.querySelectorAll('script, style, noscript, meta, link');
            scripts.forEach(el => el.remove());

            // Get visible text content
            let text = clone.innerText || clone.textContent;

            // Clean up the text
            text = this._cleanText(text);

            return text;
        }

        /**
         * Extract text from the main content area
         * Tries to identify and extract only the main article/content
         */
        static extractMainContent() {
            // Try to find main content containers
            const mainContentSelectors = [
                'main',
                'article',
                '[role="main"]',
                '.main-content',
                '.content',
                '.post-content',
                '.article-content',
                '#content'
            ];

            let contentElement = null;
            for (const selector of mainContentSelectors) {
                contentElement = document.querySelector(selector);
                if (contentElement && this._isValidContent(contentElement)) {
                    break;
                }
            }

            // Fallback to body if no main content found
            if (!contentElement) {
                contentElement = document.body;
            }

            const clone = contentElement.cloneNode(true);

            // Remove unwanted elements
            const unwantedSelectors = [
                'script', 'style', 'noscript', 'meta', 'link',
                'nav', '.navbar', '.sidebar', '.advertisement', 'ads',
                '.footer', 'footer', 'header', '.comments', '.comment-section'
            ];

            unwantedSelectors.forEach(selector => {
                const elements = clone.querySelectorAll(selector);
                elements.forEach(el => el.remove());
            });

            let text = clone.innerText || clone.textContent;
            text = this._cleanText(text);

            return text;
        }

        /**
         * Extract selected text or page content
         * Returns selected text if available, otherwise extracts page content
         */
        static extractText(preferSelected = true) {
            if (preferSelected) {
                const selectedText = window.getSelection().toString().trim();
                if (selectedText) {
                    return selectedText;
                }
            }

            // Try main content first, then full page
            let text = this.extractMainContent();

            // If main content is too short, use full page
            if (text.length < 100) {
                text = this.extractPageText();
            }

            return text;
        }

        /**
         * Clean and normalize text
         */
        static _cleanText(text) {
            // Remove extra whitespace
            text = text.replace(/\s+/g, ' ');

            // Remove leading/trailing whitespace
            text = text.trim();

            // Remove common noise patterns
            text = text.replace(/(\r\n|\r|\n){3,}/g, '\n\n'); // Max 2 consecutive newlines

            return text;
        }

        /**
         * Check if content element has meaningful text
         */
        static _isValidContent(element) {
            const text = (element.innerText || element.textContent || '').trim();
            return text.length > 50; // At least 50 characters
        }

        /**
         * Get page title
         */
        static getPageTitle() {
            return document.title || 'Untitled Page';
        }

        /**
         * Get page URL
         */
        static getPageUrl() {
            return window.location.href;
        }
    }

    // Export to window
    window.GeminiPageTextExtractor = PageTextExtractor;
})();
