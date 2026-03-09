namespace TalentTrack_Pro.Models;
public class EmployeeViewModel
{
    public int EmployeeId { get; set; }

    public string FirstName { get; set; }

    public string LastName { get; set; }

    public string Email { get; set; }

    public string PhoneNumber { get; set; }

    public string DepartmentName { get; set; }

    public string StateName { get; set; }

    public string CityName { get; set; }

    public string SkillName { get; set; }

    public bool IsActive { get; set; }

    public DateTime JoinDate { get; set; }
}