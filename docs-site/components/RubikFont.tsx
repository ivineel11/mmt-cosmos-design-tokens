// Only the legacy font reference and the Goibibo specimen use Rubik.
// The specimen retains its system fallback when Google Fonts is offline.
export function RubikFont() {
  return (
    // eslint-disable-next-line @next/next/no-page-custom-font -- Scope the request to views showing Rubik.
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;600;700&display=swap"
    />
  );
}
