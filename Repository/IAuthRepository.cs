using TalentTrack_Pro.Models;

namespace TalentTrack_Pro.Repository
{
    public interface IAuthRepository
    {
        //Task<bool> Register(string name, string email, string password, string role);
        User Login(string email, string password);
    }
}
