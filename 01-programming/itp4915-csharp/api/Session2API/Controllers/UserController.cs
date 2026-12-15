using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Session2API.data;
using Session2API.Models;

namespace Session2API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly AppDBContext _context;

        public UserController(AppDBContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Users>>> GetUsers()
        {
            return await _context.Users.ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Users>> GetUser(int id)
        {
            var users = await _context.Users
                .Where(e => e.ID == id) // 根據條件查詢
                .ToListAsync();

            if (users == null || !users.Any()) return NotFound(); // 如果未找到產品，返回 404
            return users.First(); // 返回第一個匹配的產品
        }


        [HttpPost("AddUsers")]
        public async Task<ActionResult<Users>> AddUsers([FromBody] Users users)
        {
            users.GUID = Guid.NewGuid();
            _context.Users.Add(users);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetUsers), new { id = users.ID }, users);
        }

        // 新增的登入 API
        [HttpPost("login")]
        public async Task<ActionResult<Users>> Login([FromBody] UserLogin userLogin)
        {
            if (userLogin == null || string.IsNullOrEmpty(userLogin.Username) || string.IsNullOrEmpty(userLogin.Password))
            {
                return BadRequest("Username and Password are required.");
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == userLogin.Username && u.Password == userLogin.Password);

            if (user == null)
            {
                return Unauthorized("Invalid username or password.");
            }

            return Ok(user);
        }

    }
}
