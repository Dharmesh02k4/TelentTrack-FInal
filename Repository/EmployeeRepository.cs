using Microsoft.Data.SqlClient;
using System.Configuration;
using TalentTrack_Pro.Models;
using System.Data;
namespace TalentTrack_Pro.Repository
{
    public class EmployeeRepository : IEmployeeRepository
    {
        IConfiguration _conf;
        public EmployeeRepository(IConfiguration conf)
        {
            _conf = conf;
        }

        EmployeeDashboardStats IEmployeeRepository.GetDashboardCounts()
        {
            EmployeeDashboardStats stats= null;
            using (var con = new SqlConnection(_conf.GetConnectionString("DefaultConnection")))
            {
                SqlCommand cmd = new SqlCommand("sp_GetDashboardCounts", con);
                cmd.CommandType = CommandType.StoredProcedure;
                con.Open();
                SqlDataReader reader = cmd.ExecuteReader();

                if(reader.Read())
                {
                    stats = new EmployeeDashboardStats
                    {

                        TotalEmployees = Convert.ToInt32(reader["TotalEmployees"]),
                        ActiveEmployees = Convert.ToInt32(reader["ActiveEmployees"]),
                        TotalDepartments = Convert.ToInt32(reader["TotalDepartments"]),
                        ActiveDepartments = Convert.ToInt32(reader["ActiveDepartments"]),
                    };
                }
                con.Close();
                return stats;
            }
        }

        List<EmployeeViewModel> IEmployeeRepository.GetAllEmployees()
        {
            List<EmployeeViewModel> employees = new List<EmployeeViewModel>();
            using (var con = new SqlConnection(_conf.GetConnectionString("DefaultConnection")))
            {
                SqlCommand cmd = new SqlCommand("sp_GetAllEmployees", con);
                cmd.CommandType = CommandType.StoredProcedure;
                con.Open();
                SqlDataReader reader = cmd.ExecuteReader();
                while(reader.Read())
                {
                    employees.Add(new EmployeeViewModel
                    {
                        EmployeeId = Convert.ToInt32(reader["EmployeeId"]),
                        FirstName = reader["FirstName"].ToString(),
                        LastName = reader["LastName"].ToString(),
                        Email = reader["Email"].ToString(),
                        PhoneNumber = reader["PhoneNumber"].ToString(),
                        DepartmentName = reader["DepartmentName"].ToString(),
                        StateName = reader["StateName"].ToString(),
                        CityName = reader["CityName"].ToString(),
                        SkillName = reader["SkillName"].ToString(),
                        IsActive = Convert.ToBoolean(reader["IsActive"]),
                        JoinDate = Convert.ToDateTime(reader["JoinDate"])
                    });
                }
                return employees;
            }
        }
        string IEmployeeRepository.AddEmployee(Employee employee)
        {
            using (var con = new SqlConnection(_conf.GetConnectionString("DefaultConnection")))
            {
                con.Open();
                using (var transaction = con.BeginTransaction())
                {
                    try
                    {
                        // 1. Insert Employee via Stored Procedure
                        SqlCommand cmd = new SqlCommand("sp_AddEmployee", con, transaction);
                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.Parameters.AddWithValue("@FirstName", employee.FirstName);
                        cmd.Parameters.AddWithValue("@LastName", employee.LastName);
                        cmd.Parameters.AddWithValue("@Email", employee.Email);
                        cmd.Parameters.AddWithValue("@PhoneNumber", employee.PhoneNumber);
                        cmd.Parameters.AddWithValue("@DepartmentId", employee.DepartmentId);
                        cmd.Parameters.AddWithValue("@StateId", employee.StateId);
                        cmd.Parameters.AddWithValue("@CityId", employee.CityId);

                        var result = cmd.ExecuteScalar()?.ToString();

                        if (result == "EmailAlreadyExists")
                        {
                            transaction.Rollback();
                            return result;
                        }

                        if (int.TryParse(result, out int newEmployeeId))
                        {
                            // 2. Insert Skills into Mapping Table
                            if (employee.SkillIds != null && employee.SkillIds.Count > 0)
                            {
                                foreach (var sid in employee.SkillIds)
                                {
                                    SqlCommand skillCmd = new SqlCommand("sp_AddEmployeeSkill", con, transaction);
                                    skillCmd.CommandType = CommandType.StoredProcedure;
                                    skillCmd.Parameters.AddWithValue("@EmployeeId", newEmployeeId);
                                    skillCmd.Parameters.AddWithValue("@SkillId", sid);
                                    skillCmd.ExecuteNonQuery();
                                }
                            }

                            transaction.Commit();
                            return "Success";
                        }

                        transaction.Rollback();
                        return "Error: Unexpected response from database.";
                    }
                    catch (Exception ex)
                    {
                        transaction.Rollback();
                        return "Error: " + ex.Message;
                    }
                }
            }
        }

