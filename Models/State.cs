using System;
using System.Collections.Generic;

namespace TalentTrack_Pro.Models;

public partial class State
{
    public int StateId { get; set; }

    public string StateName { get; set; } = null!;

    public virtual ICollection<City> Cities { get; set; } = new List<City>();

    public virtual ICollection<Employee> Employees { get; set; } = new List<Employee>();
}
