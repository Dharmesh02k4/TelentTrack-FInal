using Microsoft.AspNetCore.Mvc;
using TalentTrack_Pro.Repository;
using TalentTrack_Pro.Models;
namespace TalentTrack_Pro.Controllers
{
    public class DashboardController : Controller
    {
        private readonly IEmployeeRepository _employeeRepo;
        private readonly IMasterRepository _masterRepo;
        private readonly IDepartmentRepository _deptRepo;

        public DashboardController(IEmployeeRepository employeeRepo, IMasterRepository masterRepo, IDepartmentRepository deptRepo)
        {
            _employeeRepo = employeeRepo;
            _masterRepo = masterRepo;
            _deptRepo = deptRepo;
        }

        public IActionResult Home()
        {
            var stats = _employeeRepo.GetDashboardCounts();
            return View(stats);
        }

        public IActionResult Employee()
        {
            ViewBag.Departments = _deptRepo.GetActiveDepartments();
            var employees = _employeeRepo.GetAllEmployees();
            return View(employees);
        }

        [HttpPost]
        public IActionResult Employee(Employee employee)
        {
            if (ModelState.IsValid)
            {
                var res = _employeeRepo.AddEmployee(employee);
                if (res == "Success")
                {
                    TempData["SuccessMessage"] = "Employee added successfully!";
                    return RedirectToAction("Employee");
                }
                else if (res == "EmailAlreadyExists")
                {
                    TempData["ErrorMessage"] = "This email is already registered.";
                }
                else
                {
                    TempData["ErrorMessage"] = res.StartsWith("Error:") ? res : "An error occurred: " + res;
                }
            }
            else
            {
                var errors = string.Join(" | ", ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage));
                TempData["ErrorMessage"] = "Validation failed: " + errors;
            }

            return RedirectToAction("Employee");
        }
        [HttpGet]
        public IActionResult GetEmployeeById(int id)
        {
            var emp = _employeeRepo.GetEmployeeById(id);
            if (emp == null) return NotFound();
            return Json(emp);
        }

        [HttpPost]
        public IActionResult UpdateEmployee(Employee employee)
        {
            if (ModelState.IsValid)
            {
                try
                {
                    _employeeRepo.UpdateEmployee(employee);
                    TempData["SuccessMessage"] = "Employee updated successfully!";
                    return RedirectToAction("Employee");
                }
                catch (Exception ex)
                {
                    TempData["ErrorMessage"] = "Update failed: " + ex.Message;
                }
            }
            else
            {
                var errors = string.Join(" | ", ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage));
                TempData["ErrorMessage"] = "Validation failed: " + errors;
            }

            return RedirectToAction("Employee");
        }

        public IActionResult DeleteEmployee(int id)
        {
            try
            {
                _employeeRepo.DeleteEmployee(id);
                TempData["SuccessMessage"] = "Employee deleted successfully!";
            }
            catch (Exception ex)
            {
                TempData["ErrorMessage"] = "Deletion failed: " + ex.Message;
            }
            return RedirectToAction("Employee");
        }

        public IActionResult Department()
        {
            var departments = _deptRepo.GetAllDepartments();
            return View(departments);
        }

        [HttpPost]
        public IActionResult Department(Department department)
        {
            if (ModelState.IsValid)
            {
                var res = _deptRepo.AddDepartment(department);
                if (res == "Success")
                {
                    TempData["SuccessMessage"] = "Department added successfully!";
                }
                else if (res == "DepartmentAlreadyExists")
                {
                    TempData["ErrorMessage"] = "This department already exists.";
                }
                else
                {
                    TempData["ErrorMessage"] = "An error occurred: " + res;
                }
            }
            else
            {
                TempData["ErrorMessage"] = "Please fill all required fields correctly.";
            }
            return RedirectToAction("Department");
        }

        [HttpGet]
        public IActionResult GetDepartmentById(int id)
        {
            var dept = _deptRepo.GetDepartmentById(id);
            if (dept == null) return NotFound();
            return Json(dept);
        }

        [HttpPost]
        public IActionResult UpdateDepartment(Department department)
        {
            if (ModelState.IsValid)
            {
                try
                {
                    _deptRepo.UpdateDepartment(department);
                    TempData["SuccessMessage"] = "Department updated successfully!";
                }
                catch (Exception ex)
                {
                    TempData["ErrorMessage"] = "Update failed: " + ex.Message;
                }
            }
            else
            {
                TempData["ErrorMessage"] = "Please fill all required fields correctly.";
            }
            return RedirectToAction("Department");
        }

        public IActionResult DeleteDepartment(int id)
        {
            try
            {
                _deptRepo.DeleteDepartment(id);
                TempData["SuccessMessage"] = "Department deleted successfully!";
            }
            catch (Exception ex)
            {
                TempData["ErrorMessage"] = "Deletion failed: " + ex.Message;
            }
            return RedirectToAction("Department");
        }

        public IActionResult ActiveEmployees()
        {
            ViewBag.Departments = _deptRepo.GetActiveDepartments();
            var allEmployees = _employeeRepo.GetAllEmployees();
            var activeEmployees = allEmployees.Where(e => e.IsActive).ToList();
            return View(activeEmployees);
        }

        public IActionResult ActiveDepartments()
        {
            var allDepartments = _deptRepo.GetAllDepartments();
            var activeDepartments = allDepartments.Where(d => d.IsActive).ToList();
            return View(activeDepartments);
        }
        // ========== Master Data API Endpoints ==========

        [HttpGet]
        public IActionResult GetStates()
        {
            var states = _masterRepo.GetStates();
            return Json(states);
        }

        [HttpGet]
        public IActionResult GetCitiesByState(int stateId)
        {
            var cities = _masterRepo.GetCitiesByState(stateId);
            return Json(cities);
        }

        [HttpGet]
        public IActionResult GetSkills()
        {
            var skills = _masterRepo.GetSkills();
            return Json(skills);
        }
    }
}