        void IEmployeeRepository.DeleteEmployee(int id)
        {
            using (var con = new SqlConnection(_conf.GetConnectionString("DefaultConnection")))
            {
                SqlCommand cmd = new SqlCommand("sp_DeleteEmployee", con);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@EmployeeId", id);
                con.Open();
                cmd.ExecuteNonQuery();
            }

        }
        Employee IEmployeeRepository.GetEmployeeById(int id)
        {
            Employee employee = null;
            using (var con = new SqlConnection(_conf.GetConnectionString("DefaultConnection")))
            {
                SqlCommand cmd = new SqlCommand("sp_GetEmployeeByID", con);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@EmployeeId", id);
                con.Open();
                SqlDataReader reader = cmd.ExecuteReader();

                if (reader.Read())
                {
                    employee = new Employee
                    {
                        EmployeeId = Convert.ToInt32(reader["EmployeeId"]),
                        FirstName = reader["FirstName"].ToString(),
                        LastName = reader["LastName"].ToString(),
                        Email = reader["Email"].ToString(),
                        PhoneNumber = reader["PhoneNumber"].ToString(),
                        DepartmentId = Convert.ToInt32(reader["DepartmentId"]),
                        StateId = Convert.ToInt32(reader["StateId"]),
                        CityId = Convert.ToInt32(reader["CityId"]),
                        IsActive = Convert.ToBoolean(reader["IsActive"]),
                        JoinDate = Convert.ToDateTime(reader["JoinDate"])
                    };

                    // Parse comma-separated SkillIds from STRING_AGG result
                    string skillIdsStr = reader["SkillIds"]?.ToString();
                    employee.SkillIds = new List<int>();
                    if (!string.IsNullOrEmpty(skillIdsStr))
                    {
                        foreach (var s in skillIdsStr.Split(','))
                        {
                            if (int.TryParse(s.Trim(), out int skillId))
                            {
                                employee.SkillIds.Add(skillId);
                            }
                        }
                    }
                }
                return employee;
            }
        }

        void IEmployeeRepository.UpdateEmployee(Employee employee)
        {
            using (var con = new SqlConnection(_conf.GetConnectionString("DefaultConnection")))
            {
                con.Open();

                // sp_UpdateEmployee handles update + skill delete + skill re-insert
                SqlCommand cmd = new SqlCommand("sp_UpdateEmployee", con);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@EmployeeId", employee.EmployeeId);
                cmd.Parameters.AddWithValue("@FirstName", employee.FirstName);
                cmd.Parameters.AddWithValue("@LastName", employee.LastName);
                cmd.Parameters.AddWithValue("@Email", employee.Email);
                cmd.Parameters.AddWithValue("@PhoneNumber", employee.PhoneNumber);
                cmd.Parameters.AddWithValue("@DepartmentId", employee.DepartmentId);
                cmd.Parameters.AddWithValue("@StateId", employee.StateId);
                cmd.Parameters.AddWithValue("@CityId", employee.CityId);

                // Convert List<int> SkillIds to comma-separated string for SP
                string skillIdsStr = "";
                if (employee.SkillIds != null && employee.SkillIds.Count > 0)
                {
                    skillIdsStr = string.Join(",", employee.SkillIds);
                }
                cmd.Parameters.AddWithValue("@SkillIds", skillIdsStr);

                cmd.ExecuteNonQuery();
            }
        }

    }
}
