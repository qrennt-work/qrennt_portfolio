(() => {
    const arrowSVG = `
        <svg class="clean-arrow-svg" viewBox="0 0 24 24"
             fill="none" xmlns="http://www.w3.org/2000/svg"
             aria-hidden="true">
            <path d="M7 17L17 7M7 7H17V17"
                  stroke="currentColor"
                  stroke-width="2"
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

        .clean-arrow-svg {
            width: 1em;
            height: 1em;
            display: block;
        }

        /* Desktop: сохраняем оригинальный символ */
        @media (min-width: 769px) {
            .clean-arrow-svg {
                display: none;
            }
        }

        /* Mobile: убираем эмодзи и показываем SVG */
        @media (max-width: 768px) {
            .clean-arrow-original {
                display: none !important;
            }

            .clean-arrow-svg {
                display: block;
            }
        }
    `;

    document.head.appendChild(style);

    const arrowRegex = /↗(?:\uFE0F|\uFE0E)?/g;

    function replaceArrows(root) {
        const walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode(node) {
                    const parent = node.parentElement;

                    if (!parent) return NodeFilter.FILTER_REJECT;

                    if (
                        ["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA"].includes(
                            parent.tagName
                        )
                    ) {
                        return NodeFilter.FILTER_REJECT;
                    }

                    if (!arrowRegex.test(node.nodeValue)) {
                        arrowRegex.lastIndex = 0;
                        return NodeFilter.FILTER_REJECT;
                    }

                    arrowRegex.lastIndex = 0;
                    return NodeFilter.FILTER_ACCEPT;
                }
            }
        );

        const nodes = [];

        while (walker.nextNode()) {
            nodes.push(walker.currentNode);
        }

        nodes.forEach(node => {
            const text = node.nodeValue;
            const fragment = document.createDocumentFragment();

            let lastIndex = 0;
            let match;

            arrowRegex.lastIndex = 0;

            while ((match = arrowRegex.exec(text)) !== null) {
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

                const svgContainer = document.createElement("span");
                svgContainer.innerHTML = arrowSVG;

                wrapper.appendChild(svgContainer.firstElementChild);

                fragment.appendChild(wrapper);

                lastIndex = match.index + match[0].length;
            }

            fragment.appendChild(
                document.createTextNode(text.slice(lastIndex))
            );

            node.parentNode.replaceChild(fragment, node);
        });
    }

    function run() {
        replaceArrows(document.body);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", run);
    } else {
        run();
    }
})();
