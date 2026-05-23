/**
 * Inline JSON-LD <script>. Server-rendered string, never user content.
 * Safe to use dangerouslySetInnerHTML here per the playbook (trusted source only).
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
