using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Session2API.data;
using Session2API.Models;

namespace Session2API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ItemTypeController : ControllerBase
    {
        private readonly AppDBContext _context;

        public ItemTypeController(AppDBContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ItemTypes>>> GetItem()
        {
            return await _context.ItemTypes.ToListAsync();
        }
    }
}
