import { useState } from 'react';
import { useSelector } from 'react-redux';
import MainLayout from '../../../components/layout/MainLayout';
import { useGetEmployeesQuery, useCreateEmployeeMutation, useUpdateEmployeeMutation, useDeleteEmployeeMutation } from '../../../store/api/employeeApiSlice';
import { selectCurrentUser } from '../../../store/slices/authSlice';
import { Search, Filter, MoreVertical, Edit2, Trash2, UserPlus } from 'lucide-react';

const EmployeeList = ({ title = 'Employees', scope }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [actionMenuId, setActionMenuId] = useState(null);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [editData, setEditData] = useState({ role: 'Employee', department: 'Engineering', manager: '', employmentType: 'Full Time', designation: '' });
  const currentUser = useSelector(selectCurrentUser);
  const [newEmployee, setNewEmployee] = useState({
    username: '',
    email: '',
    role: 'Employee',
    department: 'Engineering',
    manager: '',
    employmentType: 'Full Time',
    designation: '',
    password: ''
  });
  const { data: response, isLoading } = useGetEmployeesQuery({ search: searchTerm, ...(scope ? { scope } : {}) });
  const [createEmployee, { isLoading: isCreating }] = useCreateEmployeeMutation();
  const [updateEmployee, { isLoading: isUpdating }] = useUpdateEmployeeMutation();
  const [deleteEmployee] = useDeleteEmployeeMutation();
  const employees = response?.data || [];
  const canDeleteEmployees = currentUser?.role === 'Admin';
  const managers = employees.filter(emp => ['Manager', 'HR'].includes(emp.role));
  const roleOptions = currentUser?.role === 'Manager'
    ? ['Employee']
    : currentUser?.role === 'HR'
      ? ['Employee', 'Manager']
      : currentUser?.role === 'Executive'
        ? ['Employee', 'Manager', 'HR']
        : ['Employee', 'Manager', 'HR', 'Executive', 'Admin'];

  const handleInputChange = (field, value) => {
    setNewEmployee(prev => ({ ...prev, [field]: value }));
  };

  const handleCreateEmployee = async () => {
    if (!newEmployee.username || !newEmployee.email || !newEmployee.password) {
      alert('Please provide username, email, and password.');
      return;
    }

    try {
      await createEmployee(newEmployee).unwrap();
      setNewEmployee({
        username: '',
        email: '',
        role: 'Employee',
        department: 'Engineering',
        manager: '',
        employmentType: 'Full Time',
        designation: '',
        password: ''
      });
      setShowCreate(false);
      alert('Employee added successfully.');
    } catch (err) {
      alert('Failed to add employee: ' + (err?.data?.message || 'Server error'));
    }
  };

  const handleEditOpen = (emp) => {
    setEditingEmployee(emp);
    setEditData({
      role: emp.role || 'Employee',
      department: emp.department || 'Engineering',
      manager: emp.manager?._id || emp.manager || '',
      employmentType: emp.employmentType || 'Full Time',
      designation: emp.designation || ''
    });
    setShowCreate(false);
    setActionMenuId(null);
  };

  const handleUpdateEmployee = async () => {
    if (!editingEmployee) return;
    try {
      await updateEmployee({ id: editingEmployee._id, ...editData }).unwrap();
      setEditingEmployee(null);
      alert('Employee updated successfully.');
    } catch (err) {
      alert('Failed to update employee: ' + (err?.data?.message || 'Server error'));
    }
  };

  const handleDeleteEmployee = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;
    try {
      await deleteEmployee(id).unwrap();
      setActionMenuId(null);
      alert('Employee deleted successfully.');
    } catch (err) {
      alert('Failed to delete employee: ' + (err?.data?.message || 'Server error'));
    }
  };

  return (
    <MainLayout>
      <div className="fade-in">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{title}</h1>
            <p className="text-slate-600 dark:text-slate-400 font-medium">Manage and view all Zenith Flow Tech team members with an adaptive theme experience.</p>
          </div>
          <button
            onClick={() => setShowCreate(prev => !prev)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/10 dark:shadow-indigo-500/20"
          >
            <UserPlus size={18} />
            {showCreate ? 'Cancel' : 'Add Employee'}
          </button>
        </header>

        {showCreate && !editingEmployee && (
          <div className="glass-panel border border-slate-200/60 dark:border-white/10 rounded-3xl overflow-hidden shadow-2xl shadow-indigo-500/10 mb-8 bg-slate-50/90 dark:bg-slate-950/80">
            <div className="p-6 grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Username</label>
                <input
                  value={newEmployee.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  placeholder="john.doe"
                  className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Email</label>
                <input
                  value={newEmployee.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="john@zenithflowtech.com"
                  className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Role</label>
                <select
                  value={newEmployee.role}
                  onChange={(e) => handleInputChange('role', e.target.value)}
                  className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                >
                  {roleOptions.map(option => <option key={option} value={option}>{option}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Department</label>
                <select
                  value={newEmployee.department}
                  onChange={(e) => handleInputChange('department', e.target.value)}
                  className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="HR">HR</option>
                  <option value="Finance">Finance</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Operations">Operations</option>
                  <option value="Executive">Executive</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Designation</label>
                <input
                  value={newEmployee.designation}
                  onChange={(e) => handleInputChange('designation', e.target.value)}
                  placeholder="Associate"
                  className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                />
              </div>
              {currentUser?.role !== 'Manager' && (
                <div>
                  <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Manager</label>
                  <select
                    value={newEmployee.manager}
                    onChange={(e) => handleInputChange('manager', e.target.value)}
                    className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                  >
                    <option value="">Unassigned</option>
                    {managers.map(manager => (
                      <option key={manager._id} value={manager._id}>{manager.username}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Employment Type</label>
                <select
                  value={newEmployee.employmentType}
                  onChange={(e) => handleInputChange('employmentType', e.target.value)}
                  className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                >
                  <option value="Full Time">Full Time - 9 hour shift</option>
                  <option value="Part Time">Part Time - 4 hour minimum</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Password</label>
                <input
                  type="password"
                  value={newEmployee.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  placeholder="Create a password"
                  className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                />
              </div>
            </div>
            <div className="p-6 border-t border-white/10 bg-slate-950/10 dark:bg-slate-900/70 flex flex-col md:flex-row gap-3 justify-end">
              <button
                onClick={() => setShowCreate(false)}
                className="px-5 py-3 rounded-2xl border border-white/10 text-slate-300 hover:text-white bg-transparent transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateEmployee}
                disabled={isCreating}
                className="px-5 py-3 rounded-2xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all disabled:opacity-60"
              >
                {isCreating ? 'Creating...' : 'Create Employee'}
              </button>
            </div>
          </div>
        )}

        {editingEmployee && (
          <div className="glass-panel border border-slate-200/60 dark:border-white/10 rounded-3xl overflow-hidden shadow-2xl shadow-indigo-500/10 mb-8 bg-slate-50/90 dark:bg-slate-950/80">
            <div className="p-6 grid gap-4 md:grid-cols-2">
              <div>
                <div className="text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Editing</div>
                <div className="text-lg font-black text-slate-900 dark:text-white">{editingEmployee.username}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">{editingEmployee.email}</div>
              </div>
              <div className="flex items-center justify-end">
                <button
                  onClick={() => setEditingEmployee(null)}
                  className="px-4 py-2 rounded-2xl border border-slate-300/70 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                >
                  Cancel edit
                </button>
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Role</label>
                <select
                  value={editData.role}
                  onChange={(e) => setEditData(prev => ({ ...prev, role: e.target.value }))}
                  className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                >
                  {roleOptions.map(option => <option key={option} value={option}>{option}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Department</label>
                <select
                  value={editData.department}
                  onChange={(e) => setEditData(prev => ({ ...prev, department: e.target.value }))}
                  className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="HR">HR</option>
                  <option value="Finance">Finance</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Operations">Operations</option>
                  <option value="Executive">Executive</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Designation</label>
                <input
                  value={editData.designation}
                  onChange={(e) => setEditData(prev => ({ ...prev, designation: e.target.value }))}
                  className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                />
              </div>
              {currentUser?.role !== 'Manager' && (
                <div>
                  <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Manager</label>
                  <select
                    value={editData.manager}
                    onChange={(e) => setEditData(prev => ({ ...prev, manager: e.target.value }))}
                    className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                  >
                    <option value="">Unassigned</option>
                    {managers.map(manager => (
                      <option key={manager._id} value={manager._id}>{manager.username}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Employment Type</label>
                <select
                  value={editData.employmentType}
                  onChange={(e) => setEditData(prev => ({ ...prev, employmentType: e.target.value }))}
                  className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all"
                >
                  <option value="Full Time">Full Time - 9 hour shift</option>
                  <option value="Part Time">Part Time - 4 hour minimum</option>
                </select>
              </div>
            </div>
            <div className="p-6 border-t border-white/10 bg-slate-100/90 dark:bg-slate-900/70 flex justify-end gap-3">
              <button
                onClick={() => setEditingEmployee(null)}
                className="px-5 py-3 rounded-2xl border border-slate-300/70 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all"
              >Cancel</button>
              <button
                onClick={handleUpdateEmployee}
                className="px-5 py-3 rounded-2xl bg-emerald-600 text-white font-bold hover:bg-emerald-500 transition-all"
              >
                {isUpdating ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </div>
        )}

        <div className="glass-panel border border-slate-200/60 dark:border-white/10 rounded-3xl overflow-hidden shadow-2xl shadow-indigo-500/10 bg-slate-50/90 dark:bg-slate-950/80">
          {/* Filters Bar */}
          <div className="p-4 border-b border-slate-200/60 dark:border-white/10 flex flex-wrap gap-4 items-center justify-between bg-slate-100/80 dark:bg-white/5 backdrop-blur-xl">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search employees..." 
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-100/90 dark:bg-white/5 border border-slate-300/70 dark:border-white/10 outline-none focus:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 transition-all text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
               <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-white/5 text-sm font-bold text-white hover:bg-white/10 transition-all focus:outline-none">
                  <Filter size={16} />
                  Filters
               </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/90 dark:bg-white/5 border-b border-slate-200/70 dark:border-white/10">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-400">Employee</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-400">Department</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-400">Role</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-400">Type</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-400">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-400">Joining Date</th>
                  <th className="px-6 py-4 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {isLoading ? (
                   <tr>
                     <td colSpan="7" className="px-6 py-12 text-center text-slate-400 font-bold">Loading Personnel...</td>
                   </tr>
                ) : employees.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-slate-400 font-bold">No employees found.</td>
                  </tr>
                ) : (
                  employees.map((emp) => (
                    <tr key={emp._id} className="hover:bg-slate-100/80 dark:hover:bg-white/5 transition-all duration-200 group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-300 border border-indigo-500/20 flex items-center justify-center font-black">
                            {emp.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-black text-slate-900 dark:text-white">{emp.username}</div>
                            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{emp.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-slate-300">{emp.department}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 rounded-md bg-white/5 text-[10px] font-black uppercase tracking-wider text-slate-300 border border-white/10 backdrop-blur-md">
                          {emp.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-black text-slate-400">
                          {emp.employmentType || 'Full Time'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${emp.status === 'active' 
                            ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.4)]'
                            : 'bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.4)]'
                          }`}></div>
                          <span className="text-xs font-bold text-slate-300 capitalize">{emp.status}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-400">
                        {new Date(emp.joiningDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right relative">
                        <button
                          onClick={() => setActionMenuId(actionMenuId === emp._id ? null : emp._id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all focus:outline-none"
                        >
                          <MoreVertical size={18} />
                        </button>
                        {actionMenuId === emp._id && (
                          <div className="absolute right-0 top-full mt-2 w-40 rounded-3xl bg-slate-50/95 dark:bg-slate-900/95 border border-slate-200/70 dark:border-white/10 shadow-xl shadow-black/10 z-20">
                            <button
                              onClick={() => handleEditOpen(emp)}
                              className="flex items-center gap-2 w-full px-4 py-3 text-left text-sm text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                            >
                              <Edit2 size={16} />
                              Edit
                            </button>
                            {canDeleteEmployees && (
                              <button
                                onClick={() => handleDeleteEmployee(emp._id)}
                                className="flex items-center gap-2 w-full px-4 py-3 text-left text-sm text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                              >
                                <Trash2 size={16} />
                                Delete
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default EmployeeList;
