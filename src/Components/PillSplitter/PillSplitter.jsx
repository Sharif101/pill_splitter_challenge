import { useState, useRef, useEffect } from "react";
import SplitLines from "../SplitLines/SplitLines";
import Pill from "../Pill/Pill";

function lightenColor(hex, amount) {
  let col = hex.substring(1);
  const num = parseInt(col, 16);
  let r = (num >> 16) & 0xff;
  let g = (num >> 8) & 0xff;
  let b = num & 0xff;

  r = Math.round(r + (255 - r) * amount);
  g = Math.round(g + (255 - g) * amount);
  b = Math.round(b + (255 - b) * amount);

  return `rgb(${r},${g},${b})`;
}

function getRandomColor() {
  const colors = [
    "#f28b82",
    "#fbbc04",
    "#ccff90",
    "#a7ffeb",
    "#aecbfa",
    "#d7aefb",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

export default function PillSplitter() {
  const containerRef = useRef();

  const [pills, setPills] = useState([]);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [drawing, setDrawing] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const didDrag = useRef(false);
  const minSize = 20;

  useEffect(() => {
    function onMouseMove(e) {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMouse({ x, y });

      if (drawing) {
        const width = Math.max(40, x - drawing.startX);
        const height = Math.max(40, y - drawing.startY);
        setDrawing((d) => ({ ...d, width, height }));
      } else if (dragging) {
        didDrag.current = true;
        setPills((prev) =>
          prev.map((p) =>
            p.id === dragging.id
              ? {
                  ...p,
                  x: Math.max(
                    0,
                    Math.min(x - dragOffset.x, rect.width - p.width)
                  ),
                  y: Math.max(
                    0,
                    Math.min(y - dragOffset.y, rect.height - p.height)
                  ),
                }
              : p
          )
        );
      }
    }

    function onMouseUp() {
      if (drawing) {
        setPills((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            x: drawing.startX,
            y: drawing.startY,
            width: drawing.width,
            height: drawing.height,
            color: drawing.color,
          },
        ]);
        setDrawing(null);
      }
      setDragging(null);
      setTimeout(() => {
        didDrag.current = false;
      }, 0);
    }

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [drawing, dragging, dragOffset]);

  function handleContainerMouseDown(e) {
    if (e.target !== containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const startX = e.clientX - rect.left;
    const startY = e.clientY - rect.top;
    setDrawing({
      startX,
      startY,
      width: 40,
      height: 40,
      color: lightenColor(getRandomColor(), 0.7),
    });
  }

  function handlePillMouseDown(e, id) {
    e.stopPropagation();
    const rect = containerRef.current.getBoundingClientRect();
    const pill = pills.find((p) => p.id === id);
    if (!pill) return;
    setDragging({ id });
    setDragOffset({
      x: e.clientX - rect.left - pill.x,
      y: e.clientY - rect.top - pill.y,
    });
  }

  function splitPillsByVerticalLine(pillsArr, xPos) {
    let result = [];
    for (const p of pillsArr) {
      if (xPos <= p.x || xPos >= p.x + p.width) {
        result.push(p);
      } else {
        const leftWidth = xPos - p.x;
        const rightWidth = p.width - leftWidth;

        if (leftWidth < minSize) {
          result.push({
            ...p,
            x: xPos,
            width: rightWidth,
          });
        } else if (rightWidth < minSize) {
          result.push({
            ...p,
            width: leftWidth,
          });
        } else {
          result.push(
            { ...p, width: leftWidth },
            { ...p, x: xPos, width: rightWidth }
          );
        }
      }
    }
    return result;
  }

  function splitPillsByHorizontalLine(pillsArr, yPos) {
    let result = [];
    for (const p of pillsArr) {
      if (yPos <= p.y || yPos >= p.y + p.height) {
        result.push(p);
      } else {
        const topHeight = yPos - p.y;
        const bottomHeight = p.height - topHeight;

        if (topHeight < minSize) {
          result.push({
            ...p,
            y: yPos,
            height: bottomHeight,
          });
        } else if (bottomHeight < minSize) {
          result.push({
            ...p,
            height: topHeight,
          });
        } else {
          result.push(
            { ...p, height: topHeight },
            { ...p, y: yPos, height: bottomHeight }
          );
        }
      }
    }
    return result;
  }

  function handleSingleClick() {
    let updatedPills = [...pills];
    updatedPills = splitPillsByVerticalLine(updatedPills, mouse.x);
    updatedPills = splitPillsByHorizontalLine(updatedPills, mouse.y);

    // Fix IDs to avoid React key conflicts and ensure re-render
    updatedPills = updatedPills.map((p, i) => ({
      ...p,
      id: p.id + "-" + i + "-" + Date.now(),
    }));

    setPills(updatedPills);
  }

  return (
    <div
      ref={containerRef}
      onMouseDown={handleContainerMouseDown}
      onClick={(e) => {
        if (drawing || didDrag.current) return;
        e.stopPropagation();
        handleSingleClick();
      }}
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        backgroundColor: "#e3f2fd",
        overflow: "hidden",
        userSelect: "none",
      }}
    >
      {pills.map((pill) => (
        <Pill key={pill.id} pill={pill} onMouseDown={handlePillMouseDown} />
      ))}

      <SplitLines x={mouse.x} y={mouse.y} />

      {drawing && (
        <div
          style={{
            position: "absolute",
            left: drawing.startX,
            top: drawing.startY,
            width: drawing.width,
            height: drawing.height,
            backgroundColor: drawing.color,
            borderRadius: 20,
            border: "1.5px solid #999",
            boxSizing: "border-box",
            pointerEvents: "none",
            userSelect: "none",
          }}
        />
      )}
    </div>
  );
}
