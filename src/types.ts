export interface MindmapSettings {
	defaultFileLocation: string;
	fileTemplate: string;
	colorScheme: string;
	showToolbar: boolean;
	autoRefreshInterval: number;
}

export const DEFAULT_SETTINGS: MindmapSettings = {
	defaultFileLocation: "same", // "same" | "root" | custom path
	fileTemplate: "",
	colorScheme: "default",
	showToolbar: true,
	autoRefreshInterval: 1000,
};
