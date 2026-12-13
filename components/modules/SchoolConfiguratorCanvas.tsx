"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bus,
  GraduationCap,
  Link2,
  MapPin,
  Network,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Unlink,
  Users,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import {
  ConfiguratorCanvasConnection,
  ConfiguratorCanvasNode,
  RIYADH_NEIGHBORHOODS,
  SAUDI_STAGES,
} from "@/data/edubridgeData";

const NODE_WIDTH = 248;
const NODE_HEIGHT = 128;

function bezierCurvePath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.max(60, Math.abs(x2 - x1) * 0.48);
  const c1x = x2 >= x1 ? x1 + dx : x1 - dx;
  const c2x = x2 >= x1 ? x2 - dx : x2 + dx;
  return `M ${x1} ${y1} C ${c1x} ${y1}, ${c2x} ${y2}, ${x2} ${y2}`;
}

export function SchoolConfiguratorCanvas() {
  const { state, saveConfiguratorCanvas, pushToast } = useErp();

  const [nodes, setNodes] = useState<ConfiguratorCanvasNode[]>(
    () => state.configuratorCanvas.nodes
  );
  const [connections, setConnections] = useState<ConfiguratorCanvasConnection[]>(
    () => state.configuratorCanvas.connections
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    () => state.configuratorCanvas.nodes[0]?.id ?? null
  );
  const [connectingFromId, setConnectingFromId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [hasUnsaved, setHasUnsaved] = useState<boolean>(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    id: string;
    pointerId: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  useEffect(() => {
    setNodes(state.configuratorCanvas.nodes);
    setConnections(state.configuratorCanvas.connections);
    setHasUnsaved(false);
  }, [state.configuratorCanvas]);

  const selectedNode = nodes.find((n) => n.id === selectedId) ?? null;

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const scrollLeft = canvasRef.current?.scrollLeft ?? 0;
    const scrollTop = canvasRef.current?.scrollTop ?? 0;
    return {
      x: (clientX - rect.left + scrollLeft) / zoom,
      y: (clientY - rect.top + scrollTop) / zoom,
    };
  };

  const handleNodePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    node: ConfiguratorCanvasNode
  ) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.stopPropagation();

    if (connectingFromId && connectingFromId !== node.id) {
      toggleLink(connectingFromId, node.id);
      setConnectingFromId(null);
      return;
    }

    const pt = getCanvasPoint(e.clientX, e.clientY);
    dragRef.current = {
      id: node.id,
      pointerId: e.pointerId,
      offsetX: pt.x - node.x,
      offsetY: pt.y - node.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelectedId(node.id);
  };

  const handleNodePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    const nextX = Math.max(20, Math.round((pt.x - drag.offsetX) / 8) * 8);
    const nextY = Math.max(20, Math.round((pt.y - drag.offsetY) / 8) * 8);
    setNodes((prev) =>
      prev.map((n) => (n.id === drag.id ? { ...n, x: nextX, y: nextY } : n))
    );
    setHasUnsaved(true);
  };

  const handleNodePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current && dragRef.current.pointerId === e.pointerId) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      dragRef.current = null;
    }
  };

  const toggleLink = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    const existing = connections.find(
      (c) =>
        (c.fromId === fromId && c.toId === toId) ||
        (c.fromId === toId && c.toId === fromId)
    );
    if (existing) {
      setConnections((prev) => prev.filter((c) => c.id !== existing.id));
      setHasUnsaved(true);
      pushToast("تم إلغاء الارتباط", "احفظ مخطط المدرسة لتثبيت التعديل.", "info");
      return;
    }
    const sourceNode = nodes.find((n) => n.id === fromId);
    const newConn: ConfiguratorCanvasConnection = {
      id: `conn-${Date.now()}`,
      fromId,
      toId,
      color: sourceNode?.color ?? "#1546D6",
    };
    setConnections((prev) => [...prev, newConn]);
    setHasUnsaved(true);
    pushToast("تم إنشاء الارتباط", "احفظ مخطط المدرسة لتثبيت التعديل.", "success");
  };

  const handleAddNode = (type: "section" | "bus") => {
    const countOfType = nodes.filter((n) => n.type === type).length;
    const id = `node-${type}-${Date.now()}`;
    const newNode: ConfiguratorCanvasNode =
      type === "section"
        ? {
            id,
            type: "section",
            x: 64 + (countOfType % 2) * 32,
            y: 60 + countOfType * 150,
            label: `شعبة جديدة (${countOfType + 1})`,
            sublabel: `فرع حي النرجس · قاعة ${301 + countOfType}`,
            color: "#1546D6",
            stage: "الابتدائي",
            neighborhood: "حي النرجس",
            roomNumber: String(301 + countOfType),
            assignedTeachers: [state.staff[0]?.name ?? "أ. عبد الرحمن المالكي"],
            studentsCount: 24,
          }
        : {
            id,
            type: "bus",
            x: 420 + (countOfType % 2) * 32,
            y: 100 + countOfType * 170,
            label: `حافلة ${countOfType + 8} — حي الملقا`,
            sublabel: "السائق: فهد العتيبي",
            color: "#D97706",
            neighborhood: "حي الملقا",
            assignedTeachers: [],
            studentsCount: 28,
            driverName: "فهد العتيبي",
            plateNumber: `أ ن د ${4200 + countOfType}`,
          };

    setNodes((prev) => [...prev, newNode]);
    setSelectedId(id);
    setHasUnsaved(true);
    pushToast(
      type === "section" ? "إضافة شعبة دراسية" : "إضافة حافلة نقل",
      `أُضيفت (${newNode.label}) إلى المخطط. يمكنك تحريكها أو ربطها بعنصر آخر.`,
      "success"
    );
  };

  const handleDeleteNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setConnections((prev) => prev.filter((c) => c.fromId !== id && c.toId !== id));
    if (selectedId === id) setSelectedId(null);
    if (connectingFromId === id) setConnectingFromId(null);
    setHasUnsaved(true);
  };

  const updateSelectedField = <K extends keyof ConfiguratorCanvasNode>(
    field: K,
    value: ConfiguratorCanvasNode[K]
  ) => {
    if (!selectedId) return;
    setNodes((prev) =>
      prev.map((n) => (n.id === selectedId ? { ...n, [field]: value } : n))
    );
    setHasUnsaved(true);
  };

  const handleSave = () => {
    saveConfiguratorCanvas({ nodes, connections });
    setHasUnsaved(false);
  };

  const handleResetUnsaved = () => {
    setNodes(state.configuratorCanvas.nodes);
    setConnections(state.configuratorCanvas.connections);
    setConnectingFromId(null);
    setHasUnsaved(false);
  };

  const teacherPool = state.staff.map((m) => m.name);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* Top Toolbar */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Network size={18} color="var(--primary)" />
              <span>مخطط المدرسة ومرافقها</span>
            </div>
            <div className="card-subtitle">
              أضف الشعب والحافلات، واربط الشعب بالحافلات، ثم احفظ التعديلات.
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {hasUnsaved && <span className="badge badge-orange">تعديلات غير محفوظة</span>}
            <button type="button" className="btn btn-outline btn-sm" onClick={() => handleAddNode("section")}>
              <Plus size={14} /> إضافة شعبة
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => handleAddNode("bus")}>
              <Bus size={14} /> إضافة حافلة
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
              title="تصغير"
            >
              <ZoomOut size={14} />
            </button>
            <span className="badge badge-gray num-ltr">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
              title="تكبير"
            >
              <ZoomIn size={14} />
            </button>
            {hasUnsaved && (
              <button type="button" className="btn btn-outline btn-sm" onClick={handleResetUnsaved}>
                <RotateCcw size={14} /> تراجع
              </button>
            )}
            <button type="button" className="btn btn-dark btn-sm" onClick={handleSave}>
              <Save size={14} /> حفظ الهيكل
            </button>
          </div>
        </div>
      </div>

      {connectingFromId && (
        <div
          style={{
            padding: "10px 14px",
            borderRadius: 12,
            background: "var(--primary-50)",
            border: "1px solid var(--primary-100)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: "calc(12.6px * var(--ui-font-scale, 1))", fontWeight: 700, color: "var(--primary)" }}>
            اضغط على شعبة أو حافلة أخرى لإتمام الربط مع (
            {nodes.find((n) => n.id === connectingFromId)?.label}).
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setConnectingFromId(null)}
          >
            إلغاء الربط
          </button>
        </div>
      )}

      {/* Main Split: Canvas + Side Inspector */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) 310px",
          gap: 16,
          alignItems: "start",
        }}
      >
        {/* Interactive Canvas Area */}
        <div className="card" style={{ overflow: "hidden" }}>
          <div
            ref={canvasRef}
            onClick={() => {
              if (connectingFromId) setConnectingFromId(null);
            }}
            style={{
              position: "relative",
              height: 560,
              overflow: "auto",
              direction: "ltr",
              backgroundImage:
                "radial-gradient(circle, rgba(148,163,184,0.34) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
              backgroundColor: "var(--bg-subtle)",
              userSelect: "none",
            }}
          >
            <div
              style={{
                position: "relative",
                width: 960,
                height: 660,
                transform: `scale(${zoom})`,
                transformOrigin: "top left",
              }}
            >
              {/* Live SVG Bezier Curves */}
              <svg
                width={960}
                height={660}
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                  overflow: "visible",
                }}
              >
                {connections.map((conn) => {
                  const from = nodes.find((n) => n.id === conn.fromId);
                  const to = nodes.find((n) => n.id === conn.toId);
                  if (!from || !to) return null;

                  const fromCenterX = from.x + NODE_WIDTH / 2;
                  const toCenterX = to.x + NODE_WIDTH / 2;
                  const x1 = toCenterX >= fromCenterX ? from.x + NODE_WIDTH : from.x;
                  const y1 = from.y + NODE_HEIGHT / 2;
                  const x2 = toCenterX >= fromCenterX ? to.x : to.x + NODE_WIDTH;
                  const y2 = to.y + NODE_HEIGHT / 2;
                  const pathD = bezierCurvePath(x1, y1, x2, y2);
                  const isHighlighted =
                    selectedId === conn.fromId || selectedId === conn.toId;

                  return (
                    <g key={conn.id}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke={conn.color}
                        strokeWidth={isHighlighted ? 3.2 : 2.2}
                        strokeOpacity={isHighlighted ? 0.95 : 0.55}
                        strokeDasharray={isHighlighted ? undefined : "6 4"}
                      />
                      <circle cx={x1} cy={y1} r={4.5} fill={conn.color} />
                      <circle cx={x2} cy={y2} r={4.5} fill={conn.color} />
                    </g>
                  );
                })}
              </svg>

              {/* Draggable Nodes */}
              {nodes.map((node) => {
                const isSelected = selectedId === node.id;
                const isSource = connectingFromId === node.id;
                const linkedCount = connections.filter(
                  (c) => c.fromId === node.id || c.toId === node.id
                ).length;

                return (
                  <div
                    key={node.id}
                    onPointerDown={(e) => handleNodePointerDown(e, node)}
                    onPointerMove={handleNodePointerMove}
                    onPointerUp={handleNodePointerUp}
                    onPointerCancel={handleNodePointerUp}
                    style={{
                      position: "absolute",
                      left: node.x,
                      top: node.y,
                      width: NODE_WIDTH,
                      minHeight: NODE_HEIGHT,
                      direction: "rtl",
                      borderRadius: 14,
                      background: "var(--bg-surface)",
                      border: isSource
                        ? "2px dashed var(--primary)"
                        : isSelected
                          ? `2px solid ${node.color}`
                          : "1px solid var(--border)",
                      boxShadow: isSelected
                        ? "0 12px 28px rgba(15, 23, 42, 0.14)"
                        : "0 4px 12px rgba(15, 23, 42, 0.06)",
                      padding: 12,
                      cursor: "grab",
                      touchAction: "none",
                      transition: "box-shadow 0.15s ease",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 6,
                        marginBottom: 6,
                      }}
                    >
                      <span
                        className="badge"
                        style={{
                          background: `${node.color}18`,
                          color: node.color,
                          border: `1px solid ${node.color}38`,
                        }}
                      >
                        {node.type === "section" ? (
                          <GraduationCap size={12} />
                        ) : (
                          <Bus size={12} />
                        )}
                        {node.type === "section" ? node.stage ?? "شعبة" : "حافلة نقل"}
                      </span>
                      <button
                        type="button"
                        className={`btn btn-sm ${isSource ? "btn-primary" : "btn-outline"}`}
                        style={{ padding: "3px 7px", fontSize: "calc(11px * var(--ui-font-scale, 1))" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setConnectingFromId((prev) =>
                            prev === node.id ? null : node.id
                          );
                        }}
                        title="ربط هذا العنصر بعنصر آخر"
                      >
                        <Link2 size={12} /> ربط
                      </button>
                    </div>

                    <div style={{ fontWeight: 800, fontSize: "calc(13.2px * var(--ui-font-scale, 1))", lineHeight: 1.35 }}>
                      {node.label}
                    </div>
                    <div style={{ fontSize: "calc(11.4px * var(--ui-font-scale, 1))", color: "var(--text-mid)", marginTop: 3 }}>
                      {node.sublabel}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: 6,
                        flexWrap: "wrap",
                        marginTop: 8,
                        paddingTop: 7,
                        borderTop: "1px solid var(--border-light)",
                        fontSize: "calc(11px * var(--ui-font-scale, 1))",
                        color: "var(--text-mid)",
                      }}
                    >
                      {node.neighborhood && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                          <MapPin size={11} color={node.color} /> {node.neighborhood}
                        </span>
                      )}
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                        <Users size={11} /> {node.studentsCount} طالب
                      </span>
                      <span style={{ marginRight: "auto", color: "var(--text-mid)" }}>
                        ارتباطات: {linkedCount}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Side Details Inspector */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">تفاصيل الشعبة أو الحافلة</div>
              <div className="card-subtitle">
                {selectedNode ? selectedNode.label : "اختر شعبة أو حافلة من المخطط"}
              </div>
            </div>
          </div>
          <div className="card-body" style={{ display: "grid", gap: 12 }}>
            {!selectedNode ? (
              <p style={{ fontSize: "calc(12.6px * var(--ui-font-scale, 1))", color: "var(--text-mid)" }}>
                اضغط على أي شعبة أو حافلة داخل اللوحة لتعديل بياناتها (الحي، المعلم، المرحلة، أو روابط النقل).
              </p>
            ) : (
              <>
                <div>
                  <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                    اسم الشعبة أو الحافلة
                  </label>
                  <input
                    className="input-control"
                    style={{ width: "100%" }}
                    value={selectedNode.label}
                    onChange={(e) => updateSelectedField("label", e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                    الوصف المختصر / القاعة أو السائق
                  </label>
                  <input
                    className="input-control"
                    style={{ width: "100%" }}
                    value={selectedNode.sublabel}
                    onChange={(e) => updateSelectedField("sublabel", e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                    الحي (الرياض)
                  </label>
                  <select
                    className="select-control"
                    style={{ width: "100%" }}
                    value={selectedNode.neighborhood ?? RIYADH_NEIGHBORHOODS[0]}
                    onChange={(e) => updateSelectedField("neighborhood", e.target.value)}
                  >
                    {RIYADH_NEIGHBORHOODS.map((nb) => (
                      <option key={nb} value={nb}>
                        {nb}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedNode.type === "section" ? (
                  <>
                    <div>
                      <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                        المرحلة الدراسية
                      </label>
                      <select
                        className="select-control"
                        style={{ width: "100%" }}
                        value={selectedNode.stage ?? SAUDI_STAGES[1]}
                        onChange={(e) =>
                          updateSelectedField(
                            "stage",
                            e.target.value as (typeof SAUDI_STAGES)[number]
                          )
                        }
                      >
                        {SAUDI_STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                        المعلم المسند
                      </label>
                      <select
                        className="select-control"
                        style={{ width: "100%" }}
                        value={selectedNode.assignedTeachers[0] ?? teacherPool[0] ?? ""}
                        onChange={(e) =>
                          updateSelectedField("assignedTeachers", [e.target.value])
                        }
                      >
                        {teacherPool.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : (
                  <div className="grid-2">
                    <div>
                      <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                        السائق
                      </label>
                      <input
                        className="input-control"
                        style={{ width: "100%" }}
                        value={selectedNode.driverName ?? ""}
                        onChange={(e) => updateSelectedField("driverName", e.target.value)}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                        اللوحة
                      </label>
                      <input
                        className="input-control"
                        style={{ width: "100%" }}
                        value={selectedNode.plateNumber ?? ""}
                        onChange={(e) => updateSelectedField("plateNumber", e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {/* Connections toggle list */}
                <div style={{ paddingTop: 8, borderTop: "1px solid var(--border-light)" }}>
                  <div style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, marginBottom: 6 }}>
                    {selectedNode.type === "section"
                      ? "ربط الشعبة بالحافلات"
                      : "الشُعب المرتبطة بالحافلة"}
                  </div>
                  <div style={{ display: "grid", gap: 6 }}>
                    {nodes
                      .filter((n) => n.id !== selectedNode.id && n.type !== selectedNode.type)
                      .map((target) => {
                        const isLinked = connections.some(
                          (c) =>
                            (c.fromId === selectedNode.id && c.toId === target.id) ||
                            (c.fromId === target.id && c.toId === selectedNode.id)
                        );
                        return (
                          <button
                            key={target.id}
                            type="button"
                            onClick={() => toggleLink(selectedNode.id, target.id)}
                            className={`btn btn-sm ${isLinked ? "btn-accent" : "btn-outline"}`}
                            style={{ justifyContent: "space-between", width: "100%" }}
                          >
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {target.label}
                            </span>
                            {isLinked ? <Unlink size={13} /> : <Link2 size={13} />}
                          </button>
                        );
                      })}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, paddingTop: 8, borderTop: "1px solid var(--border-light)" }}>
                  <button
                    type="button"
                    className="btn btn-danger-soft btn-sm"
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={() => handleDeleteNode(selectedNode.id)}
                  >
                    <Trash2 size={14} /> حذف العنصر من المخطط
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
