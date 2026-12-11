// App icon artwork, drawn in code and rendered to PNG with next/og, so the repo doesn't need binary image files. Full-bleed square with the mark in the centre ~50%: that keeps it inside the "safe zone", so it also works as a maskable icon (Android crops it to a circle/squircle).
export function AppIconArt({ size }: { size: number }) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1d4ed8",
          color: "white",
          fontSize: size * 0.36,
          fontWeight: 700,
          letterSpacing: -size * 0.01,
        }}
      >
        SD
      </div>
    );
  }