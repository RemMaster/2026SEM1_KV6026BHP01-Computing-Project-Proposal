namespace Session2API.Models
{
    public class Users
    {
        public long ID { get; set; }

        public Guid GUID { get; set; }

        public long UserTypeID { get; set; }

        public string Username { get; set; }

        public string Password { get; set; }

        public string FullName { get; set; }

        public Boolean Gender { get; set; }

        public DateTime BirthDate { get; set; }

        public int FamilyCount { get; set; }
    }
}
