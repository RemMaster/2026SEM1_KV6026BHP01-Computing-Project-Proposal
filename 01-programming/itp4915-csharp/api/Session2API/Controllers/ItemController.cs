using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Session2API.data;
using Session2API.Models;

namespace Session2API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ItemController : ControllerBase
    {
        private readonly AppDBContext _context;
        private readonly ILogger<ItemController> _logger;
        public ItemController(AppDBContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Items>>> GetItem()
        {
            return await _context.Items.ToListAsync();
        }

        [HttpGet("searchByTitle")]
        public async Task<ActionResult<IEnumerable<Items>>> SearchByTitle(string title)
        {
            if (string.IsNullOrEmpty(title))
            {
                return await _context.Items.ToListAsync(); // 返回所有項目
            }

            var searchText = title.ToLower();
            var items = await _context.Items
                .Where(i => i.Title.ToLower().Contains(searchText))
                .ToListAsync();

            return items;
        }

        [HttpGet("searchByCapacity")]
        public async Task<ActionResult<IEnumerable<Items>>> SearchByCapacity(int? capacity = null)
        {
            try
            {
                // 如果 capacity 為 null 或無效，返回所有項目
                if (!capacity.HasValue)
                {
                    return await _context.Items.ToListAsync();
                }

                // 執行查詢，安全處理 Capacity
                var items = await _context.Items
                    .Where(i => i.Capacity != null && i.Capacity >= capacity.Value)
                    .ToListAsync();

                if (items == null || !items.Any())
                {
                    return NotFound("未找到符合條件的項目。");
                }

                return items;
            }
            catch (Exception)
            {
                return StatusCode(500, "內部伺服器錯誤，請稍後再試。");
            }
        }

        [HttpGet("searchByArea")]
        public async Task<ActionResult<IEnumerable<Items>>> SearchByArea(string areaName)
        {
            try
            {
                if (_context.Items == null)
                {
                    return NotFound("資料庫中沒有 Items 資料。");
                }

                if (string.IsNullOrEmpty(areaName))
                {
                    return await _context.Items.ToListAsync(); // 返回所有項目
                }

                var searchText = areaName.ToLower();
                var items = await _context.Items
                    .Where(i => i.Area != null && i.Area.Name != null && i.Area.Name.ToLower().Contains(searchText))
                    .ToListAsync();

                if (items == null || !items.Any())
                {
                    return NotFound("未找到符合區域名稱的項目。");
                }

                return items;
            }
            catch (Exception)
            {
                return StatusCode(500, "內部伺服器錯誤，請稍後再試。");
            }
        }

        [HttpGet("searchByType")]
        public async Task<ActionResult<IEnumerable<Items>>> SearchByType(string typeName)
        {
            try
            {
                if (_context.Items == null)
                {
                    return NotFound("資料庫中沒有 Items 資料。");
                }

                if (string.IsNullOrEmpty(typeName))
                {
                    return await _context.Items.ToListAsync(); // 返回所有項目
                }

                var searchText = typeName.ToLower();
                var items = await _context.Items
                    .Where(i => i.ItemType != null && i.ItemType.Name != null && i.ItemType.Name.ToLower().Contains(searchText))
                    .ToListAsync();

                if (items == null || !items.Any())
                {
                    return NotFound("未找到符合類型名稱的項目。");
                }

                return items;
            }
            catch (Exception)
            {
                return StatusCode(500, "內部伺服器錯誤，請稍後再試。");
            }
        }
    }
}


       


