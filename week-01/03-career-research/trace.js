// Logs the agent's real execution trace and returns what the controller needs.
// A ToolMessage only exists if LangChain actually executed the tool.
export function inspectRun(messages) {
  const urls = [];
  let successfulSearches = 0;
  for (const m of messages) {
    const type = m.getType?.() ?? m._getType?.();
    for (const call of m.tool_calls ?? []) {
      console.log(`  [model -> tool call] ${call.name} ${JSON.stringify(call.args)}`);
    }
    if (type === "tool") {
      let data;
      try { data = typeof m.content === "string" ? JSON.parse(m.content) : m.content; } catch { data = null; }
      const results = Array.isArray(data?.results) ? data.results : [];
      if (!data || data.error || !results.length) {
        console.log(`  [tool result] ${m.name}: FAILED or empty (${String(data?.error ?? m.content).slice(0, 120)})`);
      } else {
        successfulSearches++;
        results.forEach((r) => urls.push(r.url));
        console.log(`  [tool result] ${m.name}: ${results.length} results`);
        results.forEach((r) => console.log(`      - ${r.url}`));
      }
    }
  }
  return { successfulSearches, urls };
}
