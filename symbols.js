(() => {
    const ARROW_REGEX = /↗(?:\uFE0F|\uFE0E)?/g;

    const arrowSVG = `
        <svg class="clean-arrow-svg"
             viewBox="0 0 24 24"
             fill="none"
             xmlns="http://www.w3.org/2000/svg"
             aria-hidden="true">
            <path
                d="M7 17L17 7M7 7H17V17"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"/>
        </svg>
    `;

    const style = document.createElement("style");

    style.textContent = `
        .clean-arrow-symbol {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            vertical-align: middle;
            line-height: 1;
        }

        .clean-arrow-original {
            display: inline;
        }

        .clean-arrow-svg {
            width: 1em;
            height: 1em;
            display: none;
            flex-shrink: 0;
            vertical-align: middle;
        }

        @media (max-width: 768px) {
            .clean-arrow-original {
                display: none !important;
            }

            .clean-arrow-svg {
                display: inline-block !important;
            }
        }
    `;

    document.head.appendChild(style);

    function replaceTextNode(node) {
        if (!node || !node.nodeValue || !node.parentNode) return;

        const parent = node.parentElement;

        if (!parent) return;

        if (
            parent.closest(".clean-arrow-symbol") ||
            ["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA"].includes(
                parent.tagName
            )
        ) {
            return;
        }

        const text = node.nodeValue;

        if (!text.includes("↗")) return;

        const fragment = document.createDocumentFragment();
        let lastIndex = 0;
        let match;

        ARROW_REGEX.lastIndex = 0;

        while ((match = ARROW_REGEX.exec(text)) !== null) {
            fragment.appendChild(
                document.createTextNode(
                    text.slice(lastIndex, match.index)
                )
            );

            const wrapper = document.createElement("span");
            wrapper.className = "clean-arrow-symbol";

            const original = document.createElement("span");
            original.className = "clean-arrow-original";
            original.textContent = match[0];

            wrapper.appendChild(original);

            const template = document.createElement("template");
            template.innerHTML = arrowSVG.trim();

            wrapper.appendChild(
                template.content.firstElementChild
            );

            fragment.appendChild(wrapper);

            lastIndex = match.index + match[0].length;
        }

        fragment.appendChild(
            document.createTextNode(text.slice(lastIndex))
        );

        node.parentNode.replaceChild(fragment, node);
    }

    function processNode(root) {
        if (!root) return;

        if (root.nodeType === Node.TEXT_NODE) {
            replaceTextNode(root);
            return;
        }

        if (root.nodeType !== Node.ELEMENT_NODE) return;

        if (
            root.closest(".clean-arrow-symbol") ||
            ["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA"].includes(
                root.tagName
            )
        ) {
            return;
        }

        const walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_TEXT
        );

        const nodes = [];

        while (walker.nextNode()) {
            nodes.push(walker.currentNode);
        }

        nodes.forEach(replaceTextNode);
    }

    function start() {
        processNode(document.body);

        const observer = new MutationObserver(mutations => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    processNode(node);
                });

                if (mutation.type === "characterData") {
                    processNode(mutation.target);
                }
            });
        });

        observer.observe(document.body, {
            subtree: true,
            childList: true,
            characterData: true
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start, {
            once: true
        });
    } else {
        start();
    }
})();
