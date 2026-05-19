import React, { useEffect, useState } from 'react';
import { X, FolderPlus, Loader2, AlertCircle, Layout } from 'lucide-react';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const ProjectModal = ({ isOpen, onClose, onProjectSaved, projectToEdit }) => {
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (projectToEdit && isOpen) {
      reset({
        name: projectToEdit.name,
        description: projectToEdit.description,
      });
    } else if (isOpen) {
      reset({ name: '', description: '' });
    }
  }, [projectToEdit, isOpen, reset]);

  const onSubmit = async (formData) => {
    setLoading(true);
    setServerError('');

    try {
      let response;
      if (projectToEdit) {
        response = await api.put(`/projects/${projectToEdit._id}`, formData);
      } else {
        response = await api.post('/projects', formData);
      }
      onProjectSaved(response.data.data);
      onClose();
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to save project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass rounded-5xl w-full max-w-md shadow-2xl overflow-hidden border border-white/10"
          >
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-4">
                <div className="size-12 bg-sky-500/20 rounded-2xl flex items-center justify-center text-sky-400 border border-sky-500/20">
                  <FolderPlus size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-100 tracking-tight">
                    {projectToEdit ? 'Edit Project' : 'New Project'}
                  </h2>
                  <p className="text-xs text-slate-400">Organize your team workflow</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2.5 hover:bg-white/10 rounded-xl transition-all"
              >
                <X size={20} className="text-slate-400 hover:text-slate-100" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
              {serverError && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-3 text-rose-400 text-sm"
                >
                  <AlertCircle size={18} />
                  <span>{serverError}</span>
                </motion.div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Project Name</label>
                <input
                  {...register('name', {
                    required: 'Project name is required',
                    minLength: { value: 3, message: 'Minimum 3 characters' }
                  })}
                  className={`input h-12 ${errors.name ? 'border-rose-500/50 focus:ring-rose-500/20' : ''}`}
                  placeholder="e.g. Mobile App Development"
                />
                {errors.name && <p className="text-rose-400 text-[10px] font-bold ml-1">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Description</label>
                <textarea
                  {...register('description', {
                    required: 'Description is required',
                    minLength: { value: 10, message: 'Please provide a more detailed description' }
                  })}
                  className={`input min-h-[120px] py-4 ${errors.description ? 'border-rose-500/50 focus:ring-rose-500/20' : ''}`}
                  placeholder="What are the goals of this project?"
                />
                {errors.description && <p className="text-rose-400 text-[10px] font-bold ml-1">{errors.description.message}</p>}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 btn-secondary h-12 order-2 sm:order-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-2 btn-primary h-12 order-1 sm:order-2"
                >
                  {loading ? <Loader2 size={20} className="animate-spin" /> : (projectToEdit ? <Layout size={20} /> : <FolderPlus size={20} />)}
                  <span>{projectToEdit ? 'Save Changes' : 'Create Project'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ProjectModal;
