// The card being dragged. dataTransfer can't be read during dragover, so the
// payload lives here: { source: "search", card } or { source: "deck", zone, index, card }.
let current = null;

export const startDrag = (payload) => (current = payload);
export const getDrag = () => current;
export const endDrag = () => (current = null);
