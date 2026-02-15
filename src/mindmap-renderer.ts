import { Transformer } from "markmap-lib";
import { Markmap, IMarkmapOptions } from "markmap-view";
import { Toolbar } from "markmap-toolbar";

export class MindmapRenderer {
	private transformer: Transformer;
	private markmap: Markmap | null = null;
	private svg: SVGSVGElement | null = null;
	private toolbar: Toolbar | null = null;

	constructor(
		private container: HTMLElement,
		private onNodeClick?: (content: string) => void,
		private showToolbar: boolean = true
	) {
		this.transformer = new Transformer();
	}

	async render(markdown: string): Promise<void> {
		// Clear previous content
		this.destroy();

		// Transform markdown to mindmap data
		const { root } = this.transformer.transform(markdown);

		// Create SVG element
		this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		this.svg.style.width = "100%";
		this.svg.style.height = "100%";
		this.container.appendChild(this.svg);

		// Markmap options
		const options: Partial<IMarkmapOptions> = {
			duration: 500,
			maxWidth: 300,
			nodeMinHeight: 16,
			paddingX: 8,
		};

		// Create markmap instance
		this.markmap = Markmap.create(this.svg, options, root);

		// Add toolbar if enabled
		if (this.showToolbar && this.markmap) {
			this.toolbar = Toolbar.create(this.markmap);
			this.toolbar.attach(this.markmap);
			// Style the toolbar
			const toolbarEl = this.toolbar.render();
			if (toolbarEl) {
				toolbarEl.style.position = "absolute";
				toolbarEl.style.bottom = "10px";
				toolbarEl.style.right = "10px";
				this.container.appendChild(toolbarEl);
			}
		}

		// Bind click events
		this.bindClickEvents();
	}

	private bindClickEvents(): void {
		if (!this.svg || !this.onNodeClick) return;

		// Listen for clicks on SVG nodes
		this.svg.addEventListener("click", (event) => {
			const target = event.target as SVGElement;

			// Find the closest node group
			let nodeGroup = target.closest("g[data-depth]") as SVGGElement;
			if (!nodeGroup) return;

			// Extract text content from the node
			const textElement = nodeGroup.querySelector("foreignObject") ||
			                   nodeGroup.querySelector("text");
			if (!textElement) return;

			const content = textElement.textContent || "";

			// Check if content contains a wikilink
			if (content.includes("[[") && content.includes("]]")) {
				event.preventDefault();
				event.stopPropagation();
				this.onNodeClick?.(content);
			}
		});
	}

	destroy(): void {
		if (this.toolbar) {
			// Remove toolbar element
			if (this.toolbar.el) {
				this.toolbar.el.remove();
			}
			this.toolbar = null;
		}
		if (this.markmap) {
			this.markmap.destroy();
			this.markmap = null;
		}
		if (this.svg) {
			this.svg.remove();
			this.svg = null;
		}
		this.container.empty();
	}

	fit(): void {
		this.markmap?.fit();
	}
}
