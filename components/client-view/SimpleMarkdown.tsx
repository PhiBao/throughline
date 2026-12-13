/** Renders the small markdown subset we generate, as text nodes only (no HTML injection). */
export function SimpleMarkdown({ text }: { text: string }) {
  const lines = text.split("\n");
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) {
      out.push(
        <ul key={`list-${out.length}`} className="my-2 list-disc space-y-1 pl-5">
          {list.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>,
      );
      list = [];
    }
  };
  lines.forEach((line, index) => {
    if (line.startsWith("- ")) {
      list.push(line.slice(2));
      return;
    }
    flush();
    if (line.startsWith("## ")) {
      out.push(
        <h3 key={index} className="title mt-6">
          {line.slice(3)}
        </h3>,
      );
    } else if (line.trim()) {
      out.push(
        <p key={index} className="mt-2">
          {line}
        </p>,
      );
    }
  });
  flush();
  return <div className="text-[15px] leading-7">{out}</div>;
}
