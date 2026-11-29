"use client";

import React, { useState, useEffect, useCallback } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { Plus, RefreshCw, AlertCircle } from "lucide-react";
import { KanbanBoardResponse, TaskResponse, TaskStatus } from "@/types/task";
import { TaskService } from "@/lib/task-service";
import { PriorityBadge } from "../components/PriorityBadge";
import { CreateTaskModal } from "../components/CreateTaskModal";
import TaskDetailsDrawer from "../components/TaskDetailsDrawer";

interface ColumnConfig {
  id: TaskStatus;
  label: string;
  border: string;
}

const COLUMNS: Record<TaskStatus, ColumnConfig> = {
  TODO: { id: "TODO", label: "To Do", border: "border-slate-300" },
  IN_PROGRESS: { id: "IN_PROGRESS", label: "In Progress", border: "border-cyan-400" },
  IN_REVIEW: { id: "IN_REVIEW", label: "In Review", border: "border-blue-400" },
  DONE: { id: "DONE", label: "Done (Sign-Off Gate)", border: "border-emerald-400" },
  BLOCKED: { id: "BLOCKED", label: "Blocked", border: "border-red-400" },
};

export default function TaskKanbanPage() {
  const [board, setBoard] = useState<KanbanBoardResponse | null>(null);
  const [allTasks, setAllTasks] = useState<TaskResponse[]>([]);
  const [gateError, setGateError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [inspectTaskId, setInspectTaskId] = useState<string | null>(null);

  const loadBoard = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await TaskService.getKanbanBoard();
      setBoard(data);
      const flat: TaskResponse[] = [];
      Object.values(data.columns).forEach((col) => flat.push(...col.tasks));
      setAllTasks(flat);
    } catch (err: unknown) {
      console.error("Failed to load Kanban board:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const onDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId) return;

    const targetStatus = destination.droppableId as TaskStatus;
    setGateError(null);

    // Optimistically update board UI
    const sourceStatus = source.droppableId as TaskStatus;
    if (!board) return;

    const sourceCol = { ...board.columns[sourceStatus] };
    const destCol = { ...board.columns[targetStatus] };

    const draggedTask = sourceCol.tasks.find((t) => t.id === draggableId);
    if (!draggedTask) return;

    sourceCol.tasks = sourceCol.tasks.filter((t) => t.id !== draggableId);
    sourceCol.count -= 1;

    const updatedTask = { ...draggedTask, status: targetStatus };
    destCol.tasks = [...destCol.tasks, updatedTask];
    destCol.count += 1;

    setBoard({
      ...board,
      columns: {
        ...board.columns,
        [sourceStatus]: sourceCol,
        [targetStatus]: destCol,
      },
    });

    // Execute backend status transition
    try {
      await TaskService.updateTaskStatus(draggableId, { status: targetStatus });
    } catch (err: unknown) {
      // Revert optimistic update on 403 supervisor gate rejection
      setGateError(
        err instanceof Error
          ? err.message
          : "Status transition rejected by workflow sign-off gate."
      );
      loadBoard();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Kanban State Workflow Board
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Drag-and-drop state machine with creator & supervisor sign-off gates to DONE
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadBoard()}
            className="p-2 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-p2p-frost transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-p2p-electric" : ""}`} />
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center gap-1.5 shadow-cobalt-glow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {gateError && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-800">
          <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
          <span>{gateError}</span>
        </div>
      )}

      {/* Drag & Drop Board */}
      {isLoading || !board ? (
        <div className="text-center py-16 text-xs text-p2p-ink-muted font-mono">
          Loading Kanban workflow columns from Render...
        </div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 items-start">
            {(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE", "BLOCKED"] as TaskStatus[]).map(
              (status) => {
                const col = board.columns[status] || { status, count: 0, tasks: [] };
                const config = COLUMNS[status];

                return (
                  <div
                    key={status}
                    className="bg-p2p-frost/80 rounded-2xl border border-p2p-slate p-3 flex flex-col min-h-[500px]"
                  >
                    {/* Column Header */}
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-p2p-slate/70">
                      <span className="text-xs font-bold text-p2p-navy font-display">
                        {config.label}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white border border-p2p-slate text-p2p-ink-muted font-semibold">
                        {col.count}
                      </span>
                    </div>

                    {/* Droppable Column Lane */}
                    <Droppable droppableId={status}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`flex-1 flex flex-col gap-2 rounded-xl transition-colors ${
                            snapshot.isDraggingOver ? "bg-blue-50/50" : ""
                          }`}
                        >
                          {col.tasks.map((task, index) => (
                            <Draggable key={task.id} draggableId={task.id} index={index}>
                              {(dragProvided, dragSnapshot) => (
                                <div
                                  ref={dragProvided.innerRef}
                                  {...dragProvided.draggableProps}
                                  {...dragProvided.dragHandleProps}
                                  onClick={() => setInspectTaskId(task.id)}
                                  className={`p-3 bg-white rounded-xl border border-p2p-slate hover:border-p2p-electric shadow-xs transition-all cursor-grab ${
                                    dragSnapshot.isDragging
                                      ? "shadow-electric-glow rotate-1 scale-102"
                                      : ""
                                  }`}
                                >
                                  <div className="flex items-center justify-between mb-1.5">
                                    <PriorityBadge priority={task.priority} />
                                    <span className="text-[10px] font-mono text-slate-400">
                                      {task.estimated_hours}h
                                    </span>
                                  </div>
                                  <h4 className="text-xs font-semibold text-p2p-navy line-clamp-2">
                                    {task.title}
                                  </h4>
                                  <div className="mt-2.5 pt-2 border-t border-p2p-slate/60 flex items-center justify-between text-[11px] text-p2p-ink-muted">
                                    <span className="truncate max-w-[100px]">
                                      {task.assignee ? task.assignee.first_name : "Unassigned"}
                                    </span>
                                    <span className="font-mono text-[10px]">
                                      {task.due_date ? new Date(task.due_date).toLocaleDateString() : ""}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </div>
                );
              }
            )}
          </div>
        </DragDropContext>
      )}

      {/* Modals & Drawers */}
      <CreateTaskModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onTaskCreated={() => loadBoard()}
        existingTasks={allTasks}
      />

      <TaskDetailsDrawer
        taskId={inspectTaskId}
        onClose={() => setInspectTaskId(null)}
        onTaskUpdated={() => loadBoard()}
      />
    </div>
  );
}