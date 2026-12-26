import { getContext, setContext, type Snippet } from 'svelte';

// Hosts can provide a utility for read-only dialogs inside the native modal boundary.
const key = Symbol('reading-tool');
export const setReadingTool = (tool: Snippet) => setContext(key, tool);
export const getReadingTool = () => getContext<Snippet | undefined>(key);
