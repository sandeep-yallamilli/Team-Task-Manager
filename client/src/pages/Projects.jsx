import React, { useEffect, useState, useCallback } from 'react';
import AppLayout from '../components/layout/AppLayout';
import api from '../services/api';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Calendar,
  FolderOpen,
  Loader2,
  UserPlus,
  Pencil,
  Trash2,
  Users,
  ExternalLink
} from 'lucide-react';
import { useSelector } from 'react-redux';
import ProjectModal from '../components/projects/ProjectModal';
import InviteMemberModal from '../components/projects/InviteMemberModal';
import { motion, AnimatePresence } from 'framer-motion';

const ProjectCard = ({ project, onInvite, onEdit, onDelete, isAdmin }) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass p-6 rounded-3xl hover:shadow-2xl transition-all group relative border border-white/5 hover:border-white/20"
    >
      <div className="flex justify-between items-start mb-6">
        <div className="size-14 bg-sky-500/10 rounded-2xl flex items-center justify-center text-sky-400 border border-sky-500/10 group-hover:bg-sky-500/20 transition-all shadow-inner">
          <FolderOpen size={28} />
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
              <button 
                  onClick={(e) => { e.stopPropagation(); onInvite(project); }}
                  className="p-2.5 text-slate-400 hover:text-sky-300 hover:bg-white/5 rounded-xl transition-all"
                  title="Manage Team"
              >
                  <Users size={20} />
              </button>
          )}
          <div className="relative">
            <button 
              onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
              className="p-2.5 text-slate-400 hover:text-slate-100 hover:bg-white/5 rounded-xl transition-all"
            >
              <MoreVertical size={20} />
            </button>
            
            <AnimatePresence>
              {showMenu && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  className="absolute right-0 mt-3 w-48 glass-dark rounded-2xl shadow-2xl z-20 py-2 border border-white/10"
                >
                  {isAdmin ? (
                    <>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setShowMenu(false); onEdit(project); }}
                        className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-white/10 flex items-center gap-3 transition-colors"
                      >
                        <Pencil size={16} /> Edit Project
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setShowMenu(false); onDelete(project._id); }}
                        className="w-full px-4 py-2.5 text-left text-sm text-rose-400 hover:bg-rose-500/10 flex items-center gap-3 transition-colors"
                      >
                        <Trash2 size={16} /> Delete Project
                      </button>
                    </>
                  ) : (
                    <button 
                      className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-white/10 flex items-center gap-3 transition-colors"
                    >
                      <ExternalLink size={16} /> View Details
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      
      <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-sky-300 transition-colors tracking-tight">
        {project.name}
      </h3>
      <p className="text-slate-400 text-sm mb-8 line-clamp-2 leading-relaxed">
        {project.description}
      </p>

      <div className="flex items-center justify-between pt-6 border-t border-white/5">
        <div className="flex -space-x-2.5">
          {project.members?.slice(0, 4).map((member, i) => (
            <img 
              key={member._id || i}
              src={member.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} 
              alt={member.name}
              className="size-9 rounded-full border-2 border-slate-900 object-cover ring-1 ring-white/10"
              title={member.name}
            />
          ))}
          {project.members?.length > 4 && (
            <div className="size-9 rounded-full border-2 border-slate-900 bg-white/5 flex items-center justify-center text-[11px] font-bold text-slate-400 ring-1 ring-white/10">
              +{project.members.length - 4}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider">
          <Calendar size={14} className="text-slate-600" />
          <span>{new Date(project.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
        </div>
      </div>
    </motion.div>
  );
};

const Projects = ({ theme, onThemeToggle }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [search, setSearch] = useState('');
  const { user } = useSelector((state) => state.auth);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/projects?search=${search}`);
      setProjects(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
        fetchProjects();
    }, 400);
    return () => clearTimeout(timer);
  }, [fetchProjects]);

  const handleProjectSaved = (savedProject) => {
    const exists = projects.find(p => p._id === savedProject._id);
    if (exists) {
      setProjects(projects.map(p => p._id === savedProject._id ? savedProject : p));
    } else {
      setProjects([savedProject, ...projects]);
    }
  };

  const handleDeleteProject = async (id) => {
    if (window.confirm('Are you sure you want to delete this project? All tasks will be lost.')) {
      try {
        await api.delete(`/projects/${id}`);
        setProjects(projects.filter(p => p._id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleEditProject = (project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  const handleNewProject = () => {
    setSelectedProject(null);
    setIsModalOpen(true);
  };

  const handleInviteClick = (project) => {
    setSelectedProject(project);
    setIsInviteOpen(true);
  };

  const handleMemberAdded = (updatedProject) => {
    setProjects(projects.map(p => p._id === updatedProject._id ? updatedProject : p));
  };

  const filteredProjects = projects;

  return (
    <AppLayout title="Projects" theme={theme} onThemeToggle={onThemeToggle}>
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="relative group max-w-md w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 size-5 transition-colors group-focus-within:text-sky-400" />
            <input
              type="text"
              placeholder="Search projects by name or description..."
              className="input pl-12 h-12"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          {user?.role === 'admin' && (
            <motion.button 
              whileTap={{ scale: 0.95 }}
              onClick={handleNewProject}
              className="btn-primary h-12 px-8 shadow-lg shadow-sky-500/20"
            >
              <Plus size={22} />
              <span className="font-bold">New Project</span>
            </motion.button>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-96 gap-4">
            <Loader2 className="animate-spin text-sky-400 size-12" />
            <p className="text-slate-500 font-medium">Loading your workspace...</p>
          </div>
        ) : filteredProjects.length > 0 ? (
          <motion.div 
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
          >
            {filteredProjects.map((project) => (
              <ProjectCard 
                key={project._id} 
                project={project} 
                onInvite={handleInviteClick}
                onEdit={handleEditProject}
                onDelete={handleDeleteProject}
                isAdmin={user?.role === 'admin'}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24 glass rounded-5xl mx-4 border border-white/5"
          >
            <div className="size-24 bg-white/5 rounded-3xl flex items-center justify-center text-slate-600 mx-auto mb-8 border border-white/10">
              <FolderOpen size={48} />
            </div>
            <h3 className="text-2xl font-bold text-slate-100 mb-3 tracking-tight">
              {search ? "No matches found" : "No projects yet"}
            </h3>
            <p className="text-slate-400 mb-10 max-w-md mx-auto px-6 leading-relaxed">
              {search 
                ? `We couldn't find any projects matching "${search}". Try a different search term.`
                : user?.role === 'admin' 
                    ? "Your workspace is empty. Create your first project to start organizing tasks with your team."
                    : "You haven't been assigned to any projects yet. Contact your administrator to get started."}
            </p>
            {user?.role === 'admin' && !search && (
              <button onClick={handleNewProject} className="btn-primary px-10 h-12">
                Create First Project
              </button>
            )}
            {search && (
              <button onClick={() => setSearch('')} className="btn-secondary px-8 h-12">
                Clear Search
              </button>
            )}
          </motion.div>
        )}
      </div>

      <ProjectModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onProjectSaved={handleProjectSaved}
        projectToEdit={selectedProject}
      />

      {selectedProject && (
        <InviteMemberModal
          isOpen={isInviteOpen}
          onClose={() => setIsInviteOpen(false)}
          project={selectedProject}
          onMemberAdded={handleMemberAdded}
        />
      )}
    </AppLayout>
  );
};

export default Projects;
