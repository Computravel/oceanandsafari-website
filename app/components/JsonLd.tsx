// Renders a JSON-LD structured data block. Safe in both Server and Client
// Components since it has no hooks or browser-only APIs.
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
