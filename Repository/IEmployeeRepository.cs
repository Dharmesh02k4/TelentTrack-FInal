using TalentTrack_Pro.Models;
namespace TalentTrack_Pro.Repository
{
    public interface IEmployeeRepository
    {
            public List<EmployeeViewModel> GetAllEmployees();
            public EmployeeDashboardStats GetDashboardCounts();
            public Employee GetEmployeeById(int id);
            public string AddEmployee(Employee employee);
            public void UpdateEmployee(Employee employee);
            public void DeleteEmployee(int id);
    }
}
