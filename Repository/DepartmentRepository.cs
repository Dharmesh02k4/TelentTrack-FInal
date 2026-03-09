using Microsoft.Data.SqlClient;
using System.Configuration;
using TalentTrack_Pro.Models;
using System.Data;
using System.Linq;
namespace TalentTrack_Pro.Repository
{
    public class DepartmentRepository : IDepartmentRepository
    {
        IConfiguration _conf;
        public DepartmentRepository(IConfiguration conf)
        {
            _conf = conf;
        }

        public List<Department> GetAllDepartments()
        {
            List<Department> departments = new List<Department>();
            using (var con = new SqlConnection(_conf.GetConnectionString("DefaultConnection")))
            {
                SqlCommand cmd = new SqlCommand("sp_GetAllDepartments", con);
                cmd.CommandType = CommandType.StoredProcedure;
                con.Open();
                SqlDataReader reader = cmd.ExecuteReader();
                while(reader.Read())
                {
                    departments.Add(new Department
                    {
                        DepartmentId = Convert.ToInt32(reader["DepartmentId"]),
                        DepartmentName = reader["DepartmentName"].ToString(),
                        IsActive = Convert.ToBoolean(reader["IsActive"])
                    });
                }
                return departments;
            }
        }

        public List<Department> GetActiveDepartments()
        {
            return GetAllDepartments().Where(d => d.IsActive).ToList();
        }

        public Department GetDepartmentById(int id)
        {
           using(SqlConnection con = new SqlConnection(_conf.GetConnectionString("DefaultConnection")))
            {
                SqlCommand cmd = new SqlCommand("sp_GetDepartmentById", con);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@DepartmentId", id);
                con.Open();
                SqlDataReader reader = cmd.ExecuteReader();
                if(reader.Read())
                {
                    return new Department
                    {
                        DepartmentId = Convert.ToInt32(reader["DepartmentId"]),
                        DepartmentName = reader["DepartmentName"].ToString(),
                        IsActive = Convert.ToBoolean(reader["IsActive"])
                    };
                }
                return null;
            }
        }

        public string AddDepartment(Department department)
        {
            using (var con = new SqlConnection(_conf.GetConnectionString("DefaultConnection")))
            {
                SqlCommand cmd = new SqlCommand("sp_AddDepartment", con);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@DepartmentName", department.DepartmentName);
                cmd.Parameters.AddWithValue("@IsActive", department.IsActive);
                
                con.Open();
                var result = cmd.ExecuteScalar()?.ToString();
                return result ?? "Error";
            }
        }

        public void UpdateDepartment(Department department)
        {
            using (var con = new SqlConnection(_conf.GetConnectionString("DefaultConnection")))
            {
                SqlCommand cmd = new SqlCommand("sp_UpdateDepartment", con);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@DepartmentId", department.DepartmentId);
                cmd.Parameters.AddWithValue("@DepartmentName", department.DepartmentName);
                cmd.Parameters.AddWithValue("@IsActive", department.IsActive);
                
                con.Open();
                cmd.ExecuteNonQuery();
            }
        }

        public void DeleteDepartment(int id)
        {
            using (var con = new SqlConnection(_conf.GetConnectionString("DefaultConnection")))
            {
                SqlCommand cmd = new SqlCommand("sp_DeleteDepartment", con);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@DepartmentId", id);

                con.Open();
                cmd.ExecuteNonQuery();
            }
        }
    }
}
