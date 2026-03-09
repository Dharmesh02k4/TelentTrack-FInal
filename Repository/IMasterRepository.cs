using TalentTrack_Pro.Models;

namespace TalentTrack_Pro.Repository
{
    public interface IMasterRepository
    {
        List<State> GetStates();
        List<City> GetCitiesByState(int stateId);
        List<Skill> GetSkills();
    }
}
