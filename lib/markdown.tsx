import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        code({ className, children, ...rest }) {
          const match = /language-(\w+)/.exec(className ?? "");
          const isInline = !className;
          if (isInline) {
            return (
              <code className={className} {...rest}>
                {children}
              </code>
            );
          }
          return (
            <SyntaxHighlighter
              language={match?.[1] ?? "text"}
              style={vscDarkPlus}
              customStyle={{
                background: "var(--color-bg)",
                border: "1px solid var(--color-border)",
                borderRadius: "4px",
                padding: "0.875rem 1rem",
                margin: "1rem 0",
                fontSize: "0.85rem",
                fontFamily: "var(--font-geist-mono)",
              }}
              codeTagProps={{
                style: {
                  fontFamily: "var(--font-geist-mono)",
                },
              }}
              PreTag="div"
            >
              {String(children).replace(/\n$/, "")}
            </SyntaxHighlighter>
          );
        },
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
