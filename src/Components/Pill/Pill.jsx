export default function Pill({ pill, onMouseDown }) {
  return (
    <div
      onMouseDown={(e) => onMouseDown(e, pill.id)}
      style={{
        position: "absolute",
        left: pill.x,
        top: pill.y,
        width: pill.width,
        height: pill.height,
        backgroundColor: pill.color,
        borderRadius: 20,
        border: "1.5px solid #999",
        boxSizing: "border-box",
        cursor: "grab",
        userSelect: "none",
      }}
    />
  );
}
