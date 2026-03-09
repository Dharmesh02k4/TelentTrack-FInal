using System;
using System.Collections.Generic;

namespace TalentTrack_Pro.Models
{
    public partial class Employee
    {
        // This property is used to bind multiple selected skills from the form dropdown.
        // It is kept in this separate partial class file so it is not overwritten 
        // when you regenerate your database models using Scaffold-DbContext.
        public List<int>? SkillIds { get; set; }
    }
}
