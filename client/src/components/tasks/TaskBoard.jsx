import React, { useState } from 'react';
import { MoreHorizontal, Plus, Calendar, Flag } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import TaskDetailsModal from './TaskDetailsModal';
import api from '../../services/api';

const TaskCard = ({ task, onClick, draggableProps, dragHandleProps, innerRef }) => {
  const priorityColors = {
    low: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    high: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  };

  return (
    <div 
        ref={innerRef}
        {...draggableProps}
        {...dragHandleProps}
        onClick={() => onClick(task)}
        className="glass p-5 rounded-2xl hover:shadow-xl transition-all group animate-fade-in cursor-pointer mb-4 border border-white/5 hover:border-white/20"
    >
      <div className="flex items-center justify-between mb-4">
        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
        <button className="text-slate-500 hover:text-sky-400 transition-all">
          <MoreHorizontal size={18} />
        </button>
      </div>

      <h4 className="text-base font-bold text-slate-100 mb-2 leading-tight group-hover:text-sky-400 transition-colors">
        {task.title}
      </h4>
      <p className="text-xs text-slate-400 mb-5 line-clamp-2 leading-relaxed">
        {task.description}
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
          <Calendar size={12} className="text-slate-600" />
          <span>{new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
        </div>
        <img 
          src={task.assignedTo?.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} 
          alt={task.assignedTo?.name}
          className="size-7 rounded-full object-cover border border-white/10 ring-2 ring-white/5"
          title={task.assignedTo?.name}
        />
      </div>
    </div>
  );
};

const TaskBoard = ({ tasks, onTaskUpdate }) => {
  const [selectedTask, setSelectedTask] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const handleCardClick = (task) => {
    setSelectedTask(task);
    setIsDetailsOpen(true);
  };

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const task = tasks.find(t => t._id === draggableId);
    if (!task) return;

    // Update status in local state immediately for smooth UI
    const updatedTask = { ...task, status: destination.droppableId };
    onTaskUpdate(updatedTask);

    try {
      // Sync with backend
      await api.put(`/tasks/${draggableId}`, { status: destination.droppableId });
    } catch (err) {
      console.error('Failed to update task status:', err);
      // Revert if failed
      onTaskUpdate(task);
    }
  };

  const columns = [
    { id: 'todo', title: 'To Do', color: 'bg-slate-500' },
    { id: 'in-progress', title: 'In Progress', color: 'bg-amber-500' },
    { id: 'done', title: 'Done', color: 'bg-emerald-500' },
  ];

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full items-start">
        {columns.map((column) => (
          <div key={column.id} className="flex flex-col h-full min-h-[500px]">
            <div className="flex items-center justify-between mb-6 px-1">
              <div className="flex items-center gap-3">
                <div className={`size-2.5 rounded-full ${column.color} shadow-[0_0_8px_rgba(0,0,0,0.3)]`}></div>
                <h3 className="font-bold text-slate-100 tracking-tight">{column.title}</h3>
                <span className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-bold text-slate-500 border border-white/5">
                  {tasks.filter(t => t.status === column.id).length}
                </span>
              </div>
              <button className="text-slate-500 hover:text-slate-100 transition-colors">
                <Plus size={18} />
              </button>
            </div>

            <Droppable droppableId={column.id}>
              {(provided, snapshot) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className={`flex-1 rounded-2xl transition-colors duration-200 min-h-[200px] ${
                    snapshot.isDraggingOver ? 'bg-white/5 border-2 border-dashed border-white/10' : ''
                  }`}
                >
                  {tasks
                    .filter((task) => task.status === column.id)
                    .map((task, index) => (
                      <Draggable key={task._id} draggableId={task._id} index={index}>
                        {(provided) => (
                          <TaskCard
                            task={task}
                            innerRef={provided.innerRef}
                            draggableProps={provided.draggableProps}
                            dragHandleProps={provided.dragHandleProps}
                            onClick={handleCardClick}
                          />
                        )}
                      </Draggable>
                    ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>

      {selectedTask && (
        <TaskDetailsModal
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          task={selectedTask}
          onTaskUpdate={onTaskUpdate}
        />
      )}
    </DragDropContext>
  );
};

export default TaskBoard;
