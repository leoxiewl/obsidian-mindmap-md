import { ItemView, TFile, WorkspaceLeaf } from "obsidian";
import { VIEW_TYPE_MINDMAP } from "./constants";
import { MindmapRenderer } from "./mindmap-renderer";
import { FileManager } from "./file-manager";
import MindmapPlugin from "./main";

export class MindmapView extends ItemView {
	private renderer: MindmapRenderer | null = null;
	private fileManager: FileManager;
	private currentFile: TFile | null = null;
	private debounceTimer: NodeJS.Timeout | null = null;

	constructor(leaf: WorkspaceLeaf, private plugin: MindmapPlugin) {
		super(leaf);
		this.fileManager = new FileManager(this.app, this.plugin);
	}

	getViewType(): string {
		return VIEW_TYPE_MINDMAP;
	}

	getDisplayText(): string {
		return this.currentFile?.basename || "Mindmap";
	}

	getIcon(): string {
		return "brain";
	}

	async onOpen(): Promise<void> {
		const container = this.containerEl.children[1];
		container.empty();
		container.addClass("mindmap-view-container");

		// Get the active file
		const activeFile = this.app.workspace.getActiveFile();
		if (activeFile) {
			await this.loadFile(activeFile);
		}

		// Listen for file changes
		this.registerEvent(
			this.app.vault.on("modify", (file) => {
				if (file === this.currentFile) {
					this.debouncedRefresh();
				}
			})
		);

		// Listen for active file changes
		this.registerEvent(
			this.app.workspace.on("active-leaf-change", () => {
				const newFile = this.app.workspace.getActiveFile();
				if (newFile && newFile !== this.currentFile) {
					this.loadFile(newFile);
				}
			})
		);
	}

	async loadFile(file: TFile): Promise<void> {
		this.currentFile = file;

		// Read file content
		const content = await this.app.vault.read(file);

		// Render mindmap
		await this.renderMindmap(content);
	}

	private async renderMindmap(markdown: string): Promise<void> {
		const container = this.containerEl.children[1] as HTMLElement;

		// Destroy previous renderer
		if (this.renderer) {
			this.renderer.destroy();
		}

		// Create new renderer
		this.renderer = new MindmapRenderer(
			container,
			(nodeContent) => this.handleNodeClick(nodeContent),
			this.plugin.settings.showToolbar
		);

		// Render the mindmap
		await this.renderer.render(markdown);

		// Fit to view
		setTimeout(() => {
			this.renderer?.fit();
		}, 100);
	}

	private handleNodeClick(nodeContent: string): void {
		if (this.currentFile) {
			this.fileManager.handleNodeClick(nodeContent, this.currentFile);
		}
	}

	private debouncedRefresh(): void {
		if (this.debounceTimer) {
			clearTimeout(this.debounceTimer);
		}

		this.debounceTimer = setTimeout(() => {
			if (this.currentFile) {
				this.loadFile(this.currentFile);
			}
		}, this.plugin.settings.autoRefreshInterval);
	}

	async onClose(): Promise<void> {
		if (this.renderer) {
			this.renderer.destroy();
			this.renderer = null;
		}
		if (this.debounceTimer) {
			clearTimeout(this.debounceTimer);
		}
	}
}
