export default function SplitLines({ x, y }) {
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: x,
          width: 1,
          height: "100%",
          backgroundColor: "#bbb",
          pointerEvents: "none",
          zIndex: 9999,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: y,
          left: 0,
          width: "100%",
          height: 1,
          backgroundColor: "#bbb",
          pointerEvents: "none",
          zIndex: 9999,
        }}
      />
    </>
  );
}
