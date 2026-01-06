namespace DTO.Models
{
    public class AuthModel
    {
        public class LoginRequest
        {
            public required string Username { get; set; }
            public required string Password { get; set; }
        }
    }
}
