using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using tsetRESTAPI.Data;
using tsetRESTAPI.Data.Modes;
using tsetRESTAPI.Models;

namespace tsetRESTAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ItemsController(AppDbContext db) : ControllerBase
    {
        [HttpGet]
        public async Task<IActionResult> AllItems([FromQuery] PageOptions page, [FromQuery] int? categoryId, [FromQuery] bool? isActive, CancellationToken ct)
        {
            var query = db.Items.AsNoTracking();
            if (categoryId.HasValue) query = query.Where(x => x.CategoryId == categoryId);
            if (isActive.HasValue) query = query.Where(x => x.isActive == isActive);
            if (!string.IsNullOrWhiteSpace(page.Search)) query = query.Where(x => x.Name.Contains(page.Search));
            query = page.Sort switch
            {
                "name" => query.OrderBy(x => x.Name).ThenBy(x => x.Id),
                "price" => query.OrderBy(x => x.Price).ThenBy(x => x.Id),
                _ => query.OrderBy(x => x.Id)
            };
            return Ok(await query.Skip((page.Page - 1) * page.PageSize).Take(page.PageSize)
                .Select(x => new { x.Id, x.Name, x.Price, x.Notes, x.CategoryId, x.isActive }).ToListAsync(ct));
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> AllItems(int id, CancellationToken ct)
        {
            var item = await db.Items.AsNoTracking().Where(x => x.Id == id)
                .Select(x => new { x.Id, x.Name, x.Price, x.Notes, x.Image, x.CategoryId, x.isActive }).SingleOrDefaultAsync(ct);
            return item is null ? NotFound() : Ok(item);
        }

        [HttpGet("ItemsWithCategory/{idCategory:int}")]
        public async Task<IActionResult> AllItemsWithCategory(int idCategory, [FromQuery] PageOptions page, CancellationToken ct)
        {
            if (!await db.Categories.AnyAsync(x => x.Id == idCategory, ct)) return NotFound();
            var query = db.Items.AsNoTracking().Where(x => x.CategoryId == idCategory);
            if (!string.IsNullOrWhiteSpace(page.Search)) query = query.Where(x => x.Name.Contains(page.Search));
            query = page.Sort switch
            {
                "name" => query.OrderBy(x => x.Name).ThenBy(x => x.Id),
                "price" => query.OrderBy(x => x.Price).ThenBy(x => x.Id),
                _ => query.OrderBy(x => x.Id)
            };
            return Ok(await query.Skip((page.Page - 1) * page.PageSize).Take(page.PageSize)
                .Select(x => new { x.Id, x.Name, x.Price, x.Notes, x.CategoryId, x.isActive }).ToListAsync(ct));
        }

        [HttpPost]
        public async Task<IActionResult> AddItem([FromForm] mdlItem mdl, CancellationToken ct)
        {
            if (!await db.Categories.AnyAsync(x => x.Id == mdl.CategoryId, ct)) return Problem(detail: "Category does not exist.", statusCode: StatusCodes.Status400BadRequest);
            if (decimal.Round(mdl.Price, 2) != mdl.Price) return Problem(detail: "Price must have at most two decimal places.", statusCode: StatusCodes.Status400BadRequest);
            var item = new Item { Name = mdl.Name, Price = mdl.Price, Notes = mdl.Notes,
                CategoryId = mdl.CategoryId, isActive = mdl.isActive ?? true };
            if (mdl.Image is not null)
            {
                using var stream = new MemoryStream();
                await mdl.Image.CopyToAsync(stream, ct);
                item.Image = stream.ToArray();
            }
            db.Items.Add(item);
            await db.SaveChangesAsync(ct);
            return CreatedAtAction(nameof(AllItems), new { id = item.Id }, new { item.Id, item.Name, item.Price, item.Notes, item.Image, item.CategoryId, item.isActive });
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> updateItem(int id, [FromForm] mdlItem mdl, CancellationToken ct)
        {
            var item = await db.Items.FindAsync([id], ct);
            if (item is null) return NotFound();
            if (!await db.Categories.AnyAsync(x => x.Id == mdl.CategoryId, ct)) return Problem(detail: "Category does not exist.", statusCode: StatusCodes.Status400BadRequest);
            if (decimal.Round(mdl.Price, 2) != mdl.Price) return Problem(detail: "Price must have at most two decimal places.", statusCode: StatusCodes.Status400BadRequest);
            if (mdl.Image is not null)
            {
                using var stream = new MemoryStream();
                await mdl.Image.CopyToAsync(stream, ct);
                item.Image = stream.ToArray();
            }
            item.Name = mdl.Name;
            item.Price = mdl.Price;
            item.Notes = mdl.Notes;
            item.CategoryId = mdl.CategoryId;
            if (mdl.isActive.HasValue) item.isActive = mdl.isActive.Value;
            await db.SaveChangesAsync(ct);
            return Ok(new { item.Id, item.Name, item.Price, item.Notes, item.Image, item.CategoryId, item.isActive });
        }

        [HttpPatch("{id:int}/activation")]
        public async Task<IActionResult> SetActivation(int id, [FromBody] ItemActivation input, CancellationToken ct)
        {
            var item = await db.Items.FindAsync([id], ct);
            if (item is null) return NotFound();
            item.isActive = input.isActive;
            await db.SaveChangesAsync(ct);
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteItem(int id, CancellationToken ct)
        {
            var item = await db.Items.FindAsync([id], ct);
            if (item is null) return NotFound();
            if (await db.OrderItems.AnyAsync(x => x.ItemId == id, ct))
                return Problem(detail: "An ordered item cannot be deleted. Deactivate it instead.", statusCode: StatusCodes.Status409Conflict);
            db.Items.Remove(item);
            await db.SaveChangesAsync(ct);
            return NoContent();
        }
    }
}
