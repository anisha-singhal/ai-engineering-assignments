// Milestone 2 (intermediate, UNSAFE): one module-level array shared by every user and
// conversation ID. It ignores the ID, so chat B can see chat A's messages.
const history = [];

export const getHistory = () => [...history];
export const saveTurn = (id, user, assistant) => { history.push(user, assistant); };
export const clear = () => { history.length = 0; }; // clears everyone's history
