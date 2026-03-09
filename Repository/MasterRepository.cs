using Microsoft.Data.SqlClient;
using System.Data;
using TalentTrack_Pro.Models;

namespace TalentTrack_Pro.Repository
{
    public class MasterRepository : IMasterRepository
    {
        private readonly IConfiguration _config;

        public MasterRepository(IConfiguration config)
        {
            _config = config;
        }

        public List<State> GetStates()
        {
            List<State> states = new List<State>();
            using (var con = new SqlConnection(_config.GetConnectionString("DefaultConnection")))
            {
                SqlCommand cmd = new SqlCommand("sp_GetStates", con);
                cmd.CommandType = CommandType.StoredProcedure;
                con.Open();
                SqlDataReader reader = cmd.ExecuteReader();

                while (reader.Read())
                {
                    states.Add(new State
                    {
                        StateId = Convert.ToInt32(reader["StateId"]),
                        StateName = reader["StateName"].ToString()
                    });
                }
                con.Close();
            }
            return states;
        }

        public List<City> GetCitiesByState(int stateId)
        {
            List<City> cities = new List<City>();
            using (var con = new SqlConnection(_config.GetConnectionString("DefaultConnection")))
            {
                SqlCommand cmd = new SqlCommand("sp_GetCitiesByState", con);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@StateId", stateId);
                con.Open();
                SqlDataReader reader = cmd.ExecuteReader();

                while (reader.Read())
                {
                    cities.Add(new City
                    {
                        CityId = Convert.ToInt32(reader["CityId"]),
                        CityName = reader["CityName"].ToString()
                    });
                }
                con.Close();
            }
            return cities;
        }

        public List<Skill> GetSkills()
        {
            List<Skill> skills = new List<Skill>();
            using (var con = new SqlConnection(_config.GetConnectionString("DefaultConnection")))
            {
                SqlCommand cmd = new SqlCommand("sp_GetSkills", con);
                cmd.CommandType = CommandType.StoredProcedure;
                con.Open();
                SqlDataReader reader = cmd.ExecuteReader();

                while (reader.Read())
                {
                    skills.Add(new Skill
                    {
                        SkillId = Convert.ToInt32(reader["SkillId"]),
                        SkillName = reader["SkillName"].ToString()
                    });
                }
                con.Close();
            }
            return skills;
        }
    }
}
