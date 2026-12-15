using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Session2API.data;
using Session2API.Models;

namespace Session2API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]


    public class AreaController : ControllerBase
    {
        private readonly AppDBContext _context;
        public AreaController(AppDBContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Areas>>> GetArea()
        {
            return await _context.Areas.ToListAsync();
        }

    }


}
