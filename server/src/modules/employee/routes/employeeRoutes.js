const express = require('express');
const router = express.Router();
const { 
    getAllEmployees, 
    createEmployee,
    getEmployeeById, 
    updateEmployee, 
    deleteEmployee 
} = require('../controller/employeeController');
const { protect, authorize } = require('../../../core/middleware/authMiddleware');

router.use(protect);

router.post('/', authorize('Admin', 'HR', 'Manager', 'Executive'), createEmployee);
router.get('/', authorize('Admin', 'HR', 'Manager', 'Executive'), getAllEmployees);
router.get('/:id', getEmployeeById);
router.put('/:id', updateEmployee);
router.delete('/:id', authorize('Admin'), deleteEmployee);

module.exports = router;
